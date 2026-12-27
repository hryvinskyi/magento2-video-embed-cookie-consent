<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\VideoEmbedCookieConsent\Model;

use Hryvinskyi\VideoEmbed\Api\AsksBeforePlayingInterface;

/**
 * The setting of a shop with Cookie Consent: a visitor is asked as the consent module says, or never
 *
 * The page carries the chosen value with each video. The storefront script knows only `never`; with any other value,
 * and with none, it asks.
 */
class AsCookieConsentSays implements AsksBeforePlayingInterface
{
    private const CONSENT = 'consent';
    private const NEVER = 'never';

    /**
     * @inheritDoc
     */
    public function getLabel(): string
    {
        return (string)__('Ask Before Playing YouTube and Vimeo');
    }

    /**
     * @inheritDoc
     */
    public function getChoices(): array
    {
        return [
            self::CONSENT => (string)__('As Cookie Consent says'),
            self::NEVER => (string)__('Never'),
        ];
    }

    /**
     * @inheritDoc
     */
    public function getDefault(): string
    {
        return self::CONSENT;
    }

    /**
     * @inheritDoc
     */
    public function getHelp(): string
    {
        return (string)__(
            'Nothing is asked of either before a visitor presses the button, whatever is chosen here.'
        );
    }
}
