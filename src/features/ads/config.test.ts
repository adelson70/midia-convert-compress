import { describe, expect, it } from 'vitest';
import { adsTxtLine, resolveAds } from './config';

describe('resolveAds', () => {
  it('disables when client is empty', () => {
    expect(resolveAds()).toEqual({ enabled: false, client: '' });
    expect(resolveAds('  ')).toEqual({ enabled: false, client: '' });
  });

  it('normalizes publisher id', () => {
    expect(resolveAds('1234567890').client).toBe('ca-pub-1234567890');
  });
});

describe('adsTxtLine', () => {
  it('strips ca- prefix for ads.txt', () => {
    expect(adsTxtLine('ca-pub-123')).toContain('pub-123');
  });
});
