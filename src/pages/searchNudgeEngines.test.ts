import { describe, expect, it } from 'vitest';
import { isSearchEngineId, SEARCH_ENGINES } from './searchNudgeEngines';

const expectedLogos = [
  ['google', 'https://img.pldduck.com/20261205174858668.png'],
  ['bing', 'https://img.pldduck.com/20261205175018649.png'],
  ['baidu', 'https://img.pldduck.com/20261205175056289.png'],
  ['duckduckgo', 'https://img.pldduck.com/20261205175133066.png'],
  ['yahoo', 'https://img.pldduck.com/20261205175229404.png'],
];

describe('search nudge engines', () => {
  it('offers five engines with their own fixed result URL endpoints', () => {
    expect(SEARCH_ENGINES.map(({ id, url }) => [id, url])).toEqual([
      ['google', 'https://www.google.com/search?q='],
      ['bing', 'https://www.bing.com/search?q='],
      ['baidu', 'https://www.baidu.com/s?wd='],
      ['duckduckgo', 'https://duckduckgo.com/?q='],
      ['yahoo', 'https://search.yahoo.com/search?p='],
    ]);
  });

  it.each(expectedLogos)('uses the selected %s logo URL', (id, logo) => {
    expect(SEARCH_ENGINES.find((engine) => engine.id === id)?.logo).toBe(logo);
  });

  it('accepts only known engine identifiers', () => {
    expect(isSearchEngineId('bing')).toBe(true);
    expect(isSearchEngineId('https://evil.example/')).toBe(false);
  });
});
