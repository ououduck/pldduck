import type { SearchEngineId } from './searchNudgeEngines';

export const buildSearchLink = (origin: string, query: string, engine: SearchEngineId): string => {
  const url = new URL(origin);
  url.pathname = '/';
  url.searchParams.set('engine', engine);
  url.searchParams.set('q', query.trim());
  return url.toString();
};

export const validateSearchQuery = (query: string): string | null => {
  const normalized = query.trim();
  if (!normalized) return '请输入想搜索的问题。';
  if (Array.from(normalized).length > 300) return '问题不能超过 300 个字符。';
  return null;
};
