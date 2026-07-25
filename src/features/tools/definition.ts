import type { ToolCategory } from '@/i18n/config';

export interface ToolSeo {
  readonly title: string;
  readonly description: string;
  readonly keyword: string;
}

export interface ToolDefinition {
  readonly id: string;
  readonly label: string;
  readonly icon: string;
  readonly category: ToolCategory;
  readonly seo: ToolSeo;
  readonly related: readonly string[];
  readonly usesWorker?: boolean;
  readonly heavyClient?: boolean;
}

export function defineTool(definition: ToolDefinition): ToolDefinition {
  return definition;
}
