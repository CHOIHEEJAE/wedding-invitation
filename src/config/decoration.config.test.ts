import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cinematicAssets, decorationAssets } from './decoration.config';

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

describe('cinematic assets ↔ asset-manifest.json', () => {
  const sceneManifest = JSON.parse(readFileSync(resolve(__dirname, '../../docs/design/cinematic/asset-manifest.json'), 'utf8')) as Record<
    string,
    { width: number; height: number }
  >;
  it('장면 이미지 경로·크기가 매니페스트와 일치하고 실제 파일이 존재한다', () => {
    for (const a of Object.values(cinematicAssets)) {
      const m = sceneManifest['/' + a.src];
      expect(m, a.src).toBeDefined();
      expect([a.width, a.height]).toEqual([m.width, m.height]);
      expect(existsSync(resolve(__dirname, '../../public', a.src)), a.src).toBe(true);
    }
  });
});
