#!/usr/bin/env node
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdir, readdir, rename, rm, stat } from 'node:fs/promises';
import sharp from 'sharp';

export const DEFAULT_SOURCE = path.join(process.env.USERPROFILE ?? process.env.HOME ?? '', 'Downloads', 'pic');
export const SKIPPED_DIRECTORY_NAMES = new Set(['ecy-h', 'ecy-v']);
export const IMAGE_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.bmp',
  '.gif',
  '.tif',
  '.tiff',
  '.avif',
  '.heic',
]);
const naturalCompare = new Intl.Collator('en', { numeric: true, sensitivity: 'base' }).compare;
const isInside = (parent, child) => {
  const relative = path.relative(parent, child);
  return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative));
};

const collectImages = async (sourceRoot) => {
  const groups = new Map();
  const skippedDirectories = [];
  const walk = async (directory, category, relativeDirectory = '') => {
    const entries = await readdir(directory, { withFileTypes: true });
    entries.sort((left, right) => naturalCompare(left.name, right.name));
    for (const entry of entries) {
      const absolute = path.join(directory, entry.name);
      const relative = path.join(relativeDirectory, entry.name);
      if (entry.isDirectory()) {
        if (SKIPPED_DIRECTORY_NAMES.has(entry.name.toLowerCase())) {
          skippedDirectories.push(relative);
          continue;
        }
        await walk(absolute, category || entry.name, relative);
        continue;
      }
      if (!entry.isFile() || !IMAGE_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) continue;
      const group = category || 'root';
      const items = groups.get(group) ?? [];
      items.push({ absolute, relative });
      groups.set(group, items);
    }
  };
  await walk(sourceRoot, '');
  for (const items of groups.values()) items.sort((left, right) => naturalCompare(left.relative, right.relative));
  return { groups, skippedDirectories: skippedDirectories.sort(naturalCompare) };
};

const mapConcurrent = async (items, limit, mapper) => {
  const results = new Array(items.length);
  let nextIndex = 0;
  const workerCount = Math.min(limit, items.length);
  await Promise.all(
    Array.from({ length: workerCount }, async () => {
      while (true) {
        const index = nextIndex;
        nextIndex += 1;
        if (index >= items.length) return;
        results[index] = await mapper(items[index], index);
      }
    }),
  );
  return results;
};

export const convertImageTree = async ({
  source,
  output,
  dryRun = false,
  webpQuality = 88,
  jpegQuality = 92,
  concurrency = 4,
  resume = false,
}) => {
  const sourceRoot = path.resolve(source);
  const outputRoot = path.resolve(output);
  const sourceStats = await stat(sourceRoot);
  if (!sourceStats.isDirectory()) throw new Error(`Source is not a directory: ${sourceRoot}`);
  if (isInside(sourceRoot, outputRoot) || isInside(outputRoot, sourceRoot)) {
    throw new Error('Source and output directories must not be inside each other.');
  }
  for (const [label, value] of [
    ['WebP', webpQuality],
    ['JPEG', jpegQuality],
  ]) {
    if (!Number.isInteger(value) || value < 1 || value > 100)
      throw new Error(`${label} quality must be between 1 and 100.`);
  }
  if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 16) {
    throw new Error('Concurrency must be an integer between 1 and 16.');
  }
  if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 16) {
    throw new Error('Concurrency must be an integer between 1 and 16.');
  }

  const outputStats = await stat(outputRoot).catch(() => null);
  if (outputStats && !outputStats.isDirectory()) throw new Error(`Output exists and is not a directory: ${outputRoot}`);
  const { groups, skippedDirectories } = await collectImages(sourceRoot);
  const existingNumbers = new Map();
  if (outputStats) {
    const categories = new Set(groups.keys());
    const entries = await readdir(outputRoot, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory() || !categories.has(entry.name)) {
        throw new Error(
          `Unexpected existing output entry; refusing to overwrite: ${path.join(outputRoot, entry.name)}`,
        );
      }
      const extension = entry.name.toLowerCase() === 'fj' ? '.jpg' : '.webp';
      const files = await readdir(path.join(outputRoot, entry.name), { withFileTypes: true });
      const numbers = [];
      for (const file of files) {
        const match = file.isFile() && file.name.match(/^(\d+)\.(jpg|jpeg|webp)$/i);
        if (!match || `.${match[2].toLowerCase()}` !== extension || file.name !== `${Number(match[1])}${extension}`) {
          throw new Error(
            `Unexpected existing output file; refusing to overwrite: ${path.join(outputRoot, entry.name, file.name)}`,
          );
        }
        numbers.push(Number(match[1]));
        try {
          const metadata = await sharp(path.join(outputRoot, entry.name, file.name), { failOn: 'error' }).metadata();
          const expectedFormat = extension === '.jpg' ? 'jpeg' : 'webp';
          if (metadata.format !== expectedFormat) throw new Error(`Expected ${expectedFormat}, got ${metadata.format}`);
        } catch {
          throw new Error(
            `Existing output is not a valid ${extension} image: ${path.join(outputRoot, entry.name, file.name)}`,
          );
        }
      }
      if (numbers.length && !resume) {
        throw new Error(`Output already contains converted files; use --resume to continue safely: ${outputRoot}`);
      }
      existingNumbers.set(entry.name, new Set(numbers));
    }
  }

  const converted = [];
  const failed = [];
  const outputFiles = [];
  let activeConversions = 0;
  let peakConcurrency = 0;
  for (const [category, items] of [...groups.entries()].sort(([a], [b]) => naturalCompare(a, b))) {
    const keepJpeg = category.toLowerCase() === 'fj';
    const extension = keepJpeg ? '.jpg' : '.webp';
    const outputDirectory = path.join(outputRoot, category);
    const inspected = await mapConcurrent(items, concurrency, async (item) => {
      try {
        // stats forces full pixel decoding; metadata alone accepts some truncated PNGs.
        await sharp(item.absolute, { failOn: 'error' }).stats();
        return item;
      } catch (error) {
        failed.push({ source: item.absolute, reason: error instanceof Error ? error.message : String(error) });
        return null;
      }
    });
    const readable = inspected.filter((item) => item !== null);
    const existing = existingNumbers.get(category) ?? new Set();
    const highestExisting = existing.size ? Math.max(...existing) : 0;
    if (highestExisting > readable.length) {
      throw new Error(`Existing ${category} output exceeds the current valid source image count.`);
    }
    const destinations = readable.flatMap((item, index) => {
      const sequence = index + 1;
      if (existing.has(sequence)) return [];
      return [{ item, sequence, destination: path.join(outputDirectory, `${sequence}${extension}`) }];
    });
    outputFiles.push(...destinations.map(({ item, destination }) => ({ source: item.absolute, destination })));
    if (dryRun) continue;
    await mkdir(outputDirectory, { recursive: true });
    await mapConcurrent(destinations, concurrency, async ({ item, sequence, destination }) => {
      const temporary = path.join(outputDirectory, `.randompic-${process.pid}-${sequence}.tmp${extension}`);
      activeConversions += 1;
      peakConcurrency = Math.max(peakConcurrency, activeConversions);
      try {
        const image = sharp(item.absolute, { failOn: 'error' }).rotate();
        if (keepJpeg) {
          await image
            .flatten({ background: '#ffffff' })
            .jpeg({ quality: jpegQuality, mozjpeg: true })
            .toFile(temporary);
        } else {
          await image.webp({ quality: webpQuality, effort: 5 }).toFile(temporary);
        }
        await rename(temporary, destination);
        converted.push(destination);
      } catch (error) {
        await rm(temporary, { force: true }).catch(() => {});
        failed.push({ source: item.absolute, reason: error instanceof Error ? error.message : String(error) });
      } finally {
        activeConversions -= 1;
      }
    });
  }
  return {
    sourceRoot,
    outputRoot,
    skippedDirectories,
    outputFiles,
    converted,
    failed,
    dryRun,
    resumed: resume,
    peakConcurrency,
  };
};

const parseArgs = (argv) => {
  const options = {
    source: DEFAULT_SOURCE,
    output: `${DEFAULT_SOURCE}-converted`,
    dryRun: false,
    resume: false,
    concurrency: 4,
    webpQuality: 88,
    jpegQuality: 92,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === '--dry-run') options.dryRun = true;
    else if (argument === '--resume') options.resume = true;
    else if (argument === '--source') options.source = path.resolve(argv[++index] ?? '');
    else if (argument === '--output') options.output = path.resolve(argv[++index] ?? '');
    else if (argument === '--concurrency') options.concurrency = Number(argv[++index]);
    else if (argument === '--webp-quality') options.webpQuality = Number(argv[++index]);
    else if (argument === '--jpeg-quality') options.jpegQuality = Number(argv[++index]);
    else if (argument === '--help' || argument === '-h') {
      console.log(
        'Usage: node scripts/convert-randompic-images.mjs [--source DIR] [--output DIR] [--dry-run] [--resume] [--webp-quality 1-100] [--jpeg-quality 1-100] [--concurrency 1-16]',
      );
      console.log('Defaults: source=%s; output=%s; original files are never changed.', options.source, options.output);
      process.exit(0);
    } else throw new Error(`Unknown argument: ${argument}`);
  }
  return options;
};

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  try {
    const result = await convertImageTree(parseArgs(process.argv.slice(2)));
    console.log(
      `${result.dryRun ? '计划' : '完成'}：${result.outputFiles.length} 张图片；跳过目录：${result.skippedDirectories.join(', ') || '无'}`,
    );
    console.log(`输出目录：${result.outputRoot}`);
    if (result.failed.length) {
      console.warn(`有 ${result.failed.length} 个无法解码的文件已跳过：`);
      for (const item of result.failed) console.warn(`- ${item.source}: ${item.reason}`);
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
