import { z } from 'zod';
import { QUALITY, TASKS } from './types';
import { MODEL_IDS } from './catalog';

export const LineSchema = z.object({
  id: z.string().min(1).max(40),
  label: z.string().max(60).default(''),
  modelId: z.string().refine((v) => MODEL_IDS.has(v), 'Pick the model you use today'),
  requestsPerMonth: z.number().int().min(1).max(5_000_000_000),
  inputTokens: z.number().int().min(1).max(1_000_000),
  outputTokens: z.number().int().min(0).max(200_000),
  task: z.enum(TASKS),
  quality: z.enum(QUALITY),
  prefixShare: z.number().min(0).max(1),
  batchShare: z.number().min(0).max(1),
  alreadyCaching: z.boolean().default(false),
  alreadyBatching: z.boolean().default(false),
});

export type WorkloadLine = z.infer<typeof LineSchema>;
export const WorkloadSchema = z.array(LineSchema).min(1).max(8);