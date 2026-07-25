import { describe, expect, it } from 'vitest';
import { getRelatedTools, getTool, tools } from './registry';
import { TOOL_LOCALES } from './locales';

describe('tools registry', () => {
  it('has unique ids', () => {
    const ids = tools.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('points related ids at existing tools', () => {
    const ids = new Set(tools.map((t) => t.id));
    for (const tool of tools) {
      for (const relatedId of tool.related) {
        expect(ids.has(relatedId), `${tool.id} -> ${relatedId}`).toBe(true);
      }
    }
  });

  it('has locale metadata for every tool', () => {
    for (const tool of tools) {
      expect(TOOL_LOCALES.en[tool.id]).toBeDefined();
      expect(TOOL_LOCALES['pt-BR'][tool.id]).toBeDefined();
    }
  });

  it('has unique slugs per locale', () => {
    for (const locale of ['en', 'pt-BR'] as const) {
      const slugs = Object.values(TOOL_LOCALES[locale]).map((m) => m.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
    }
  });

  it('resolves getTool and getRelatedTools', () => {
    expect(getTool('png-to-jpg')?.id).toBe('convert-image-png-to-jpg');
    expect(getRelatedTools('png-to-jpg').length).toBeGreaterThanOrEqual(1);
  });
});
