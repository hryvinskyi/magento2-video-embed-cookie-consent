<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\VideoEmbedCookieConsent\Test\Unit\Model;

use Hryvinskyi\VideoEmbedCookieConsent\Model\AsCookieConsentSays;
use PHPUnit\Framework\TestCase;

/**
 * What a shop chooses between, as it is stored and as the page carries it: the script of the page knows `never`
 */
class AsCookieConsentSaysTest extends TestCase
{
    public function testAShopAsksThroughCookieConsentUntilItChoosesNever(): void
    {
        $setting = new AsCookieConsentSays();

        self::assertSame(
            ['consent' => 'As Cookie Consent says', 'never' => 'Never'],
            $setting->getChoices()
        );
        self::assertSame('consent', $setting->getDefault());
    }
}
