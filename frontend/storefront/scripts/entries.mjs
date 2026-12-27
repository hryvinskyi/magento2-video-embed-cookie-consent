/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
// @ts-check

/*
 * What the build produces from this workspace, in the module's view/frontend/web/: each output is one self-contained
 * classic script, built from its entry. An output is added by adding it here; verify-build covers everything listed.
 */
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** This workspace's directory. */
export const WORKSPACE = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** Where the outputs are committed. */
export const OUT_DIR = resolve(WORKSPACE, '../../view/frontend/web');

/** Each output, relative to OUT_DIR, and its entry, relative to the workspace. */
export const OUTPUTS = Object.freeze([
    Object.freeze({ file: 'js/question.js', entry: 'src/main.ts' }),
]);
