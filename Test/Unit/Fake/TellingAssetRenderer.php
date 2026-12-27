<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\VideoEmbedCookieConsent\Test\Unit\Fake;

use Hryvinskyi\ThemeAssets\Api\AssetRendererInterface;
use Magento\Framework\View\Asset\File;

/**
 * A renderer of the shop's assets that prints how each script was asked for: the render type, the file and the
 * attributes
 */
class TellingAssetRenderer implements AssetRendererInterface
{
    /**
     * @inheritDoc
     */
    public function createAsset(string $fileId, array $params = []): File
    {
        throw new \LogicException('The module creates no asset itself.');
    }

    /**
     * @inheritDoc
     */
    public function renderScript(
        string $fileId,
        string $renderType = self::RENDER_INLINE,
        string $loadStrategy = self::LOAD_SYNC,
        bool $preload = self::PRELOAD_DISABLED,
        array $params = [],
        array $options = []
    ): string {
        $told = [$renderType, $fileId];
        foreach ($options['attributes'] ?? [] as $name => $value) {
            $told[] = $name . '=' . $value;
        }

        return implode(' ', $told);
    }

    /**
     * @inheritDoc
     */
    public function renderStyle(
        string $fileId,
        string $renderType = self::RENDER_INLINE,
        bool $preload = self::PRELOAD_DISABLED,
        array $params = [],
        array $options = []
    ): string {
        throw new \LogicException('The module has no style.');
    }

    /**
     * @param string $fileId
     * @param array<string, mixed> $params
     * @return string
     */
    public function getContent(string $fileId, array $params = []): string
    {
        throw new \LogicException('The module reads no asset itself.');
    }
}
