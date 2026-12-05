import { afterEach, describe, expect, it } from 'vitest';
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { convertImageTree } from './convert-randompic-images.mjs';

const tempDirs = [];
const createTempDir = async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'randompic-convert-'));
  tempDirs.push(directory);
  return directory;
};

afterEach(async () => {
  await Promise.all(
    tempDirs
      .splice(0)
      .map((directory) => rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })),
  );
});

describe('RandomPIC image conversion', () => {
  it('keeps ecy folders untouched and outputs other groups as sequential numbered files', async () => {
    const root = await createTempDir();
    const source = path.join(root, 'pic');
    const output = path.join(root, 'pic-converted');
    await mkdir(path.join(source, 'bs'), { recursive: true });
    await mkdir(path.join(source, 'fj'), { recursive: true });
    await mkdir(path.join(source, 'ecy-h'), { recursive: true });
    await mkdir(path.join(source, 'ecy-v'), { recursive: true });
    await sharp({ create: { width: 4, height: 4, channels: 3, background: '#336699' } })
      .png()
      .toFile(path.join(source, 'bs', '10.png'));
    await sharp({ create: { width: 4, height: 4, channels: 3, background: '#993366' } })
      .jpeg()
      .toFile(path.join(source, 'bs', '2.jpg'));
    await sharp({ create: { width: 4, height: 4, channels: 3, background: '#ffffff' } })
      .png()
      .toFile(path.join(source, 'fj', 'landscape.png'));
    await sharp({ create: { width: 4, height: 4, channels: 3, background: '#000000' } })
      .webp()
      .toFile(path.join(source, 'ecy-h', '1.webp'));
    await sharp({ create: { width: 4, height: 4, channels: 3, background: '#000000' } })
      .webp()
      .toFile(path.join(source, 'ecy-v', '1.webp'));

    const result = await convertImageTree({ source, output, dryRun: false });
    expect(result.converted).toHaveLength(3);
    expect(result.skippedDirectories).toEqual(['ecy-h', 'ecy-v']);
    expect((await readdir(path.join(output, 'bs'))).sort()).toEqual(['1.webp', '2.webp']);
    expect(await readdir(path.join(output, 'fj'))).toEqual(['1.jpg']);
    expect((await sharp(await readFile(path.join(output, 'bs', '1.webp'))).metadata()).format).toBe('webp');
    expect((await sharp(await readFile(path.join(output, 'fj', '1.jpg'))).metadata()).format).toBe('jpeg');
    expect(await readFile(path.join(source, 'bs', '10.png'))).toBeTruthy();
    expect(await readdir(path.join(source, 'ecy-h'))).toEqual(['1.webp']);
  });

  it('numbers files by natural filename order and skips corrupt image files without gaps', async () => {
    const root = await createTempDir();
    const source = path.join(root, 'pic');
    const output = path.join(root, 'out');
    await mkdir(path.join(source, 'ys'), { recursive: true });
    await sharp({ create: { width: 2, height: 2, channels: 3, background: '#110000' } })
      .png()
      .toFile(path.join(source, 'ys', '10.png'));
    await sharp({ create: { width: 2, height: 2, channels: 3, background: '#001100' } })
      .png()
      .toFile(path.join(source, 'ys', '2.png'));
    await writeFile(path.join(source, 'ys', '3.jpg'), 'not an image');

    const result = await convertImageTree({ source, output, dryRun: false });
    expect(result.converted).toHaveLength(2);
    expect(result.failed).toHaveLength(1);
    expect((await readdir(path.join(output, 'ys'))).sort()).toEqual(['1.webp', '2.webp']);
  });

  it('resumes a partial sequential output without overwriting completed files', async () => {
    const root = await createTempDir();
    const source = path.join(root, 'pic');
    const output = path.join(root, 'out');
    await mkdir(path.join(source, 'bs'), { recursive: true });
    await mkdir(path.join(output, 'bs'), { recursive: true });
    await sharp({ create: { width: 2, height: 2, channels: 3, background: '#110000' } })
      .png()
      .toFile(path.join(source, 'bs', '1.png'));
    await sharp({ create: { width: 2, height: 2, channels: 3, background: '#001100' } })
      .png()
      .toFile(path.join(source, 'bs', '2.png'));
    const firstImage = await sharp({ create: { width: 2, height: 2, channels: 3, background: '#110000' } })
      .webp()
      .toBuffer();
    await writeFile(path.join(output, 'bs', '1.webp'), firstImage);
    await expect(convertImageTree({ source, output })).rejects.toThrow(/use --resume/i);

    const result = await convertImageTree({ source, output, resume: true });
    expect(result.converted).toHaveLength(1);
    expect(result.converted[0]).toBe(path.join(output, 'bs', '2.webp'));
    expect((await readdir(path.join(output, 'bs'))).sort()).toEqual(['1.webp', '2.webp']);
  });

  it('converts concurrently without exceeding the configured worker limit', async () => {
    const root = await createTempDir();
    const source = path.join(root, 'pic');
    const output = path.join(root, 'out');
    await mkdir(path.join(source, 'ys'), { recursive: true });
    for (let index = 1; index <= 16; index += 1) {
      await sharp({ create: { width: 256, height: 256, channels: 3, background: { r: index, g: 80, b: 130 } } })
        .png()
        .toFile(path.join(source, 'ys', `${index}.png`));
    }
    const result = await convertImageTree({ source, output, concurrency: 4 });
    expect(result.converted).toHaveLength(16);
    expect(result.peakConcurrency).toBeGreaterThan(1);
    expect(result.peakConcurrency).toBeLessThanOrEqual(4);
  });

  it('fills a missing sequence number on resume without overwriting other outputs', async () => {
    const root = await createTempDir();
    const source = path.join(root, 'pic');
    const output = path.join(root, 'out');
    await mkdir(path.join(source, 'bs'), { recursive: true });
    await mkdir(path.join(output, 'bs'), { recursive: true });
    for (let index = 1; index <= 3; index += 1) {
      await sharp({ create: { width: 2, height: 2, channels: 3, background: { r: index * 20, g: 0, b: 0 } } })
        .png()
        .toFile(path.join(source, 'bs', `${index}.png`));
    }
    const existing = await sharp({ create: { width: 2, height: 2, channels: 3, background: '#140000' } })
      .webp()
      .toBuffer();
    await writeFile(path.join(output, 'bs', '1.webp'), existing);
    await writeFile(path.join(output, 'bs', '3.webp'), existing);

    const result = await convertImageTree({ source, output, resume: true });
    expect(result.converted).toHaveLength(1);
    expect(result.converted[0]).toBe(path.join(output, 'bs', '2.webp'));
    expect((await readdir(path.join(output, 'bs'))).sort()).toEqual(['1.webp', '2.webp', '3.webp']);
  });

  it('refuses to write converted output inside the source tree', async () => {
    const root = await createTempDir();
    const source = path.join(root, 'pic');
    await mkdir(source);
    await expect(convertImageTree({ source, output: path.join(source, 'converted'), dryRun: true })).rejects.toThrow(
      /must not be inside/i,
    );
  });
});
