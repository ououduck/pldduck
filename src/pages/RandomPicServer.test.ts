import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const serverPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'randompic', 'server');
const readServerFile = (name: string) => readFileSync(path.join(serverPath, name), 'utf8');

describe('RandomPIC PHP redirect service', () => {
  it('keeps image origin, ranges, destination folders, and suffixes user-configurable', () => {
    const config = readServerFile('config.php');
    expect(config).toContain("'target_origin' => 'https://example2.com'");
    expect(config).toContain("'desktop_directory' => 'ecy-h'");
    expect(config).toContain("'mobile_directory' => 'ecy-y'");
    expect(config).toContain("'directory' => 'fj'");
    expect(config).toContain("'min' => 1");
    expect(config).toContain("'max' => 100");
    expect(config).toContain("'extension' => 'webp'");
    expect(config).toContain("'extension' => 'jpg'");
  });

  it('provides physical PHP directory entry points and needs no .htaccess', () => {
    expect(existsSync(path.join(serverPath, '.htaccess'))).toBe(false);
    for (const route of ['ecy-', 'ecy-h', 'ecy-v', 'fj', 'ys']) {
      const entry = path.join(serverPath, route, 'index.php');
      expect(existsSync(entry)).toBe(true);
      expect(readFileSync(entry, 'utf8')).toContain(`'${route}'`);
    }
  });

  it('uses device hints and user agent to select layout and sends a random numeric redirect', () => {
    const source = readServerFile('redirect.php');
    expect(source).toContain('HTTP_SEC_CH_UA_MOBILE');
    expect(source).toContain('HTTP_USER_AGENT');
    expect(source).toContain('random_int($minimum, $maximum)');
    expect(source).toContain("header('Location: ' . $destination, true, 302)");
    expect(source).toContain("header('Vary: User-Agent, Sec-CH-UA-Mobile')");
  });
});
