import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const HAND = /cursor-pointer|cursor\s*[:=]\s*['"]?pointer/;
const SOURCE = /\.(tsx?|scss|css)$/;

const sources = readdirSync('src', { recursive: true, encoding: 'utf8' })
  .map((path) => join('src', path).replace(/\\/g, '/'))
  .filter((path) => SOURCE.test(path) && !path.endsWith('.test.ts') && !path.startsWith('src/components/ui/'));

describe('curseur', () => {
  it('ne montre jamais la main', () => {
    expect(sources.length).toBeGreaterThan(100);
    expect(sources.filter((path) => HAND.test(readFileSync(path, 'utf8')))).toEqual([]);
  });
});
