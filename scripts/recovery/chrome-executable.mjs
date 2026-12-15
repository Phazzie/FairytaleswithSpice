// Created: 2026-12-15 14:50 UTC

import { stat } from 'node:fs/promises';
import path from 'node:path';

const ENV_KEYS = ['STORY_LAB_CHROME', 'CHROME_BIN'];
const FIXED_CANDIDATES = [
  '/opt/pw-browsers/chromium',
  '/opt/google/chrome/chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/local/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser'
];
const PATH_NAMES = [
  'google-chrome',
  'google-chrome-stable',
  'chrome',
  'chromium',
  'chromium-browser',
  ...(process.platform === 'win32' ? ['chrome.exe', 'chromium.exe'] : [])
];

async function pathIsExecutable(filePath) {
  try {
    const info = await stat(filePath);
    if (!info.isFile()) {
      return false;
    }
    if (process.platform === 'win32') {
      return true;
    }
    return (info.mode & 0o111) !== 0;
  } catch {
    return false;
  }
}

async function whichExecutable(name, env = process.env) {
  const pathValue = env.PATH || env.Path || '';
  const delimiter = process.platform === 'win32' ? ';' : ':';
  for (const dir of pathValue.split(delimiter)) {
    if (!dir) {
      continue;
    }
    const candidate = path.join(dir, name);
    if (await pathIsExecutable(candidate)) {
      return candidate;
    }
  }
  return undefined;
}

export async function resolveChromeExecutable({
  env = process.env,
  exists = pathIsExecutable,
  which = whichExecutable
} = {}) {
  for (const key of ENV_KEYS) {
    const value = env[key];
    if (value && await exists(value)) {
      return value;
    }
  }

  for (const candidate of FIXED_CANDIDATES) {
    if (await exists(candidate)) {
      return candidate;
    }
  }

  for (const name of PATH_NAMES) {
    const found = await which(name, env);
    if (found && await exists(found)) {
      return found;
    }
  }

  return undefined;
}
