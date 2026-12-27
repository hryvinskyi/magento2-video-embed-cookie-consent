<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\VideoEmbedCookieConsent\Model;

use Hryvinskyi\CookieConsent\Api\StorefrontPolicyInterface;
use Hryvinskyi\CookieConsent\Api\StoreRuleSetInterface;

/**
 * The category behind each player: the one of the store's blocking rule that covers the player, or else the default
 * of its provider
 *
 * A default the store does not offer leaves the player out: no visitor could ever allow it, so nobody is asked. A
 * rule needs no such check, because the store's rule set holds only rules of categories the store offers.
 */
class PlayerCategories implements PlayerCategoriesInterface
{
    /**
     * @param StoreRuleSetInterface $rules
     * @param StorefrontPolicyInterface $policies
     * @param array<string,array{category:string,addresses:array<string,string>}> $players by provider: the
     *     default category and the start of each address its player is loaded from
     */
    public function __construct(
        private readonly StoreRuleSetInterface $rules,
        private readonly StorefrontPolicyInterface $policies,
        private readonly array $players
    ) {
    }

    /**
     * @inheritDoc
     */
    public function forStore(int $storeId): array
    {
        $rules = $this->rules->forStore($storeId);
        $policy = $this->policies->forStore($storeId);
        $categories = [];
        foreach ($this->players as $player) {
            $default = $policy->hasCode($player['category']) ? $player['category'] : null;
            foreach ($player['addresses'] as $address) {
                $category = $rules->forEmbed($address)?->getCategoryCode() ?? $default;
                if ($category !== null) {
                    $categories[$address] = $category;
                }
            }
        }

        return $categories;
    }
}
