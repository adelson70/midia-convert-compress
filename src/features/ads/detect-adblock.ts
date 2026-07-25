/**
 * Pure ad-block detection for unit testing.
 *
 * The browser script in `AdBlockGuard.astro` mirrors bait + adsbygoogle checks;
 * it waits for the deferred AdSense loader before treating a missing
 * `adsbygoogle` as a block. Keep bait logic in sync with that script.
 */

export interface AdBlockBait {
  readonly offsetHeight: number;
  readonly offsetParent: Element | null;
}

export function isAdBlockActive(bait: AdBlockBait, adsbygoogle: unknown): boolean {
  if (bait.offsetHeight === 0 || bait.offsetParent === null) return true;
  if (typeof adsbygoogle === 'undefined') return true;
  return false;
}

export function isBaitBlocked(bait: AdBlockBait | null): boolean {
  if (!bait) return true;
  return bait.offsetHeight === 0 || bait.offsetParent === null;
}
