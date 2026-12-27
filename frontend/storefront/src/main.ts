/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

import { start } from './start.ts';

/** The script's own tag carries the category behind each player, as the server knows it. */
const PLAYERS = 'data-video-consent';

const players: unknown = JSON.parse(document.querySelector(`[${PLAYERS}]`)?.getAttribute(PLAYERS) ?? '{}');

start(window, Object.fromEntries(Object.entries(Object(players)).map(([address, category]) => [address, String(category)])));
