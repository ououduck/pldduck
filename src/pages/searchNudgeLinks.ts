const SLUG_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';
const SLUG_LENGTH = 6;

export const normalizePathPrefix = (prefix: string): string => {
  const trimmed = prefix.trim().replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}` : '';
};

export const buildShortLink = (origin: string, prefix: string, slug: string): string => {
  const normalizedOrigin = origin.trim().replace(/\/+$/g, '');
  const normalizedPrefix = normalizePathPrefix(prefix);
  return `${normalizedOrigin}${normalizedPrefix}/${encodeURIComponent(slug)}`;
};

export const createSlug = (random?: () => number): string => {
  if (random) {
    return Array.from({ length: SLUG_LENGTH }, () => SLUG_ALPHABET[Math.floor(random() * SLUG_ALPHABET.length)]).join(
      '',
    );
  }
  if (globalThis.crypto?.getRandomValues) {
    const bytes = globalThis.crypto.getRandomValues(new Uint8Array(SLUG_LENGTH));
    return Array.from(bytes, (byte) => SLUG_ALPHABET[byte % SLUG_ALPHABET.length]).join('');
  }
  return Array.from(
    { length: SLUG_LENGTH },
    () => SLUG_ALPHABET[Math.floor(Math.random() * SLUG_ALPHABET.length)],
  ).join('');
};

export const validateSearchQuery = (query: string): string | null => {
  const normalized = query.trim();
  if (!normalized) return '请输入想搜索的问题。';
  if (normalized.length > 300) return '问题不能超过 300 个字符。';
  return null;
};
