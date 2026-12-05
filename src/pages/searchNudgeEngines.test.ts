import { describe, expect, it } from 'vitest';
import { isSearchEngineId, SEARCH_ENGINES } from './searchNudgeEngines';

describe('search nudge engines', () => {
  it('offers four engines with their own fixed result URL endpoints', () => {
    expect(SEARCH_ENGINES.map(({ id, url }) => [id, url])).toEqual([
      ['google', 'https://www.google.com/search?q='],
      ['bing', 'https://www.bing.com/search?q='],
      ['baidu', 'https://www.baidu.com/s?wd='],
      ['duckduckgo', 'https://duckduckgo.com/?q='],
      ['yahoo', 'https://search.yahoo.com/search?p='],
    ]);
  });

  it('maps LMGTFY-supported providers to the official s values', () => {
    expect(SEARCH_ENGINES.map(({ id, lmgtfyCode }) => [id, lmgtfyCode || null])).toEqual([
      ['google', null],
      ['bing', 'b'],
      ['baidu', null],
      ['duckduckgo', 'd'],
      ['yahoo', 'y'],
    ]);
  });

  it('accepts only known engine identifiers', () => {
    expect(isSearchEngineId('bing')).toBe(true);
    expect(isSearchEngineId('https://evil.example/')).toBe(false);
  });
});
