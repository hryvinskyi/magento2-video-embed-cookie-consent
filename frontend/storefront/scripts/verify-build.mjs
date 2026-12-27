/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
// @ts-check

/*
 * Proves the committed scripts are exactly what the sources build to: rebuilds everything scripts/entries.mjs lists
 * into a temporary directory and compares each file byte for byte with its committed copy in view/frontend/web/. A
 * file that differs or is not committed fails the check (exit code 1).
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { OUT_DIR, OUTPUTS, WORKSPACE } from './entries.mjs';

const scratch = await mkdtemp(join(tmpdir(), 'video-embed-cookie-consent-storefront-build-'));
/** @type {string[]} */
const problems = [];
try {
    execFileSync(process.execPath, [join(WORKSPACE, 'scripts/build.mjs'), '--out', scratch], { stdio: 'inherit' });
    for (const output of OUTPUTS) {
        const committed = join(OUT_DIR, output.file);
        if (!existsSync(committed)) {
            problems.push(`missing: ${committed} is built but not committed`);
        } else if (!(await readFile(join(scratch, output.file))).equals(await readFile(committed))) {
            problems.push(`differs: ${committed} does not match what its sources build to`);
        }
    }
} finally {
    await rm(scratch, { recursive: true, force: true });
}

if (problems.length > 0) {
    process.stderr.write(`The committed build is out of date. Run npm run build.\n  ${problems.join('\n  ')}\n`);
    process.exit(1);
}
process.stdout.write(`The committed build in ${OUT_DIR} matches its sources.\n`);
