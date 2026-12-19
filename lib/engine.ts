import { MODELS, getModel } from './catalog';
import { QUALITY_LABEL, TASK_LABEL, TIER_LABEL } from './labels';
import type { ModelSpec, QualityReq, TaskType, Tier } from './types';
import type { WorkloadLine } from './schema';

export const PRICING_VERSION = '2026-12-19';
export const COMMIT_DISCOUNT = 0.2; // Meterline flat discount, stated assumption
export const LEVER_ORDER = ['downgrade', 'routing', 'caching', 'batch', 'committed'] as const;
export type LeverId = (typeof LEVER_ORDER)[number];

/** Lowest quality tier acceptable for "cheapest that works", per task. */
export const CHEAPEST_FLOOR: Record<TaskType, Tier> = {
  classification: 4,
  summarisation: 3,
  chat: 3,
  rag: 3,
  code: 3,
  agentic: 2,
};

/** Planning assumption (NOT measured): share of requests easy enough for a small model. */
export const ROUTED_SHARE: Record<TaskType, number> = {
  classification: 0,
  chat: 0.6,
  rag: 0.5,
  summarisation: 0.5,
  code: 0.3,
  agentic: 0.2,
};

export function requiredTier(q: QualityReq, task: TaskType): Tier {
  if (q === 'frontier') return 1;
  if (q === 'good_enough') return 2;
  return CHEAPEST_FLOOR[task];
}

/** Assumed cache hit rate by volume: sparse traffic lets the ~5 min cache TTL expire. */
export function cacheHitRate(requests: number): number {
  if (requests < 4_000) return 0;
  if (requests < 40_000) return 0.5;
  return 0.85;
}

interface Levers {
  cache: boolean;
  batch: boolean;
}
interface Alloc {
  model: ModelSpec;
  requests: number;
}

function inputCostPerReq(m: ModelSpec, l: WorkloadLine, requests: number, cache: boolean): number {
  const I = l.inputTokens;
  const plain = I * m.inPerM;
  if (!cache || m.cacheReadPerM === undefined) return plain;
  const P = l.prefixShare * I;
  if (P < m.cacheMinTokens) return plain;
  const h = cacheHitRate(requests);
  const write = m.cacheWritePerM ?? m.inPerM;
  const cached = (I - P) * m.inPerM + P * (h * m.cacheReadPerM + (1 - h) * write);
  return Math.min(plain, cached); // a lever never raises cost
}

export function allocCost(a: Alloc, l: WorkloadLine, lv: Levers): number {
  if (a.requests <= 0) return 0;
  let perReq = (inputCostPerReq(a.model, l, a.requests, lv.cache) + l.outputTokens * a.model.outPerM) / 1e6;
  if (lv.batch) perReq *= 1 - l.batchShare * a.model.batchDiscount;
  return perReq * a.requests;
}

const total = (allocs: Alloc[], l: WorkloadLine, lv: Levers) =>
  allocs.reduce((s, a) => s + allocCost(a, l, lv), 0);

const usable = (m: ModelSpec, l: WorkloadLine) =>
  m.maxInputTokens === undefined || l.inputTokens <= m.maxInputTokens;

function eligible(l: WorkloadLine, cur: ModelSpec): ModelSpec[] {
  const need = requiredTier(l.quality, l.task);
  return MODELS.filter((m) => (m.band !== 'legacy' || m.id === cur.id) && m.tier[l.task] <= need && usable(m, l));
}

function tradeoff(m: ModelSpec, l: WorkloadLine, need: Tier): string {
  const t = m.tier[l.task];
  const p: string[] = [
    t < need
      ? 'Exceeds your bar, so you pay for headroom.'
      : 'Sits right at your bar; shadow-test before switching.',
  ];
  if (l.batchShare > 0 && m.batchDiscount === 0) p.push('No batch discount.');
  if (m.provider === 'deepseek') p.push('"Batch" means scheduling off-peak; check data-residency needs.');
  if (m.cacheReadPerM === undefined && l.prefixShare > 0.2) p.push('No published cache pricing.');
  if (m.cacheWritePerM !== undefined && m.cacheWritePerM > m.inPerM) p.push('Cache writes cost extra.');
  if (m.band === 'legacy') p.push('Legacy model.');
  return p.join(' ');
}

export interface Option {
  modelId: string;
  name: string;
  tier: Tier;
  tierLabel: string;
  monthlyCost: number;
  savingsVsCurrent: number;
  tradeoff: string;
  isCurrent: boolean;
}

export interface LineResult {
  lineId: string;
  currentModelId: string;
  currentCost: number;
  recommendedModelId: string;
  routedModelId: string | null;
  routedShare: number;
  stages: Record<LeverId, number>;
  selfServeCost: number;
  optimisedCost: number;
  savings: number;
  reason: string;
  options: Option[];
}

export function optimiseLine(l: WorkloadLine): LineResult {
  const cur = getModel(l.modelId);
  const R = l.requestsPerMonth;
  const need = requiredTier(l.quality, l.task);
  const L0: Levers = { cache: l.alreadyCaching, batch: l.alreadyBatching };
  const FULL: Levers = { cache: true, batch: true };
  const one = (m: ModelSpec): Alloc[] => [{ model: m, requests: R }];
  const full = (m: ModelSpec) => total(one(m), l, FULL);

  const C0 = total(one(cur), l, L0);
  const ranked = eligible(l, cur).sort((a, b) => full(a) - full(b));

  // 1. Downgrade: pick the highest-ranked eligible model that is cheaper in both full and current billing modes.
  let base = cur;
  if (ranked[0] && ranked[0].id !== cur.id) {
    const cand = ranked.find((m) => full(m) < full(cur) && total(one(m), l, L0) < C0);
    if (cand) base = cand;
  }
  const C1 = total(one(base), l, L0);

  // 2. Routing: easy share goes to the cheapest model at a looser tier floor.
  let allocs = one(base);
  let routed: ModelSpec | null = null;
  let share = 0;
  const rShare = l.quality === 'cheapest' ? 0 : ROUTED_SHARE[l.task] * (l.quality === 'frontier' ? 0.5 : 1);
  if (rShare > 0) {
    const floor: Tier = l.quality === 'frontier' ? 2 : 3;
    const cand = MODELS.filter((m) => m.band !== 'legacy' && m.tier[l.task] <= floor && usable(m, l))
      .sort((a, b) => full(a) - full(b))[0];
    if (cand && cand.id !== base.id && full(cand) < full(base)) {
      const split: Alloc[] = [
        { model: base, requests: R * (1 - rShare) },
        { model: cand, requests: R * rShare },
      ];
      if (total(split, l, L0) < C1) {
        allocs = split;
        routed = cand;
        share = rShare;
      }
    }
  }

  const C2 = total(allocs, l, L0);
  const C3 = total(allocs, l, { cache: true, batch: L0.batch }); // 3. Caching on the FINAL models
  const C4 = total(allocs, l, FULL); // 4. Batch
  const C5 = C4 * (1 - COMMIT_DISCOUNT); // 5. Committed capacity

  const stages: Record<LeverId, number> = {
    downgrade: C0 - C1,
    routing: C1 - C2,
    caching: C2 - C3,
    batch: C3 - C4,
    committed: C4 - C5,
  };

  const top = (['downgrade', 'routing', 'caching', 'batch'] as const).reduce((a, b) =>
    stages[b] > stages[a] ? b : a,
  );
  const reasons: Record<Exclude<LeverId, 'committed'>, string> = {
    downgrade: `${base.name} meets your "${QUALITY_LABEL[l.quality]}" bar for ${TASK_LABEL[l.task].toLowerCase()} at lower list prices than ${cur.name}.`,
    routing: `Send about ${Math.round(share * 100)}% of easy requests to ${routed?.name ?? ''} and keep the rest on ${base.name}.`,
    caching: `Cache the repeated prefix (about ${Math.round(l.prefixShare * 100)}% of input) on ${base.name}.`,
    batch: `Move the ${Math.round(l.batchShare * 100)}% of traffic that can wait onto batch pricing.`,
  };
  const reason =
    stages[top] < 1 ? `${cur.name} is already close to the cheapest setup that meets your bar.` : reasons[top];

  return {
    lineId: l.id,
    currentModelId: cur.id,
    currentCost: C0,
    recommendedModelId: base.id,
    routedModelId: routed?.id ?? null,
    routedShare: share,
    stages,
    selfServeCost: C4,
    optimisedCost: C5,
    savings: C0 - C5,
    reason,
    options: ranked.slice(0, 3).map((m) => ({
      modelId: m.id,
      name: m.name,
      tier: m.tier[l.task],
      tierLabel: TIER_LABEL[m.tier[l.task]],
      monthlyCost: full(m),
      savingsVsCurrent: C0 - full(m),
      tradeoff: tradeoff(m, l, need),
      isCurrent: m.id === cur.id,
    })),
  };
}

export type Verdict = 'high' | 'medium' | 'low';
export interface Analysis {
  pricingVersion: string;
  lines: LineResult[];
  totals: {
    current: number;
    selfServe: number;
    optimised: number;
    monthlySavings: number;
    annualSavings: number;
  };
  levers: Record<LeverId, number>;
  verdict: Verdict;
  alreadyEfficient: boolean;
  assumptions: string[];
}

export function analyze(lines: WorkloadLine[]): Analysis {
  const rs = lines.map(optimiseLine);
  const sum = (f: (r: LineResult) => number) => rs.reduce((s, r) => s + f(r), 0);
  const current = sum((r) => r.currentCost);
  const optimised = sum((r) => r.optimisedCost);
  const selfServe = sum((r) => r.selfServeCost);
  const monthlySavings = Math.max(0, current - optimised);
  const levers = Object.fromEntries(LEVER_ORDER.map((k) => [k, sum((r) => r.stages[k])])) as Record<
    LeverId,
    number
  >;

  return {
    pricingVersion: PRICING_VERSION,
    lines: rs,
    totals: { current, selfServe, optimised, monthlySavings, annualSavings: monthlySavings * 12 },
    levers,
    verdict: monthlySavings >= 1000 ? 'high' : monthlySavings < 50 ? 'low' : 'medium',
    alreadyEfficient: current > 0 && (current - selfServe) / current < 0.05,
    assumptions: [
      `Prices: official list prices checked ${PRICING_VERSION}; standard context lengths.`,
      'Levers applied in order: cheaper model, routing, caching, batch, committed capacity.',
      'Cache hit rate assumed 0% below 4k requests/month, 50% below 40k, 85% above (5-minute cache TTL).',
      'Routing splits are planning assumptions, not measurements: chat 60%, RAG 50%, summarisation 50%, code 30%, agentic 20% (halved for "must stay frontier").',
      `Committed capacity: flat ${COMMIT_DISCOUNT * 100}% off the optimised list-price spend (Meterline assumption).`,
      'Quality tiers are judgment calls backed by public benchmarks; shadow-test before switching.',
    ],
  };
}