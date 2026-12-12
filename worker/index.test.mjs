// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import worker from './index.mjs';

describe('retired status endpoint', () => {
  it('/api/status returns 404 and makes no upstream request', async () => {
    const upstreamFetch = vi.fn();
    vi.stubGlobal('fetch', upstreamFetch);
    try {
      const response = await worker.fetch(new Request('https://www.pldduck.com/api/status'));

      expect(response.status).toBe(404);
      expect(upstreamFetch).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
