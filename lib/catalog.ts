import type { ModelSpec, ProviderId, TaskType, Tier } from './types';

const CHECKED = '2026-12-19';
const PRICING_URL: Record<ProviderId, string> = {
  openai: 'https://developers.openai.com/api/docs/pricing',
  anthropic: 'https://platform.claude.com/docs/en/about-claude/pricing',
  google: 'https://ai.google.dev/gemini-api/docs/pricing',
  mistral: 'https://docs.mistral.ai/inference/pricing',
  deepseek: 'https://api-docs.deepseek.com/quick_start/pricing/',
  groq: 'https://groq.com/pricing',
};

export const PROVIDER_NAMES: Record<ProviderId, string> = {
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  google: 'Google',
  mistral: 'Mistral',
  deepseek: 'DeepSeek',
  groq: 'Groq (open-weight)',
};

// tier order: chat, classification, summarisation, code, rag, agentic
const t = (a: Tier, b: Tier, c: Tier, d: Tier, e: Tier, f: Tier): Record<TaskType, Tier> => ({
  chat: a,
  classification: b,
  summarisation: c,
  code: d,
  rag: e,
  agentic: f,
});

type Opts = Partial<
  Pick<
    ModelSpec,
    'cacheReadPerM' | 'cacheWritePerM' | 'cacheMinTokens' | 'batchDiscount' | 'maxInputTokens' | 'note'
  >
>;

function m(
  provider: ProviderId,
  slug: string,
  name: string,
  band: ModelSpec['band'],
  inPerM: number,
  outPerM: number,
  tier: Record<TaskType, Tier>,
  o: Opts = {},
): ModelSpec {
  return {
    id: `${provider}:${slug}`,
    provider,
    name,
    band,
    inPerM,
    outPerM,
    tier,
    cacheMinTokens: 1024,
    batchDiscount: 0.5,
    ...o,
    pricingUrl: PRICING_URL[provider],
    checked: CHECKED,
  };
}

export const MODELS: ModelSpec[] = [
  // OpenAI (standard rates <=272K context; Batch API = 50% off)
  m('openai', 'gpt-6.3-astra', 'GPT-6.3 Astra', 'flagship', 8, 40, t(1, 1, 1, 1, 1, 1), {
    cacheReadPerM: 0.4,
    cacheWritePerM: 10,
    maxInputTokens: 272_000,
  }),
  m('openai', 'gpt-6.2-sol', 'GPT-6.2 Sol', 'mid', 2, 10, t(2, 2, 2, 2, 2, 2), {
    cacheReadPerM: 0.1,
    cacheWritePerM: 2.5,
    maxInputTokens: 272_000,
  }),
  m('openai', 'gpt-6-luna', 'GPT-6 Luna', 'small', 0.1, 0.5, t(3, 2, 3, 4, 3, 4), {
    cacheReadPerM: 0.01,
    cacheWritePerM: 0.125,
    maxInputTokens: 272_000,
  }),
  m('openai', 'gpt-5.4', 'GPT-5.4 (legacy)', 'legacy', 2.5, 15, t(2, 2, 2, 2, 2, 2), {
    cacheReadPerM: 0.25,
  }),
  m('openai', 'gpt-4.1', 'GPT-4.1 (legacy)', 'legacy', 2, 8, t(3, 3, 3, 3, 3, 4), {
    cacheReadPerM: 0.5,
  }),
  m('openai', 'gpt-4o', 'GPT-4o (legacy)', 'legacy', 2.5, 10, t(3, 3, 3, 3, 3, 4), {
    cacheReadPerM: 1.25,
  }),
  m('openai', 'gpt-4o-mini', 'GPT-4o mini (legacy)', 'legacy', 0.15, 0.6, t(4, 3, 4, 4, 4, 4), {
    cacheReadPerM: 0.075,
  }),

  // Anthropic (5-minute cache write rate; Message Batches API = 50% off)
  m('anthropic', 'claude-fable-5-2', 'Claude Fable 5.2', 'flagship', 8, 40, t(1, 1, 1, 1, 1, 1), {
    cacheReadPerM: 0.2,
    cacheWritePerM: 10,
    cacheMinTokens: 512,
  }),
  m('anthropic', 'claude-opus-5-5', 'Claude Opus 5.5', 'flagship', 4, 20, t(1, 1, 1, 1, 1, 1), {
    cacheReadPerM: 0.2,
    cacheWritePerM: 5,
    cacheMinTokens: 512,
  }),
  m('anthropic', 'claude-sonnet-5-5', 'Claude Sonnet 5.5', 'mid', 2, 10, t(2, 2, 2, 2, 2, 2), {
    cacheReadPerM: 0.1,
    cacheWritePerM: 2.5,
    cacheMinTokens: 512,
  }),
  m('anthropic', 'claude-haiku-5-5', 'Claude Haiku 5.5', 'small', 0.1, 0.5, t(3, 2, 2, 3, 3, 3), {
    cacheReadPerM: 0.01,
    cacheWritePerM: 0.125,
    cacheMinTokens: 512,
    maxInputTokens: 100_000,
    note: 'Prompts >100K tokens cost $0.50/$2.50',
  }),
  m('anthropic', 'claude-haiku-4-5', 'Claude Haiku 4.5 (legacy)', 'legacy', 1, 5, t(3, 2, 3, 3, 3, 4), {
    cacheReadPerM: 0.1,
    cacheWritePerM: 1.25,
  }),

  // Google (Gemini 4 family + 3.5 Flash-Lite; Batch = 50% off)
  m('google', 'gemini-4-carbon', 'Gemini 4 Carbon', 'flagship', 4, 20, t(1, 1, 1, 1, 1, 1), {
    cacheReadPerM: 0.2,
    cacheWritePerM: 5,
    note: 'Cache-write 1.25x surcharge modeled ahead of 2027-01-12',
  }),
  m('google', 'gemini-4-neon', 'Gemini 4 Neon', 'flagship', 3, 15, t(1, 1, 1, 1, 1, 1), {
    cacheReadPerM: 0.15,
    cacheWritePerM: 3.75,
  }),
  m('google', 'gemini-4-hydrogen', 'Gemini 4 Hydrogen', 'mid', 1.5, 7.5, t(2, 2, 2, 3, 2, 3), {
    cacheReadPerM: 0.075,
    cacheWritePerM: 1.875,
  }),
  m('google', 'gemini-3.5-flash-lite', 'Gemini 3.5 Flash-Lite', 'small', 0.3, 2.5, t(3, 2, 3, 4, 3, 4), {
    cacheReadPerM: 0.03,
    note: 'Explicit-cache storage fee ignored',
  }),
  m('google', 'gemini-3-flash-preview', 'Gemini 3 Flash (legacy)', 'legacy', 0.5, 3, t(3, 3, 3, 3, 3, 4), {
    cacheReadPerM: 0.05,
  }),

  // Mistral (official inference/pricing table)
  m('mistral', 'mistral-large-4', 'Mistral Large 4', 'flagship', 0.7, 2.1, t(2, 2, 2, 2, 2, 3), {
    cacheReadPerM: 0.07,
  }),
  m('mistral', 'mistral-5-flash', 'Mistral 5 Flash', 'mid', 0.21, 0.6, t(3, 2, 2, 3, 3, 3), {
    cacheReadPerM: 0.025,
  }),
  m('mistral', 'mistral-small-4', 'Mistral Small 4', 'small', 0.15, 0.6, t(3, 2, 3, 3, 3, 4)),
  m('mistral', 'mistral-5-nano', 'Mistral 5 Nano', 'small', 0.105, 0.3, t(4, 3, 4, 4, 4, 4), {
    cacheReadPerM: 0.0125,
  }),
  m('mistral', 'ministral-3-3b', 'Ministral 3 3B', 'small', 0.1, 0.1, t(4, 3, 4, 4, 4, 4)),

  // DeepSeek (2 models only; peak rates used as list price; off-peak = 50% off)
  m('deepseek', 'deepseek-v4-pro', 'DeepSeek V4 Pro', 'flagship', 1.32, 3.96, t(2, 2, 2, 2, 2, 2), {
    cacheReadPerM: 0.044,
    note: 'Peak list price; off-peak scheduling is 50% off',
  }),
  m('deepseek', 'deepseek-flash', 'DeepSeek V4.1 Flash', 'small', 0.3, 1.2, t(3, 2, 2, 3, 3, 3), {
    cacheReadPerM: 0.006,
    note: 'Peak list price (DeepSeek-V4.1-Flash-1214); off-peak is 50% off',
  }),

  // Groq-hosted open-weight (Batch API = 50% off; Prompt Caching = 50% off cached input)
  m('groq', 'llama-3.3-70b-versatile', 'Llama 3.3 70B (Groq)', 'flagship', 0.59, 0.79, t(3, 2, 2, 3, 3, 4), {
    cacheReadPerM: 0.295,
  }),
  m('groq', 'gpt-oss-120b', 'gpt-oss-120B (Groq)', 'mid', 0.15, 0.6, t(3, 2, 3, 3, 3, 3), {
    cacheReadPerM: 0.075,
  }),
  m('groq', 'gpt-oss-20b', 'gpt-oss-20B (Groq)', 'small', 0.075, 0.3, t(4, 3, 4, 4, 4, 4), {
    cacheReadPerM: 0.0375,
  }),
  m('groq', 'llama-3.1-8b-instant', 'Llama 3.1 8B Instant (Groq)', 'small', 0.05, 0.08, t(4, 3, 4, 4, 4, 4), {
    cacheReadPerM: 0.025,
  }),
];

export const MODEL_IDS = new Set(MODELS.map((x) => x.id));
const BY_ID = new Map(MODELS.map((x) => [x.id, x] as const));

export function getModel(id: string): ModelSpec {
  const found = BY_ID.get(id);
  if (!found) throw new Error(`Unknown model: ${id}`);
  return found;
}