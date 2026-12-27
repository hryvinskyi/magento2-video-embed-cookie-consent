# Magento 2 Video Embed Cookie Consent

Asks a visitor through Cookie Consent before a player of YouTube or Vimeo is loaded. A visitor who has not allowed the category of the video presses its button, the cookie settings open, and the video plays once the category is allowed. Until then nothing is asked of the provider.

This README is for developers who install the module, choose the category of a video, or add a provider.

## Requirements

- Magento Open Source or Adobe Commerce, PHP 8.1 to 8.5.
- `hryvinskyi/magento2-cookie-consent` `^1.0`, `hryvinskyi/magento2-video-embed` `^1.0` and `hryvinskyi/magento2-theme-assets` `^1.0.1`.

## Installation

Run from the Magento root, as the user who owns its files. Install and enable Cookie Consent and its dependencies first.

```bash
composer require hryvinskyi/magento2-video-embed-cookie-consent
bin/magento module:enable Hryvinskyi_Base Hryvinskyi_HeadTagManager Hryvinskyi_ThemeAssets \
  Hryvinskyi_VideoEmbed Hryvinskyi_VideoEmbedCookieConsent
bin/magento setup:upgrade
bin/magento setup:di:compile  # production mode only
bin/magento setup:static-content:deploy -f  # production mode only
bin/magento cache:flush
```

To check it, open a page with a YouTube video in a private window and press the button of the video before you answer the banner. The cookie settings open, and the browser's network panel shows no request to YouTube. Allow the category *Marketing* and save: the video plays.

## Which category a video belongs to

The module asks for the first of these:

1. **The store's blocking rule.** When a rule for embeds covers the address of the player, the category of the rule holds.
2. **The default of the provider.** `marketing` for YouTube and for Vimeo.
3. **Nobody is asked** when the store does not offer the default category. No visitor could ever allow it, so the video plays as soon as it is pressed.

The default belongs to videos of Video Embed only. It adds no blocking rule, so frames elsewhere in the shop, such as a player pasted into a CMS page, stay as they are.

| Player | Address a rule has to cover |
|---|---|
| YouTube, without cookies | `www.youtube-nocookie.com/embed/` |
| YouTube | `www.youtube.com/embed/` |
| Vimeo | `player.vimeo.com/video/` |

### Put videos into another category

In the Admin, open **Cookie Consent › Blocking rules** and add a rule for embeds with the host of the player and the category you want. YouTube has two hosts, so it needs both. The rule also holds back every other frame of that host in the shop.

To change only what videos ask for, change the default of the provider in the global `etc/di.xml` of a module of your own that loads after this one:

```xml
<type name="Hryvinskyi\VideoEmbedCookieConsent\Model\PlayerCategories">
    <arguments>
        <argument name="players" xsi:type="array">
            <item name="vimeo" xsi:type="array">
                <item name="category" xsi:type="string">statistics</item>
            </item>
        </argument>
    </arguments>
</type>
```

### Ask before a provider of your own

A provider added to Video Embed is asked about once its player stands in the same list. Give the default category and the start of each address the player is loaded from:

```xml
<item name="example" xsi:type="array">
    <item name="category" xsi:type="string">marketing</item>
    <item name="addresses" xsi:type="array">
        <item name="example" xsi:type="string">https://player.example.com/embed/</item>
    </item>
</item>
```

A player that is not in the list, such as a file of the shop, is played without a question.

## The setting

The module registers one setting in the pool `Hryvinskyi\VideoEmbed\Model\Ask\AsksBeforePlayingPool`. The module that prints the videos draws it and hands the chosen value to Video Embed.

| Value | Choice | What a visitor sees |
|---|---|---|
| `consent` (default) | As Cookie Consent says | The question, unless the category is allowed already |
| `never` | Never | The video plays when it is pressed, even when a blocking rule covers its player |

A video without a value is asked about.

## How long a question waits

One video waits at a time, and only for the answer to its own question. The wait ends when the visitor

- saves a choice that does not allow the category,
- presses another video,
- closes the cookie settings without a choice, or presses or focuses another part of the page.

After that the video starts only when its button is pressed again, so a choice made later on the page never starts a video by itself. A press on the dark area around the cookie settings does not end the wait: while a dialog with `aria-modal="true"` is shown, nothing outside it is within reach.

## Limits

- **Never Block on These Pages** and **Hold Back Scripts and Embeds** of Cookie Consent switch off blocking, not the question. A video on such a page still asks. To stop asking, choose `Never`.
- A rule for a single video, such as `www.youtube.com/embed/a-B_9WgXcQ0`, does not change the question. The visitor is asked for the category of the player; if the rule's own category is still refused, Cookie Consent holds the player, and its place stays empty.

## Troubleshooting

- **The video plays and nobody is asked.** Look for `data-video-consent` in the source of the page. When it is missing, Cookie Consent is not active on this page, or the store offers none of the categories. When it is there, the visitor has allowed the category already, or the setting is `Never`.
- **The button does nothing, and the console says `The video was not loaded: Cookie Consent is not on this page, so nobody could be asked.`** The script of Cookie Consent did not start: something removed it from the page, or it failed. The console names the failure above this message.
- **A change of a category or a rule does not show.** The page cache drops the pages by the store's policy tag. Outside of Magento's cache, clear the proxy that holds the page.

## Development

The script lives in `frontend/storefront`, and the built file is committed. It is printed into the page, so a page without a video makes no request for it.

```bash
npm ci
npm run check
npm test
npm run build
npm run verify-build
```

## License

MIT
