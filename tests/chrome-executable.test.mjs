import assert from 'node:assert/strict';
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

await testEnvOverridesTheImagePath();
await testImageChromiumWinsWhenPresent();
await testPathLookupWhenFixedCandidatesAreMissing();
await testMissingBrowserReturnsUndefined();
console.log('Chrome executable resolver tests passed');
