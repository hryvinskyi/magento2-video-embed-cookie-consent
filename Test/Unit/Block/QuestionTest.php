<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\VideoEmbedCookieConsent\Test\Unit\Block;

use Hryvinskyi\CookieConsent\Api\PolicyCacheTagInterface;
use Hryvinskyi\VideoEmbedCookieConsent\Block\Question;
use Hryvinskyi\VideoEmbedCookieConsent\Model\PlayerCategoriesInterface;
use Hryvinskyi\VideoEmbedCookieConsent\Test\Unit\Fake\TellingAssetRenderer;
use Magento\Framework\App\Config\ScopeConfigInterface;
use Magento\Framework\Event\ManagerInterface;
use Magento\Framework\Serialize\Serializer\JsonHexTag;
use Magento\Framework\View\Element\Context;
use Magento\Store\Api\Data\StoreInterface;
use Magento\Store\Model\StoreManagerInterface;
use PHPUnit\Framework\TestCase;

/**
 * What a page of a shop with Cookie Consent carries so that its videos can ask: the script itself, never a request
 * for it, with the category behind each player of the store the page belongs to
 */
class QuestionTest extends TestCase
{
    private const STORE = 3;

    public function testThePageCarriesTheScriptWithTheCategoriesOfItsStore(): void
    {
        self::assertSame(
            'inline Hryvinskyi_VideoEmbedCookieConsent::js/question.js '
            . 'data-video-consent={"https:\/\/player.vimeo.com\/video\/":"marketing"}',
            $this->block(['https://player.vimeo.com/video/' => 'marketing'])->toHtml()
        );
    }

    public function testThePageCarriesNothingWhenNoVideoHasToAsk(): void
    {
        self::assertSame('', $this->block([])->toHtml());
    }

    public function testAChangeOfTheStoresPolicyReachesThePagesInTheCache(): void
    {
        self::assertSame(['policy_of_3'], $this->block([])->getIdentities());
    }

    /**
     * @param array<string, string> $players the category by the start of a player's address
     * @return Question
     */
    private function block(array $players): Question
    {
        $context = $this->createMock(Context::class);
        $context->method('getEventManager')->willReturn($this->createMock(ManagerInterface::class));
        $context->method('getScopeConfig')->willReturn($this->createMock(ScopeConfigInterface::class));
        $categories = $this->createMock(PlayerCategoriesInterface::class);
        $categories->method('forStore')->with(self::STORE)->willReturn($players);
        $tag = $this->createMock(PolicyCacheTagInterface::class);
        $tag->method('forStore')->willReturnCallback(static fn (int $storeId): string => 'policy_of_' . $storeId);
        $store = $this->createMock(StoreInterface::class);
        $store->method('getId')->willReturn((string)self::STORE);
        $stores = $this->createMock(StoreManagerInterface::class);
        $stores->method('getStore')->willReturn($store);

        return new Question($context, $categories, new TellingAssetRenderer(), new JsonHexTag(), $tag, $stores);
    }
}
