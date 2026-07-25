export const DEFAULT_OG_IMAGE = '/og/default.svg';

/** Card image for a page path — static default until per-page assets exist. */
export async function ogImageFor(_pathname: string): Promise<string> {
  return DEFAULT_OG_IMAGE;
}
