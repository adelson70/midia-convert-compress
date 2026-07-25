import { expandConvertTools } from '@/features/media/conversion-matrix';
import { resolveToolId } from '@/features/media/conversion-matrix';
import { utilityTools } from './utility-tools';
import type { ToolCategory } from '@/i18n/config';
import type { ToolDefinition } from './definition';

const convertTools = expandConvertTools();

export const tools: readonly ToolDefinition[] = [...utilityTools, ...convertTools];

export function getTool(id: string): ToolDefinition | undefined {
  const canonical = resolveToolId(id);
  return tools.find((t) => t.id === canonical);
}

export function getRelatedTools(id: string): ToolDefinition[] {
  const tool = getTool(id);
  if (!tool) return [];
  return tool.related
    .map((relatedId) => getTool(relatedId))
    .filter((t): t is ToolDefinition => Boolean(t));
}

export function getToolsByCategory(category: ToolCategory): ToolDefinition[] {
  return tools.filter((t) => t.category === category);
}

export function isUtilityTool(id: string): boolean {
  return utilityTools.some((t) => t.id === id);
}

export type { ToolDefinition };
