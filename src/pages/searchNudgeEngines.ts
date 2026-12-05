export const SEARCH_ENGINES = [
  {
    id: 'google',
    name: 'Google',
    logo: 'G',
    color: '#4285f4',
    url: 'https://www.google.com/search?q=',
    lmgtfyCode: '',
  },
  { id: 'bing', name: 'Bing', logo: 'b', color: '#008373', url: 'https://www.bing.com/search?q=', lmgtfyCode: 'b' },
  { id: 'baidu', name: '百度', logo: 'B', color: '#2932e1', url: 'https://www.baidu.com/s?wd=', lmgtfyCode: null },
  {
    id: 'duckduckgo',
    name: 'DuckDuckGo',
    logo: 'D',
    color: '#de5833',
    url: 'https://duckduckgo.com/?q=',
    lmgtfyCode: 'd',
  },
  {
    id: 'yahoo',
    name: 'Yahoo',
    logo: 'y!',
    color: '#6001d2',
    url: 'https://search.yahoo.com/search?p=',
    lmgtfyCode: 'y',
  },
] as const;

export type SearchEngineId = (typeof SEARCH_ENGINES)[number]['id'];
export const DEFAULT_SEARCH_ENGINE: SearchEngineId = 'google';
export const isSearchEngineId = (value: unknown): value is SearchEngineId =>
  SEARCH_ENGINES.some((engine) => engine.id === value);
