// Created: 2026-12-15 14:50 UTC

import assert from 'node:assert/strict';
import { chmod, mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { resolveChromeExecutable } from '../scripts/recovery/chrome-executable.mjs';

function existsOnly(...paths) {
  const allowed = new Set(paths);
  return async filePath => allowed.has(filePath);
}

async function testEnvOverridesTheImagePath() {
  const resolved = await resolveChromeExecutable({
    env: {
      STORY_LAB_CHROME: '/tmp/missing-chrome',
      CHROME_BIN: '/opt/google/chrome/chrome'
    },
    exists: existsOnly('/opt/google/chrome/chrome', '/opt/pw-browsers/chromium'),
    which: async () => '/usr/bin/google-chrome'
  });
  assert.equal(resolved, '/opt/google/chrome/chrome');
}

async function testImageChromiumWinsWhenPresent() {
  const resolved = await resolveChromeExecutable({
    env: {},
    exists: existsOnly('/opt/pw-browsers/chromium', '/opt/google/chrome/chrome'),
    which: async () => {
      throw new Error('which should not run when a fixed candidate exists');
    }
  });
  assert.equal(resolved, '/opt/pw-browsers/chromium');
}

async function testPathLookupWhenFixedCandidatesAreMissing() {
  const resolved = await resolveChromeExecutable({
    env: {},
    exists: existsOnly('/usr/local/bin/google-chrome'),
    which: async name => (name === 'google-chrome' ? '/usr/local/bin/google-chrome' : undefined)
  });
  assert.equal(resolved, '/usr/local/bin/google-chrome');
}

async function testMissingBrowserReturnsUndefined() {
  const resolved = await resolveChromeExecutable({
    env: { CHROME_BIN: '/tmp/missing-chrome' },
    exists: async () => false,
    which: async () => undefined
  });
  assert.equal(resolved, undefined);
}

async function testDirectoryCandidateIsSkipped() {
  const dir = await mkdtemp(path.join(tmpdir(), 'chrome-dir-'));
  const nested = path.join(dir, 'not-a-browser');
  const file = path.join(dir, 'chrome-bin');
  await mkdir(nested);
  await writeFile(file, '#!/bin/sh\n');
  await chmod(file, 0o755);
  const resolved = await resolveChromeExecutable({
    env: { STORY_LAB_CHROME: nested, CHROME_BIN: file },
    which: async () => undefined
  });
  assert.equal(resolved, file);
}

async function testPathWalkFindsChromeWithoutWhich() {
  const binDir = await mkdtemp(path.join(tmpdir(), 'chrome-path-'));
  const chrome = path.join(binDir, 'chrome');
  await writeFile(chrome, '#!/bin/sh\n');
  await chmod(chrome, 0o755);
  const resolved = await resolveChromeExecutable({
    env: { PATH: binDir },
    exists: async filePath => filePath === chrome
  });
  assert.equal(resolved, chrome);
}

await testEnvOverridesTheImagePath();
await testImageChromiumWinsWhenPresent();
await testPathLookupWhenFixedCandidatesAreMissing();
await testMissingBrowserReturnsUndefined();
await testDirectoryCandidateIsSkipped();
await testPathWalkFindsChromeWithoutWhich();
console.log('Chrome executable resolver tests passed');
