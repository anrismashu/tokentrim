export const PROVIDERS = ['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'groq'] as const;
export type ProviderId = (typeof PROVIDERS)[number];
export const TASKS = ['chat', 'classification', 'summarisation', 'code', 'rag', 'agentic'] as const;
export type TaskType = (typeof TASKS)[number];
export const QUALITY = ['frontier', 'good_enough', 'cheapest'] as const;
export type QualityReq = (typeof QUALITY)[number];
/** 1 = frontier, 2 = strong, 3 = capable, 4 = light */
export type Tier = 1 | 2 | 3 | 4;

export interface ModelSpec {
  id: string;
  provider: ProviderId;
  name: string;
  band: 'flagship' | 'mid' | 'small' | 'legacy';
  inPerM: number;
  outPerM: number;
  cacheReadPerM?: number;
  cacheWritePerM?: number; // omitted = writes cost the normal input price
  cacheMinTokens: number;
  batchDiscount: number; // fraction off, 0 = no batch
  maxInputTokens?: number; // above this the list price below no longer applies
  tier: Record<TaskType, Tier>;
  pricingUrl: string;
  checked: string;
  note?: string;
}