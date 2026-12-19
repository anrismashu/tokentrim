import { z } from 'zod';
import { MODEL_IDS } from './catalog';
import { QUALITY, TASKS, type TaskType } from './types';
import type { WorkloadLine } from './schema';

export const DEFAULTS: Record<TaskType, { in: number; out: number; prefix: number; batch: number }> = {
  chat: { in: 1800, out: 300, prefix: 0.6, batch: 0 },
  classification: { in: 600, out: 30, prefix: 0.5, batch: 0.8 },
  summarisation: { in: 3000, out: 400, prefix: 0.1, batch: 0.5 },
  code: { in: 4000, out: 800, prefix: 0.5, batch: 0.1 },
  rag: { in: 3500, out: 350, prefix: 0.3, batch: 0.05 },
  agentic: { in: 6000, out: 700, prefix: 0.6, batch: 0.05 },
};

const num = z.number().nullish();
const RawLine = z.object({
  label: z.string().max(80).nullish(),
  modelId: z.string().nullish(),
  requestsPerMonth: num,
  inputTokens: num,
  outputTokens: num,
  task: z.enum(TASKS).nullish(),
  quality: z.enum(QUALITY).nullish(),
  prefixShare: num,
  batchShare: num,
  stated: z
    .array(z.string())
    .max(12)
    .nullish()
    .transform((v) => v ?? []),
});

export const RawIntakeSchema = z.object({ lines: z.array(RawLine).min(1).max(6) });

export type IntakeResult =
  | { ok: true; lines: WorkloadLine[]; inferred: Record<string, string[]> }
  | { ok: false; reason: 'invalid_json' | 'schema_mismatch' };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const share = (v: number) => (v > 100 ? 1 : v > 1 ? v / 100 : clamp(v, 0, 1)); // 60 -> 0.6

export function parseIntakeResponse(raw: string): IntakeResult {
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '');
  let json: unknown;
  try {
    json = JSON.parse(cleaned);
  } catch {
    return { ok: false, reason: 'invalid_json' };
  }
  const parsed = RawIntakeSchema.safeParse(json);
  if (!parsed.success) return { ok: false, reason: 'schema_mismatch' };

  const lines: WorkloadLine[] = [];
  const inferred: Record<string, string[]> = {};
  parsed.data.lines.forEach((r, i) => {
    const stated = new Set(r.stated);
    const guess: string[] = [];
    const use = <T>(field: string, v: T | null | undefined, fallback: T): T => {
      if (v === null || v === undefined) {
        guess.push(field);
        return fallback;
      }
      if (!stated.has(field)) guess.push(field);
      return v;
    };

    const task = use('task', r.task, 'chat' as TaskType);
    const d = DEFAULTS[task];
    const known = r.modelId && MODEL_IDS.has(r.modelId) ? r.modelId : null;
    const id = `l${i + 1}${Math.random().toString(36).slice(2, 7)}`;

    lines.push({
      id,
      label: (r.label ?? '').slice(0, 60),
      modelId: use('modelId', known, ''),
      requestsPerMonth: Math.round(clamp(use('requestsPerMonth', r.requestsPerMonth, 10_000), 1, 5_000_000_000)),
      inputTokens: Math.round(clamp(use('inputTokens', r.inputTokens, d.in), 1, 1_000_000)),
      outputTokens: Math.round(clamp(use('outputTokens', r.outputTokens, d.out), 0, 200_000)),
      task,
      quality: use('quality', r.quality, 'good_enough' as const),
      prefixShare: share(use('prefixShare', r.prefixShare, d.prefix)),
      batchShare: share(use('batchShare', r.batchShare, d.batch)),
      alreadyCaching: false,
      alreadyBatching: false,
    });
    inferred[id] = guess;
  });

  return { ok: true, lines, inferred };
}