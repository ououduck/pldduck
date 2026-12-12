export const SEARCH_ENGINES = [
  {
    id: 'google',
    name: 'Google',
    logo: 'https://img.pldduck.com/20261205174858668.png',
    url: 'https://www.google.com/search?q=',
  },
  {
    id: 'bing',
    name: 'Bing',
    logo: 'https://img.pldduck.com/20261205175018649.png',
    url: 'https://www.bing.com/search?q=',
  },
  {
    id: 'baidu',
    name: '百度',
    logo: 'https://img.pldduck.com/20261205175056289.png',
    url: 'https://www.baidu.com/s?wd=',
  },
  {
    id: 'duckduckgo',
    name: 'DuckDuckGo',
    logo: 'https://img.pldduck.com/20261205175133066.png',
    url: 'https://duckduckgo.com/?q=',
  },
  {
    id: 'yahoo',
    name: 'Yahoo',
    logo: 'https://img.pldduck.com/20261205175229404.png',
    url: 'https://search.yahoo.com/search?p=',
  },
] as const;

export type SearchEngineId = (typeof SEARCH_ENGINES)[number]['id'];
export const DEFAULT_SEARCH_ENGINE: SearchEngineId = 'bing';
export const isSearchEngineId = (value: unknown): value is SearchEngineId =>
  SEARCH_ENGINES.some((engine) => engine.id === value);
