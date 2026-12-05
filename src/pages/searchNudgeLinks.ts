import { SEARCH_ENGINES, type SearchEngineId } from './searchNudgeEngines';

export const normalizePathPrefix = (prefix: string): string => {
  const trimmed = prefix.trim().replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}` : '';
};

export type SearchRoute = 'php' | 'lmgtfy';

export const buildSearchLink = (
  origin: string,
  prefix: string,
  query: string,
  engine: SearchEngineId,
  route: SearchRoute = 'php',
): string => {
  if (route === 'lmgtfy') {
    const selectedEngine = SEARCH_ENGINES.find((item) => item.id === engine);
    if (!selectedEngine || selectedEngine.lmgtfyCode === null) {
      throw new Error('此搜索引擎不支持 LMGTFY 线路。');
    }
    const url = new URL('https://zh.lmgtfy.com/');
    url.searchParams.set('q', query.trim());
    if (selectedEngine.lmgtfyCode) url.searchParams.set('s', selectedEngine.lmgtfyCode);
    return url.toString();
  }

  const url = new URL(origin);
  url.pathname = route === 'php' ? '/' : normalizePathPrefix(prefix) || '/';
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
