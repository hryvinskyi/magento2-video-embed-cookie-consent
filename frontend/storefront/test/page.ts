/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * A browser page for the tests: videos that ask before they open, as their buttons do, and a consent module with a
 * visitor who answers it. The consent module here has only what the real one publishes.
 */
import assert from 'node:assert/strict';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
import type { Consent, VideoAsk } from '../src/contract.d.ts';
import { start } from '../src/start.ts';

export const NOCOOKIE = 'https://www.youtube-nocookie.com/embed/';
export const YOUTUBE = 'https://www.youtube.com/embed/';

/** The category behind each player, as the server prints it. */
const PLAYERS = { [NOCOOKIE]: 'marketing', [YOUTUBE]: 'statistics' };

export interface Page {
    /** What happened, in order: a player opened, with its marks; the question came up */
    readonly told: string[];
    /** What the visitor allows from now on, told to whoever listens */
    readonly choose: (...categories: string[]) => void;
    /** Adds a listener of the consent, as the module's own dialog does when it opens */
    readonly listen: (listener: () => void) => void;
}

export interface Press {
    readonly address?: string;
    readonly ask?: string;
}

/** What happened on each page. */
const pages = new WeakMap<Document, string[]>();

/** The consent module's published object, and the visitor behind it. */
function consentModule(allowed: readonly string[], told: string[]): { consent: Consent; choose: Page['choose'] } {
    const listeners = new Set<() => void>();
    let current = allowed;

    return {
        consent: {
            allows: (category) => current.includes(category),
            onChange: (listener) => {
                listeners.add(listener);
                listener();
                return () => {
                    listeners.delete(listener);
                };
            },
            openPreferences: () => {
                told.push('question');
            },
        },
        choose: (...categories) => {
            current = categories;
            for (const listener of [...listeners]) {
                listener();
            }
        },
    };
}

/** Opens a page of a shop whose visitor allows these categories; null is a page without the consent script. */
export function open(allowed: readonly string[] | null): Page {
    const told: string[] = [];
    GlobalRegistrator.register({ url: 'https://shop.test/' });
    document.body.innerHTML = `
        <a href="#" id="link">A link of the page</a>
        <div role="dialog"><button id="dialog">Save choices</button></div>
        <div role="dialog" aria-modal="true" style="display: none">A dialog of the page nobody opened</div>
        <div role="alertdialog"><button id="alertdialog">Accept</button></div>`;
    const { consent, choose } = consentModule(allowed ?? [], told);
    if (allowed !== null) {
        window.hryvinskyiCookieConsent = consent;
    }
    start(window, PLAYERS);
    pages.set(document, told);

    return { told, choose, listen: consent.onChange };
}

/** Presses the button of a video: it asks first, and opens its player when nobody holds it. */
export function press(name: string, { address = `${NOCOOKIE}a-B_9WgXcQ0?rel=0`, ask = 'consent' }: Press = {}): void {
    const told = pages.get(document);
    assert.ok(told !== undefined, 'a page is open');
    const play: VideoAsk['play'] = (marks = {}) => {
        told.push([name, ...Object.entries(marks).map((mark) => mark.join('='))].join(' '));
    };
    const video = document.createElement('div');
    video.setAttribute('data-ve-address', address);
    document.body.append(video);
    if (video.dispatchEvent(new CustomEvent('ve:ask', { bubbles: true, cancelable: true, detail: { provider: 'youtube', ask, play } }))) {
        play();
    }
}

/** The visitor touches a part of the page. */
export function touch(id: string, how: 'pointerdown' | 'focusin'): void {
    const part = document.getElementById(id);
    assert.ok(part !== null, `the page holds #${id}`);
    part.dispatchEvent(new Event(how, { bubbles: true }));
}

/** A dialog that covers the page stands open: nothing outside it is within reach. */
export function cover(): void {
    document.getElementById('dialog')?.parentElement?.setAttribute('aria-modal', 'true');
}

/** Lets everything the page has begun come to an end. */
export const settle = async (): Promise<void> => {
    await new Promise((resolve) => {
        setTimeout(resolve, 0);
    });
};

/** Leaves the page, and with it the consent module it held: the global scope of the tests outlives a page. */
export async function leave(): Promise<void> {
    Reflect.deleteProperty(globalThis, 'hryvinskyiCookieConsent');
    if (GlobalRegistrator.isRegistered) {
        await GlobalRegistrator.unregister();
    }
}
