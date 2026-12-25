const STORAGE_KEY = 'gemini_api_key';

function isUsableApiKey(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed === 'undefined') return false;
  const lowered = trimmed.toLowerCase();
  return !(
    lowered.includes('your_') ||
    lowered.includes('api_key_here') ||
    lowered === 'changeme' ||
    lowered === 'placeholder'
  );
}

function readEnvApiKey(): string {
  const value = process.env.API_KEY || process.env.GEMINI_API_KEY || '';
  return isUsableApiKey(value) ? value.trim() : '';
}

export function getEnvApiKey(): string {
  return readEnvApiKey();
}

export function getStoredApiKey(): string {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)?.trim() || '';
    return isUsableApiKey(stored) ? stored : '';
  } catch {
    return '';
  }
}

export function setStoredApiKey(key: string): void {
  const trimmed = key.trim();
  try {
    if (isUsableApiKey(trimmed)) {
      localStorage.setItem(STORAGE_KEY, trimmed);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage failures (private mode, disabled storage).
  }
}

export function clearStoredApiKey(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
}

/** Prefer a user-entered key, then a build-time env key for local development. */
export function getApiKey(): string {
  return getStoredApiKey() || getEnvApiKey();
}

export function hasApiKey(): boolean {
  return Boolean(getApiKey());
}
