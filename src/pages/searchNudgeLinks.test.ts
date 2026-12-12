import { describe, expect, it } from 'vitest';
import { buildSearchLink, validateSearchQuery } from './searchNudgeLinks';

describe('search nudge parameter links', () => {
  it('uses the PHP host root path with engine and query parameters', () => {
    expect(buildSearchLink('https://search.example.com', '你好', 'bing')).toBe(
      'https://search.example.com/?engine=bing&q=%E4%BD%A0%E5%A5%BD',
    );
  });

  it('uses the PHP host root even if the origin includes a path and trims the query', () => {
    expect(buildSearchLink('https://go.example.com/help/me/', '  你好 世界  ', 'bing')).toBe(
      'https://go.example.com/?engine=bing&q=%E4%BD%A0%E5%A5%BD+%E4%B8%96%E7%95%8C',
    );
  });

  it('rejects blank searches and caps extremely long input', () => {
    expect(validateSearchQuery('   ')).toBe('请输入想搜索的问题。');
    expect(validateSearchQuery('x'.repeat(301))).toBe('问题不能超过 300 个字符。');
    expect(validateSearchQuery('今天吃什么')).toBeNull();
  });
});
