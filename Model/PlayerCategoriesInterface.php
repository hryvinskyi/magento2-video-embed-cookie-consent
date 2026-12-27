<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\VideoEmbedCookieConsent\Model;

use Hryvinskyi\CookieConsent\Api\Exception\PolicyUnavailableException;

/**
 * Which category of a store a visitor is asked for before a player is loaded
 */
interface PlayerCategoriesInterface
{
    /**
     * The category's code by the start of a player's address; a player nobody has to be asked about is left out
     *
     * @param int $storeId
     * @return array<string, string>
     * @throws PolicyUnavailableException the store's consent policy cannot be read
     */
    public function forStore(int $storeId): array;
}
