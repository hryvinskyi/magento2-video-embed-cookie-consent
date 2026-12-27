<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\VideoEmbedCookieConsent\Test\Unit\Model;

use Hryvinskyi\CookieConsent\Api\Data\PolicyInterface;
use Hryvinskyi\CookieConsent\Api\Data\RuleMatchInterface;
use Hryvinskyi\CookieConsent\Api\RuleSetInterface;
use Hryvinskyi\CookieConsent\Api\StorefrontPolicyInterface;
use Hryvinskyi\CookieConsent\Api\StoreRuleSetInterface;
use Hryvinskyi\VideoEmbedCookieConsent\Model\PlayerCategories;
use PHPUnit\Framework\TestCase;

/**
 * Which category a visitor is asked for before a player is loaded: the store's blocking rule for the player decides,
 * then the provider's own default; a default the store does not offer asks nobody
 */
class PlayerCategoriesTest extends TestCase
{
    private const STORE = 3;
    private const NOCOOKIE = 'https://www.youtube-nocookie.com/embed/';
    private const YOUTUBE = 'https://www.youtube.com/embed/';
    private const VIMEO = 'https://player.vimeo.com/video/';

    public function testABlockingRuleOfTheStoreComesBeforeTheDefaultForTheHostItCoversOnly(): void
    {
        $categories = $this->categories(
            rules: [self::YOUTUBE => 'statistics'],
            offered: ['necessary', 'preferences', 'statistics', 'marketing']
        );

        self::assertSame(
            [self::NOCOOKIE => 'marketing', self::YOUTUBE => 'statistics', self::VIMEO => 'preferences'],
            $categories->forStore(self::STORE)
        );
    }

    public function testAPlayerWhoseDefaultCategoryTheStoreDoesNotOfferAsksNobody(): void
    {
        $categories = $this->categories(rules: [], offered: ['necessary', 'preferences']);

        self::assertSame([self::VIMEO => 'preferences'], $categories->forStore(self::STORE));
    }

    /**
     * YouTube stands behind `marketing` and Vimeo behind `preferences` until a rule says otherwise
     *
     * @param array<string, string> $rules the category by the address a rule covers
     * @param list<string> $offered the categories of the store
     * @return PlayerCategories
     */
    private function categories(array $rules, array $offered): PlayerCategories
    {
        $ruleSet = $this->createMock(RuleSetInterface::class);
        $ruleSet->method('forEmbed')->willReturnCallback(
            fn (string $src): ?RuleMatchInterface => isset($rules[$src]) ? $this->match($rules[$src]) : null
        );
        $storeRules = $this->createMock(StoreRuleSetInterface::class);
        $storeRules->method('forStore')->with(self::STORE)->willReturn($ruleSet);
        $policy = $this->createMock(PolicyInterface::class);
        $policy->method('hasCode')->willReturnCallback(
            static fn (string $code): bool => in_array($code, $offered, true)
        );
        $policies = $this->createMock(StorefrontPolicyInterface::class);
        $policies->method('forStore')->with(self::STORE)->willReturn($policy);

        return new PlayerCategories($storeRules, $policies, [
            'youtube' => [
                'category' => 'marketing',
                'addresses' => ['nocookie' => self::NOCOOKIE, 'youtube' => self::YOUTUBE],
            ],
            'vimeo' => ['category' => 'preferences', 'addresses' => ['vimeo' => self::VIMEO]],
        ]);
    }

    /**
     * A rule's answer with this category
     *
     * @param string $category
     * @return RuleMatchInterface
     */
    private function match(string $category): RuleMatchInterface
    {
        $match = $this->createMock(RuleMatchInterface::class);
        $match->method('getCategoryCode')->willReturn($category);

        return $match;
    }
}
