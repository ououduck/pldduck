import { describe, expect, it } from 'vitest';
import { buildSearchLink, normalizePathPrefix, validateSearchQuery } from './searchNudgeLinks';

describe('search nudge parameter links', () => {
  it('uses the PHP host root path with engine and query parameters', () => {
    expect(buildSearchLink('https://search.example.com', '/go', '你好', 'bing', 'php')).toBe(
      'https://search.example.com/?engine=bing&q=%E4%BD%A0%E5%A5%BD',
    );
  });

  it('uses the PHP host root even when a legacy prefix is configured', () => {
    expect(buildSearchLink('https://go.example.com/', '/help/me/', '你好 世界', 'bing')).toBe(
      'https://go.example.com/?engine=bing&q=%E4%BD%A0%E5%A5%BD+%E4%B8%96%E7%95%8C',
    );
  });

  it('generates the official LMGTFY URLs and provider codes', () => {
    expect(buildSearchLink('https://go.example.com', '/go', '你好', 'google', 'lmgtfy')).toBe(
      'https://zh.lmgtfy.com/?q=%E4%BD%A0%E5%A5%BD',
    );
    expect(buildSearchLink('https://go.example.com', '/go', '你好', 'bing', 'lmgtfy')).toBe(
      'https://zh.lmgtfy.com/?q=%E4%BD%A0%E5%A5%BD&s=b',
    );
    expect(buildSearchLink('https://go.example.com', '/go', '你好', 'duckduckgo', 'lmgtfy')).toBe(
      'https://zh.lmgtfy.com/?q=%E4%BD%A0%E5%A5%BD&s=d',
    );
    expect(buildSearchLink('https://go.example.com', '/go', '你好', 'yahoo', 'lmgtfy')).toBe(
      'https://zh.lmgtfy.com/?q=%E4%BD%A0%E5%A5%BD&s=y',
    );
  });

  it('normalizes a slash-only prefix to the root path', () => {
    expect(normalizePathPrefix('///')).toBe('');
    expect(buildSearchLink('https://go.example.com', '///', 'tea', 'google')).toBe(
      'https://go.example.com/?engine=google&q=tea',
    );
  });

  it('rejects blank searches and caps extremely long input', () => {
    expect(validateSearchQuery('   ')).toBe('请输入想搜索的问题。');
    expect(validateSearchQuery('x'.repeat(301))).toBe('问题不能超过 300 个字符。');
    expect(validateSearchQuery('今天吃什么')).toBeNull();
  });
});
