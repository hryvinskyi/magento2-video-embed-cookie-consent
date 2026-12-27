/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/** The category a visitor is asked for, by the start of a player's address. */
export type Players = Readonly<Record<string, string>>;

/** The category behind a player; undefined when nobody has to be asked. */
export const categoryOf = (players: Players, address: string): string | undefined =>
    Object.entries(players).find(([start]) => address.startsWith(start))?.[1];
