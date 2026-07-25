import { describe, expect, it } from 'vitest';
import { allConvertPairs, allowedTargets, getFormat } from './format-catalog';
import { targetsForSource } from './format-targets';
import { detectFromFilename } from './detect-media';
import { expandConvertTools, LEGACY_TOOL_ID_MAP } from './conversion-matrix';
import { convertToolId } from './types';

describe('format catalog', () => {
  it('has unique format ids', () => {
    const pairs = allConvertPairs();
    const ids = pairs.map((p) => convertToolId(p.kind, p.from, p.to));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('does not allow same-format conversion', () => {
    for (const f of ['png', 'mp3', 'mp4'] as const) {
      expect(allowedTargets(f)).not.toContain(f);
    }
  });

  it('detects png from filename', () => {
    expect(detectFromFilename('photo.PNG')?.formatId).toBe('png');
  });

  it('expands conversion matrix', () => {
    const pairs = allConvertPairs();
    expect(pairs.length).toBeGreaterThan(150);
  });
});

describe('conversion matrix', () => {
  it('generates many convert tools', () => {
    const tools = expandConvertTools();
    expect(tools.length).toBeGreaterThan(120);
  });

  it('maps legacy ids to canonical convert ids', () => {
    expect(LEGACY_TOOL_ID_MAP['png-to-jpg']).toBe(convertToolId('image', 'png', 'jpg'));
    expect(getFormat('jpg')).toBeDefined();
  });

  it('assigns an engine to every offered target', () => {
    for (const pair of allConvertPairs()) {
      const targets = targetsForSource(pair.from, pair.kind);
      const spec = targets.find((t) => t.id === pair.to);
      expect(spec, `${pair.from} → ${pair.to}`).toBeDefined();
      expect(spec?.engine).toMatch(/^(canvas|native|ffmpeg)$/);
    }
  });
});
