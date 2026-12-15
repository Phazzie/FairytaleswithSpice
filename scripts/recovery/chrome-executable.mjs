import { access } from 'node:fs/promises';
import { constants } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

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
const PATH_NAMES = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'];

async function pathIsExecutable(filePath) {
  try {
    await access(filePath, constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

async function whichExecutable(name) {
  try {
    const { stdout } = await execFileAsync('which', [name]);
    const found = stdout.trim().split('\n')[0];
    return found || undefined;
  } catch {
    return undefined;
  }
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
    const found = await which(name);
    if (found && await exists(found)) {
      return found;
    }
  }

  return undefined;
}
