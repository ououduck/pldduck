import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const toolDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'search-nudge');
const readPhpEntry = () => readFileSync(path.join(toolDirectory, 'server', 'index.php'), 'utf8');
const readHtaccess = () => readFileSync(path.join(toolDirectory, 'server', '.htaccess'), 'utf8');

describe('standalone PHP search page', () => {
  it('has a standalone PHP entry point in the restored server directory', () => {
    const source = readPhpEntry();
    expect(source).toContain("$_GET['engine']");
    expect(source).toContain("$_GET['q']");
    expect(source).toContain("$_SERVER['REQUEST_METHOD'] !== 'GET'");
    expect(source).toContain('http_response_code(400)');
  });

  it('routes the configured /go URL to the PHP entry and disables directory listing', () => {
    const rewrite = readHtaccess();
    expect(rewrite).toContain('Options -Indexes');
    expect(rewrite).toContain('RewriteRule ^go/?$ index.php [L,QSA]');
  });

  it('allows only fixed engine destinations and safely escapes submitted query', () => {
    const source = readPhpEntry();
    expect(source).toContain('ENT_QUOTES | ENT_SUBSTITUTE');
    expect(source).toContain('rawurlencode($query)');
    expect(source).toContain("'google'");
    expect(source).toContain("'bing'");
    expect(source).toContain("'duckduckgo'");
    expect(source).toContain("'yahoo'");
  });

  it('keeps custom logos, the dark overlay background and user-driven search', () => {
    const source = readPhpEntry();
    for (const image of [
      'https://img.pldduck.com/20261205174858668.png',
      'https://img.pldduck.com/20261205175018649.png',
      'https://img.pldduck.com/20261205175056289.png',
      'https://img.pldduck.com/20261205175133066.png',
      'https://img.pldduck.com/20261205175229404.png',
    ]) {
      expect(source).toContain(image);
    }
    expect(source).toContain('https://randompic.pldduck.com/ecy-h');
    expect(source).toContain('rgba(0,0,0,.78)');
    expect(source).toContain('让我帮你使用');
    expect(source).not.toContain('搜索引导动画结束后，点击按钮才会前往结果。');
    expect(source).not.toContain('location.replace');
  });
});
