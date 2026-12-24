import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { findDynamicTailwindVariantHits } from '@/utils/tailwind/detectDynamicTailwindVariants';

const FRONTEND_ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');

const SKIP_DIR_NAMES = new Set(['node_modules', '.next', 'coverage']);

function listSourceFiles(directory: string, files: string[] = []): string[] {
  for (const name of readdirSync(directory)) {
    if (SKIP_DIR_NAMES.has(name)) {
      continue;
    }
    const absolutePath = join(directory, name);
    if (statSync(absolutePath).isDirectory()) {
      listSourceFiles(absolutePath, files);
      continue;
    }
    if (/\.(ts|tsx)$/.test(name) && !/\.test\.(ts|tsx)$/.test(name)) {
      files.push(absolutePath);
    }
  }
  return files;
}

describe('findDynamicTailwindVariantHits', () => {
  it('flags breakpoint prefixes assembled with template literals', () => {
    const hits = findDynamicTailwindVariantHits(
      "return [`md:${APP_SHELL_MAIN_MAX_WIDTH_CLASS}`, 'lg:max-w-none'].join(' ');"
    );
    expect(hits).toHaveLength(1);
    expect(hits[0].snippet).toContain('md:${');
  });

  it('allows full literal variant classes', () => {
    expect(
      findDynamicTailwindVariantHits("const c = 'md:max-w-[600px] lg:max-w-none';")
    ).toEqual([]);
  });

  it('allows unrelated template colons (e.g. time formatting)', () => {
    expect(
      findDynamicTailwindVariantHits('const t = `${mins}:${String(secs).padStart(2, "0")}`;')
    ).toEqual([]);
  });

  it('flags string concatenation variant prefixes', () => {
    const hits = findDynamicTailwindVariantHits("return 'md:' + widthClass;");
    expect(hits).toHaveLength(1);
  });

  it('respects tailwind-scan:ignore on a line', () => {
    const hits = findDynamicTailwindVariantHits(
      '// tailwind-scan:ignore\nreturn `md:${widthClass}`;'
    );
    expect(hits).toHaveLength(0);
  });
});

describe('frontend source (Tailwind literal guard)', () => {
  it('does not assemble Tailwind variant prefixes at runtime', () => {
    const violations: string[] = [];

    for (const filePath of listSourceFiles(FRONTEND_ROOT)) {
      if (filePath.includes('detectDynamicTailwindVariants')) {
        continue;
      }
      const relativePath = relative(FRONTEND_ROOT, filePath);
      const hits = findDynamicTailwindVariantHits(readFileSync(filePath, 'utf8'));
      for (const hit of hits) {
        violations.push(`${relativePath}:${hit.line}:${hit.column} ${hit.snippet}`);
      }
    }

    expect(
      violations,
      violations.length
        ? `Use full literal classes for Tailwind (see utils/tailwind/detectDynamicTailwindVariants.ts):\n${violations.join('\n')}`
        : undefined
    ).toEqual([]);
  });
});
