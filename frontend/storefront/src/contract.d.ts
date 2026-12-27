/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * What this script reads from the two modules it joins, and no more: the event of a video that is about to open a
 * player, and the consent object of the page.
 */

/** What the event `ve:ask` of a video carries. */
export interface VideoAsk {
    /** What the shop chose about asking a visitor first; empty when the page carries no choice */
    readonly ask: string;
    /** Opens the player without asking again, with these attributes set before its address */
    readonly play: (marks?: Readonly<Record<string, string>>) => void;
}

/** The part of `window.hryvinskyiCookieConsent` this script uses. */
export interface Consent {
    /** Whether the visitor allows a category now */
    readonly allows: (category: string) => boolean;
    /** Calls the listener at once and after each choice; answers what takes it off again */
    readonly onChange: (listener: () => void) => () => void;
    /** Opens the cookie settings, where the visitor chooses */
    readonly openPreferences: () => void;
}

declare global {
    interface GlobalEventHandlersEventMap {
        've:ask': CustomEvent<VideoAsk>;
    }

    interface Window {
        hryvinskyiCookieConsent?: Consent;
    }
}
