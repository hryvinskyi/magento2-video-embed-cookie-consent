<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\VideoEmbedCookieConsent\Block;

use Hryvinskyi\CookieConsent\Api\PolicyCacheTagInterface;
use Hryvinskyi\ThemeAssets\Api\AssetRendererInterface;
use Hryvinskyi\VideoEmbedCookieConsent\Model\PlayerCategoriesInterface;
use Magento\Framework\DataObject\IdentityInterface;
use Magento\Framework\Serialize\Serializer\JsonHexTag;
use Magento\Framework\View\Element\AbstractBlock;
use Magento\Framework\View\Element\Context;
use Magento\Store\Model\StoreManagerInterface;

/**
 * The script that asks a visitor before a player is loaded, with the category behind each player of the store
 *
 * It is printed into the page itself: a page without a video makes no request for it. What it carries is the same
 * for every visitor, and its identity is the store's policy tag, so a change of the categories or of the blocking
 * rules reaches the pages in the cache.
 */
class Question extends AbstractBlock implements IdentityInterface
{
    private const SCRIPT = 'Hryvinskyi_VideoEmbedCookieConsent::js/question.js';

    /**
     * @param Context $context
     * @param PlayerCategoriesInterface $categories
     * @param AssetRendererInterface $renderer
     * @param JsonHexTag $json
     * @param PolicyCacheTagInterface $policyTag
     * @param StoreManagerInterface $stores
     * @param array<string,mixed> $data
     */
    public function __construct(
        Context $context,
        private readonly PlayerCategoriesInterface $categories,
        private readonly AssetRendererInterface $renderer,
        private readonly JsonHexTag $json,
        private readonly PolicyCacheTagInterface $policyTag,
        private readonly StoreManagerInterface $stores,
        array $data = []
    ) {
        parent::__construct($context, $data);
    }

    /**
     * @inheritDoc
     *
     * @return list<string>
     */
    public function getIdentities(): array
    {
        return [$this->policyTag->forStore($this->storeId())];
    }

    /**
     * @inheritDoc
     */
    protected function _toHtml(): string
    {
        $players = $this->categories->forStore($this->storeId());

        return $players === [] ? '' : $this->renderer->renderScript(
            self::SCRIPT,
            AssetRendererInterface::RENDER_INLINE,
            AssetRendererInterface::LOAD_SYNC,
            AssetRendererInterface::PRELOAD_DISABLED,
            [],
            ['attributes' => ['data-video-consent' => (string)$this->json->serialize($players)]]
        );
    }

    /**
     * The store view the page belongs to
     *
     * @return int
     */
    private function storeId(): int
    {
        return (int)$this->stores->getStore()->getId();
    }
}
