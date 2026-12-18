import type { QualityReq, TaskType, Tier } from './types';

export const TASK_LABEL: Record<TaskType, string> = {
  chat: 'Chat',
  classification: 'Classification / extraction',
  summarisation: 'Summarisation',
  code: 'Code generation',
  rag: 'RAG / Q&A',
  agentic: 'Agentic / multi-step',
};

export const QUALITY_LABEL: Record<QualityReq, string> = {
  frontier: 'Must stay frontier',
  good_enough: 'Good enough is fine',
  cheapest: 'Cheapest that works',
};

export const TIER_LABEL: Record<Tier, string> = {
  1: 'Frontier',
  2: 'Strong',
  3: 'Capable',
  4: 'Light',
};