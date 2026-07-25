export interface AdsConfig {
  readonly enabled: boolean;
  readonly client: string;
}

const DISABLED: AdsConfig = { enabled: false, client: '' };

export function resolveAds(client?: string): AdsConfig {
  const clientId = normalizeClient(client);
  if (!clientId) return DISABLED;
  return { enabled: true, client: clientId };
}

export function adsTxtLine(client: string): string {
  return `google.com, ${client.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0`;
}

function normalizeClient(client?: string): string {
  const value = client?.trim() ?? '';
  if (!value) return '';
  if (value.startsWith('ca-pub-')) return value;
  if (value.startsWith('pub-')) return `ca-${value}`;
  return `ca-pub-${value}`;
}
