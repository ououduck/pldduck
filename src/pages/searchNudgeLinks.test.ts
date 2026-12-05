import { describe, expect, it } from 'vitest';
import { buildShortLink, createSlug, normalizePathPrefix, validateSearchQuery } from './searchNudgeLinks';

describe('search nudge short links', () => {
  it('joins a configurable origin and prefix with a frontend-generated slug', () => {
    expect(buildShortLink('https://go.example.com/', '/help/me/', 'ab12cd')).toBe(
      'https://go.example.com/help/me/ab12cd',
    );
  });

  it('normalizes empty or slash-only prefixes to the root', () => {
    expect(normalizePathPrefix('///')).toBe('');
    expect(buildShortLink('https://go.example.com', '', 'ab12cd')).toBe('https://go.example.com/ab12cd');
  });

  it('rejects blank searches and caps extremely long input', () => {
    expect(validateSearchQuery('   ')).toBe('请输入想搜索的问题。');
    expect(validateSearchQuery('x'.repeat(301))).toBe('问题不能超过 300 个字符。');
    expect(validateSearchQuery('今天吃什么')).toBeNull();
  });

  it('creates URL-safe six-character slugs from supplied random values', () => {
    expect(createSlug(() => 0)).toBe('aaaaaa');
    expect(createSlug(() => 0.999999)).toBe('999999');
  });
});
