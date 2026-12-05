export const SEARCH_ENGINES = [
  { id: 'google', name: 'Google', color: '#4285f4', url: 'https://www.google.com/search?q=' },
  { id: 'bing', name: 'Bing', color: '#008373', url: 'https://www.bing.com/search?q=' },
  { id: 'baidu', name: '百度', color: '#2932e1', url: 'https://www.baidu.com/s?wd=' },
  { id: 'duckduckgo', name: 'DuckDuckGo', color: '#de5833', url: 'https://duckduckgo.com/?q=' },
] as const;

export type SearchEngineId = (typeof SEARCH_ENGINES)[number]['id'];
export const DEFAULT_SEARCH_ENGINE: SearchEngineId = 'google';
export const isSearchEngineId = (value: unknown): value is SearchEngineId =>
  SEARCH_ENGINES.some((engine) => engine.id === value);
