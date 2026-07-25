import { describe, expect, it } from 'vitest';
import { formatsToTry } from './optimize-image';

describe('optimize-image', () => {
  it('prefers webp for jpeg sources', () => {
    expect(formatsToTry('jpg')).toEqual(['image/webp', 'image/jpeg']);
  });

  it('only re-encodes webp as webp', () => {
    expect(formatsToTry('webp')).toEqual(['image/webp']);
  });

  it('uses webp for png without forcing jpeg', () => {
    expect(formatsToTry('png')).toEqual(['image/webp']);
  });
});
