import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const serverPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'randompic', 'server');
const readServerFile = (name: string) => readFileSync(path.join(serverPath, name), 'utf8');

describe('RandomPIC PHP redirect service', () => {
  it('keeps image origin, routes, ranges, destination folders, and suffixes user-configurable', () => {
    const config = readServerFile('config.php');
    expect(config).toContain("'directory' => 'ecy-h'");
    expect(config).toContain("'directory' => 'ecy-v'");
    expect(config).toContain("'directory' => 'ys'");
    expect(config).toContain("'directory' => 'yscos'");
    expect(config).toContain("'directory' => 'jk'");
    expect(config).toContain("'directory' => 'hs'");
    expect(config).toContain("'directory' => 'bs'");
    expect(config).toContain("'min' => 1");
    for (const maximum of [901, 3306, 592, 169, 382, 572, 968]) {
      expect(config).toContain(`'max' => ${maximum}`);
    }
    expect(config).toContain("'extension' => 'webp'");
    expect(config).not.toContain("'extension' => 'jpg'");
    expect(config).not.toContain("'mode' => 'auto'");
  });

  it('provides physical PHP directory entry points and needs no .htaccess', () => {
    expect(existsSync(path.join(serverPath, '.htaccess'))).toBe(false);
    expect(existsSync(path.join(serverPath, 'fj'))).toBe(false);
    expect(existsSync(path.join(serverPath, 'ecy'))).toBe(false);
    for (const route of ['ecy-h', 'ecy-v', 'ys', 'yscos', 'jk', 'hs', 'bs']) {
      const entry = path.join(serverPath, route, 'index.php');
      expect(existsSync(entry)).toBe(true);
      expect(readFileSync(entry, 'utf8')).toContain(`'${route}'`);
    }
  });

  it('uses fixed destinations and does not inspect client device types', () => {
    const source = readServerFile('redirect.php');
    expect(source).toContain("$directory = $route['directory'] ?? ''");
    expect(source).toContain('random_int($minimum, $maximum)');
    expect(source).toContain("header('Location: ' . $destination, true, 302)");
    expect(source).not.toContain('HTTP_SEC_CH_UA_MOBILE');
    expect(source).not.toContain('HTTP_USER_AGENT');
    expect(source).not.toContain("$mode === 'auto'");
  });
});
