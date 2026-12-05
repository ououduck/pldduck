import { describe, expect, it } from 'vitest';
import worker from './index';

const makeEnv = (prefix = '/go') => ({ SHORT_LINK_PREFIX: prefix });

describe('stateless search nudge Worker', () => {
  it('renders the selected engine from URL parameters without any database binding', async () => {
    const response = await worker.fetch(
      new Request('https://worker.example/go?engine=baidu&q=%E4%BD%A0%E5%A5%BD'),
      makeEnv() as never,
    );
    const html = await response.text();
    expect(response.status).toBe(200);
    expect(html).toContain('让我帮你用 百度 搜索');
    expect(html).toContain('href="https://www.baidu.com/s?wd=%E4%BD%A0%E5%A5%BD"');
    expect(html).toContain('animationend');
    expect(html).not.toContain('location.replace');
    expect(html).not.toContain('setTimeout(');
  });

  it('renders the selected engine logo and fixed Yahoo search target', async () => {
    const response = await worker.fetch(
      new Request('https://worker.example/go?engine=yahoo&q=hello'),
      makeEnv() as never,
    );
    const html = await response.text();
    expect(response.status).toBe(200);
    expect(html).toContain('让我帮你用 Yahoo 搜索');
    expect(html).toContain('style="color:#6001d2" aria-hidden="true">y!</span>');
    expect(html).toContain('href="https://search.yahoo.com/search?p=hello"');
    expect(html).toContain('background:#0a0a0a');
    expect(html).toContain('background:#fafafa');
  });

  it('uses the configured path and requires both engine and query parameters', async () => {
    const response = await worker.fetch(
      new Request('https://worker.example/help/me?engine=bing&q=eggs'),
      makeEnv('/help/me') as never,
    );
    expect(response.status).toBe(200);
    expect(await response.text()).toContain('让我帮你用 Bing 搜索');

    const missing = await worker.fetch(
      new Request('https://worker.example/help/me?q=eggs'),
      makeEnv('/help/me') as never,
    );
    expect(missing.status).toBe(400);
  });

  it('rejects unsupported engines and oversized query parameters', async () => {
    const invalidEngine = await worker.fetch(
      new Request('https://worker.example/go?engine=https%3A%2F%2Fevil.example&q=test'),
      makeEnv() as never,
    );
    expect(invalidEngine.status).toBe(400);

    const longQuery = await worker.fetch(
      new Request(`https://worker.example/go?engine=google&q=${'x'.repeat(301)}`),
      makeEnv() as never,
    );
    expect(longQuery.status).toBe(400);
  });

  it('does not accept unknown paths or non-GET requests', async () => {
    const wrongPath = await worker.fetch(
      new Request('https://worker.example/wrong?engine=google&q=test'),
      makeEnv() as never,
    );
    expect(wrongPath.status).toBe(404);

    const wrongMethod = await worker.fetch(
      new Request('https://worker.example/go?engine=google&q=test', { method: 'POST' }),
      makeEnv() as never,
    );
    expect(wrongMethod.status).toBe(405);
  });
});
