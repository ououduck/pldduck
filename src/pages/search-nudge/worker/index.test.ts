import { describe, expect, it, vi } from 'vitest';
import worker from './index';

const makeEnv = (existing: Record<string, unknown> | null = null) => {
  let inserted: unknown[] = [];
  const statement = {
    bind: vi.fn((...values: unknown[]) => {
      inserted = values;
      return {
        run: async () => ({ success: true }),
        first: async () => existing,
      };
    }),
  };
  const DB = { prepare: vi.fn(() => statement) };
  return { env: { DB, SHORT_LINK_PREFIX: '/go' }, DB, statement, getInserted: () => inserted };
};

describe('search nudge Cloudflare Worker', () => {
  it('creates a slug mapping without validating the frontend domain', async () => {
    const { env, statement } = makeEnv();
    const response = await worker.fetch(
      new Request('https://worker.example/api/create', {
        method: 'POST',
        headers: { Origin: 'https://any-frontend.example', 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: 'abc123', query: '怎样煮蛋', engine: 'bing' }),
      }),
      env as never,
    );
    expect(response.status).toBe(201);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect(statement.bind).toHaveBeenCalledWith('abc123', '怎样煮蛋', 'bing', expect.any(String));
  });

  it('rejects oversized JSON payloads before parsing', async () => {
    const { env, statement } = makeEnv();
    const response = await worker.fetch(
      new Request('https://worker.example/api/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: 'abc123', query: 'x'.repeat(9000), engine: 'google' }),
      }),
      env as never,
    );
    expect(response.status).toBe(413);
    expect(statement.bind).not.toHaveBeenCalled();
  });

  it('rejects arbitrary engines before writing a mapping', async () => {
    const { env, statement } = makeEnv();
    const response = await worker.fetch(
      new Request('https://worker.example/api/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: 'abc123', query: 'test', engine: 'https://evil.example' }),
      }),
      env as never,
    );
    expect(response.status).toBe(400);
    expect(statement.bind).not.toHaveBeenCalled();
  });

  it('renders the selected engine animation and an explicit search button without automatic navigation', async () => {
    const row = { query: '你好', engine: 'baidu', created_at: '2026-12-05T00:00:00Z' };
    const { env, statement } = makeEnv(row);
    const response = await worker.fetch(new Request('https://worker.example/go/abc123'), env as never);
    const html = await response.text();
    expect(response.status).toBe(200);
    expect(html).toContain('让我帮你用 百度 搜索');
    expect(html).toContain('href="https://www.baidu.com/s?wd=%E4%BD%A0%E5%A5%BD"');
    expect(html).toContain('点击搜索');
    expect(html).toContain('animationend');
    expect(html).not.toContain('location.replace');
    expect(html).not.toContain('setTimeout(');
    expect(statement.bind).toHaveBeenCalledWith('abc123');
  });

  it('falls back to Google when a stored engine value is not allowlisted', async () => {
    const row = { query: '你好', engine: '" onclick="alert(1)' };
    const { env } = makeEnv(row);
    const response = await worker.fetch(new Request('https://worker.example/go/abc123'), env as never);
    const html = await response.text();
    expect(html).toContain('<body class="google">');
    expect(html).not.toContain('onclick="alert(1)');
  });

  it('returns a not-found page for unknown slugs', async () => {
    const { env } = makeEnv(null);
    const response = await worker.fetch(new Request('https://worker.example/go/missing'), env as never);
    expect(response.status).toBe(404);
  });
});
