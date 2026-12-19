import { describe, expect, it } from 'vitest';
import { MODELS, getModel } from '@/lib/catalog';
import { COMMIT_DISCOUNT, allocCost, analyze, optimiseLine, requiredTier } from '@/lib/engine';
import { QUALITY, TASKS } from '@/lib/types';
import type { WorkloadLine } from '@/lib/schema';

const base: WorkloadLine = {
  id: 'a',
  label: '',
  modelId: 'openai:gpt-4o',
  requestsPerMonth: 100_000,
  inputTokens: 1000,
  outputTokens: 200,
  task: 'chat',
  quality: 'good_enough',
  prefixShare: 0,
  batchShare: 0,
  alreadyCaching: false,
  alreadyBatching: false,
};
const line = (o: Partial<WorkloadLine> = {}): WorkloadLine => ({ ...base, ...o });

const FIXTURES = [
  line(),
  line({
    modelId: 'openai:gpt-6.3-astra',
    quality: 'frontier',
    prefixShare: 0.7,
    batchShare: 0.3,
    inputTokens: 4000,
  }),
  line({
    task: 'classification',
    quality: 'cheapest',
    requestsPerMonth: 6_000_000,
    inputTokens: 600,
    outputTokens: 20,
    batchShare: 1,
    prefixShare: 0.5,
  }),
  line({
    modelId: 'anthropic:claude-opus-5-5',
    task: 'agentic',
    requestsPerMonth: 20_000,
    inputTokens: 8000,
    outputTokens: 900,
    prefixShare: 0.8,
    batchShare: 0.2,
  }),
];

describe('cost engine', () => {
  it('computes current spend from published per-token prices', () => {
    // 100k * (1000*2.5 + 200*10) / 1e6 = 450
    expect(optimiseLine(line()).currentCost).toBeCloseTo(450, 6);
  });

  it('never recommends a model below the required quality tier', () => {
    for (const q of QUALITY) {
      for (const task of TASKS) {
        const r = optimiseLine(line({ modelId: 'openai:gpt-6.3-astra', quality: q, task }));
        const need = requiredTier(q, task);
        expect(getModel(r.recommendedModelId).tier[task]).toBeLessThanOrEqual(need);
        expect(r.options.every((o) => o.tier <= need)).toBe(true);
      }
    }
  });

  it('keeps "must stay frontier" lines on frontier-tier models, switching to a cheaper one', () => {
    const r = optimiseLine(line({ modelId: 'openai:gpt-6.3-astra', quality: 'frontier' }));
    expect(r.recommendedModelId).not.toBe('openai:gpt-6.3-astra');
    expect(getModel(r.recommendedModelId).tier.chat).toBe(1);
  });

  it('does not double count: lever savings sum exactly to total savings', () => {
    for (const l of FIXTURES) {
      const r = optimiseLine(l);
      const sum = Object.values(r.stages).reduce((s, v) => s + v, 0);
      expect(sum).toBeCloseTo(r.currentCost - r.optimisedCost, 6);
    }
    const a = analyze(FIXTURES);
    expect(Object.values(a.levers).reduce((s, v) => s + v, 0)).toBeCloseTo(
      a.totals.current - a.totals.optimised,
      6,
    );
  });

  it('prices caching on the recommended model, not the one being replaced', () => {
    const l = line({ requestsPerMonth: 40_000, inputTokens: 3000, outputTokens: 300, prefixShare: 0.7 });
    const cur = getModel(l.modelId);
    const onCurrent =
      allocCost({ model: cur, requests: l.requestsPerMonth }, l, { cache: false, batch: false }) -
      allocCost({ model: cur, requests: l.requestsPerMonth }, l, { cache: true, batch: false });
    const r = optimiseLine(l);
    expect(r.recommendedModelId).not.toBe(cur.id);
    expect(onCurrent).toBeGreaterThan(50);
    expect(r.stages.caching).toBeLessThan(onCurrent);
  });

  it('never produces a negative lever or a higher bill', () => {
    for (const l of FIXTURES) {
      const r = optimiseLine(l);
      for (const v of Object.values(r.stages)) expect(v).toBeGreaterThanOrEqual(-1e-9);
      expect(r.optimisedCost).toBeLessThanOrEqual(r.currentCost + 1e-9);
    }
  });

  it('gives no caching savings when the prefix is too short or traffic is too sparse', () => {
    expect(optimiseLine(line({ prefixShare: 0.05 })).stages.caching).toBeCloseTo(0, 9);
    expect(
      optimiseLine(line({ requestsPerMonth: 1000, inputTokens: 4000, prefixShare: 0.9 })).stages.caching,
    ).toBeCloseTo(0, 9);
  });

  it('applies exactly the batch discount to the batchable share', () => {
    const m = getModel('openai:gpt-6.2-sol');
    const l = line({ batchShare: 1 });
    const std = allocCost({ model: m, requests: 1000 }, l, { cache: false, batch: false });
    expect(allocCost({ model: m, requests: 1000 }, l, { cache: false, batch: true })).toBeCloseTo(std * 0.5, 9);
    expect(optimiseLine(line({ batchShare: 0 })).stages.batch).toBeCloseTo(0, 9);
  });

  it('applies committed capacity as a flat 20% on the optimised spend', () => {
    const r = optimiseLine(line({ prefixShare: 0.6, batchShare: 0.4 }));
    expect(r.stages.committed).toBeCloseTo(r.optimisedCost * (COMMIT_DISCOUNT / (1 - COMMIT_DISCOUNT)), 6);
  });

it('is honest when the setup is already efficient', () => {
    const a = analyze([
      line({
        modelId: 'groq:llama-3.1-8b-instant',
        task: 'classification',
        quality: 'cheapest',
        requestsPerMonth: 50_000,
        inputTokens: 400,
        outputTokens: 10,
        alreadyCaching: true,
        alreadyBatching: true,
      }),
    ]);
    expect(a.verdict).toBe('low');
    expect(a.levers.downgrade).toBeCloseTo(0, 9);
    expect(a.totals.monthlySavings).toBeLessThan(50);
  });

  it('catalog covers 6+ providers with positive, sourced prices', () => {
    expect(new Set(MODELS.map((m) => m.provider)).size).toBeGreaterThanOrEqual(6);
    for (const m of MODELS) {
      expect(m.inPerM).toBeGreaterThan(0);
      expect(m.outPerM).toBeGreaterThan(0);
      expect(m.pricingUrl.startsWith('https://')).toBe(true);
    }
  });
});