import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decorationAssets } from './decoration.config';

const manifest = JSON.parse(readFileSync(resolve(__dirname, '../../public/images/decorations/manifest.json'), 'utf8')) as Record<
  string,
  { src: string; fallback: string; width: number; height: number; transparent: boolean }
>;

describe('decoration config ↔ manifest.json', () => {
  it('manifest 의 모든 에셋이 설정에 있고 경로·크기가 일치한다', () => {
    for (const [name, m] of Object.entries(manifest)) {
      const c = decorationAssets[name as keyof typeof decorationAssets];
      expect(c, name).toBeDefined();
      expect('/' + c.src).toBe(m.src);
      expect('/' + c.fallback).toBe(m.fallback);
      expect([c.width, c.height]).toEqual([m.width, m.height]);
      expect(c.transparent).toBe(m.transparent);
    }
    expect(Object.keys(decorationAssets).sort()).toEqual(Object.keys(manifest).sort());
  });
});
