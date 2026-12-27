/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * Before a player is loaded the visitor is asked for its category. The question comes first, nothing is loaded
 * without a yes, and only an answer to the question starts the video.
 */
import assert from 'node:assert/strict';
import { afterEach, describe, it, mock } from 'node:test';
import { cover, leave, open, press, settle, touch, YOUTUBE } from './page.ts';

afterEach(leave);

describe('a video whose category the visitor has not allowed', () => {
    it('asks first and loads nothing, then plays once the category is allowed', async () => {
        const page = open(['necessary']);

        press('film');
        await settle();
        assert.deepEqual(page.told, ['question']);

        page.choose('necessary', 'marketing');
        page.choose('necessary', 'marketing', 'statistics');
        await settle();
        assert.deepEqual(page.told, ['question', 'film']);
    });

    it('is asked about as well when the page carries no choice of the shop', async () => {
        const page = open([]);

        press('film', { ask: '' });
        await settle();

        assert.deepEqual(page.told, ['question']);
    });

    it('plays unasked when the shop chose so, and tells the consent module not to hold its player', async () => {
        const page = open([]);

        press('film', { ask: 'never' });
        await settle();

        assert.deepEqual(page.told, ['film data-consent-category=marketing']);
    });

    it('opens its player only after everybody heard of the choice, so that a closing dialog does not take the focus from it', async () => {
        const page = open([]);

        press('film');
        page.listen(() => page.told.push('dialog listens'));
        page.choose('marketing');
        await settle();

        assert.deepEqual(page.told, ['question', 'dialog listens', 'dialog listens', 'film']);
    });

    it('stays closed when the consent script is not on the page, and the console says why', async () => {
        const page = open(null);
        const said = mock.method(console, 'error', () => undefined);

        press('film');
        await settle();

        assert.deepEqual(page.told, []);
        assert.deepEqual(said.mock.calls.map((call) => call.arguments), [
            ['The video was not loaded: Cookie Consent is not on this page, so nobody could be asked.'],
        ]);
    });
});

describe('a video nobody has to be asked about', () => {
    it('plays at once when the category of its own player is allowed', async () => {
        const page = open(['statistics']);

        press('allowed', { address: `${YOUTUBE}a-B_9WgXcQ0` });
        press('refused');
        await settle();

        assert.deepEqual(page.told, ['allowed', 'question']);
    });

    it('plays at once when no category stands behind its player', async () => {
        const page = open([]);

        press('file', { address: 'https://shop.test/media/bench.mp4' });
        press('refused');
        await settle();

        assert.deepEqual(page.told, ['file', 'question']);
    });
});

describe('the wait for an answer', () => {
    it('ends with a refusal: a later yes starts nothing', async () => {
        const page = open([]);

        press('film');
        page.choose('statistics');
        page.choose('marketing');
        await settle();

        assert.deepEqual(page.told, ['question']);
    });

    it('is for the video pressed last', async () => {
        const page = open([]);

        press('first');
        press('second');
        page.choose('marketing');
        await settle();

        assert.deepEqual(page.told, ['question', 'question', 'second']);
    });

    for (const how of ['pointerdown', 'focusin'] as const) {
        it(`ends when the visitor turns to another part of the page (${how})`, async () => {
            const page = open([]);

            press('film');
            touch('link', how);
            page.choose('marketing');
            await settle();

            assert.deepEqual(page.told, ['question']);
        });
    }

    it('goes on when the visitor presses the dark area around a dialog that covers the page', async () => {
        const page = open([]);

        press('film');
        cover();
        touch('link', 'pointerdown');
        page.choose('marketing');
        await settle();

        assert.deepEqual(page.told, ['question', 'film']);
    });

    for (const role of ['dialog', 'alertdialog']) {
        it(`goes on while the visitor answers in an element with the role ${role}`, async () => {
            const page = open([]);

            press('film');
            touch(role, 'focusin');
            touch(role, 'pointerdown');
            page.choose('marketing');
            await settle();

            assert.deepEqual(page.told, ['question', 'film']);
        });
    }
});
