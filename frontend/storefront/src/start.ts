/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

import type {} from './contract.d.ts';
import { categoryOf, type Players } from './domain/players.ts';

/** The consent module holds a frame it finds, unless the frame names its category itself. */
const MARK = 'data-consent-category';

/** Where a visitor answers: the cookie settings and the banner are dialogs. */
const ANSWERS = '[role="dialog"],[role="alertdialog"]';

/**
 * Whether an open dialog covers the page, so that nothing outside it is within reach. A page may keep a closed one in
 * its markup, so only a visible one counts; a browser that cannot tell counts none.
 */
const isCovered = (doc: Document): boolean =>
    [...doc.querySelectorAll('[aria-modal="true"]')].some((dialog) => dialog.checkVisibility?.({ visibilityProperty: true }));

/**
 * Asks before a player is loaded. A video whose category the visitor has not allowed stays closed and the cookie
 * settings open; it plays once they allow the category. One video waits at a time, and only for the answer to its own
 * question: a refusal, the press of another video, or a turn to another part of the page ends the wait, so that a choice
 * made later for another reason starts nothing.
 */
export function start(win: Window, players: Players): void {
    const doc = win.document;
    let wait = new AbortController();

    doc.addEventListener('ve:ask', (event) => {
        const { ask, play } = event.detail;
        const address = event.target instanceof Element ? event.target.getAttribute('data-ve-address') : null;
        const category = categoryOf(players, address ?? '');
        const consent = win.hryvinskyiCookieConsent;

        wait.abort();
        if (category === undefined || (ask !== 'never' && consent?.allows(category))) {
            return;
        }
        event.preventDefault();
        if (ask === 'never') {
            play({ [MARK]: category });
            return;
        }
        if (consent === undefined) {
            console.error('The video was not loaded: Cookie Consent is not on this page, so nobody could be asked.');
            return;
        }

        wait = new AbortController();
        const { signal } = wait;
        const end = wait.abort.bind(wait);
        const turn = ({ target }: Event): void => {
            if (!(target instanceof Element && target.closest(ANSWERS)) && !isCovered(doc)) {
                end();
            }
        };
        doc.addEventListener('pointerdown', turn, { signal });
        doc.addEventListener('focusin', turn, { signal });

        // The first call tells what is in force already; every later one is an answer.
        let asked = false;
        const stop = consent.onChange(() => {
            if (!asked) {
                return;
            }
            end();
            if (consent.allows(category)) {
                // The dialog closes on the same news and would take the focus from a player opened before that.
                queueMicrotask(play);
            }
        });
        asked = true;
        signal.addEventListener('abort', stop);
        consent.openPreferences();
    });
}
