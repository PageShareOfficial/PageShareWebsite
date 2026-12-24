/**
 * Tailwind only emits CSS for class names that appear as literal substrings in source.
 * Patterns like `` `md:${MAX_WIDTH_CLASS}` `` produce `md:max-w-[600px]` at runtime but
 * are invisible to the scanner — use a full literal, e.g. `md:max-w-[600px]`.
 */

const VARIANT_PREFIX =
  '(?:sm|md|lg|xl|2xl|max-sm|max-md|max-lg|max-xl|max-2xl|hover|focus|focus-visible|active|disabled|dark|group-hover|peer-hover)';

/** `md:${foo}` inside template literals — primary footgun. */
export const DYNAMIC_VARIANT_TEMPLATE_PATTERN = new RegExp(
  `${VARIANT_PREFIX}:\\$\\{`,
  'g'
);

/** `'md:' + foo` — same class of bug. */
export const DYNAMIC_VARIANT_CONCAT_PATTERN = new RegExp(
  `['"]${VARIANT_PREFIX}:['"]\\s*\\+`,
  'g'
);

export type DynamicTailwindVariantHit = {
  line: number;
  column: number;
  snippet: string;
};

const IGNORE_LINE_MARKER = 'tailwind-scan:ignore';

function hitsOnLine(line: string, pattern: RegExp, lineNumber: number): DynamicTailwindVariantHit[] {
  const hits: DynamicTailwindVariantHit[] = [];
  const re = new RegExp(pattern.source, pattern.flags);
  let match: RegExpExecArray | null;
  while ((match = re.exec(line)) !== null) {
    hits.push({
      line: lineNumber,
      column: match.index + 1,
      snippet: line.trim().slice(0, 140),
    });
  }
  return hits;
}

export function findDynamicTailwindVariantHits(source: string): DynamicTailwindVariantHit[] {
  const lines = source.split('\n');
  const hits: DynamicTailwindVariantHit[] = [];

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const previousLine = index > 0 ? lines[index - 1] : '';
    if (line.includes(IGNORE_LINE_MARKER) || previousLine.includes(IGNORE_LINE_MARKER)) {
      continue;
    }
    hits.push(
      ...hitsOnLine(line, DYNAMIC_VARIANT_TEMPLATE_PATTERN, index + 1),
      ...hitsOnLine(line, DYNAMIC_VARIANT_CONCAT_PATTERN, index + 1)
    );
  }

  return hits;
}
