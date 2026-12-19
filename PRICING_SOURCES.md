# Pricing Sources

All prices below are per 1M tokens in USD at standard short-context list rates.

## OpenAI
checked 2026-12-19
GPT-6.3 Astra (`gpt-6.3-astra`): input $8.00 / output $40.00 per 1M tokens https://developers.openai.com/api/docs/pricing
GPT-6.2 Sol (`gpt-6.2-sol`): input $2.00 / output $10.00 per 1M tokens https://developers.openai.com/api/docs/pricing
GPT-6 Luna (`gpt-6-luna`): input $0.10 / output $0.50 per 1M tokens https://developers.openai.com/api/docs/pricing
GPT-5.4 (`gpt-5.4`, legacy): input $2.50 / output $15.00 per 1M tokens https://developers.openai.com/api/docs/pricing
GPT-4.1 (`gpt-4.1`, legacy): input $2.00 / output $8.00 per 1M tokens https://developers.openai.com/api/docs/pricing
GPT-4o (`gpt-4o`, legacy): input $2.50 / output $10.00 per 1M tokens https://developers.openai.com/api/docs/pricing
GPT-4o mini (`gpt-4o-mini`, legacy): input $0.15 / output $0.60 per 1M tokens https://developers.openai.com/api/docs/pricing
Prompt caching: GPT-6.3 Astra write $10.00 / read $0.40; GPT-6.2 Sol write $2.50 / read $0.10; GPT-6 Luna write $0.125 / read $0.01; GPT-5.4 read $0.25; GPT-4.1 read $0.50; GPT-4o read $1.25; GPT-4o mini read $0.075 per 1M tokens https://developers.openai.com/api/docs/pricing checked 2026-12-19
Batch API: 50% off standard input and output rates https://developers.openai.com/api/docs/pricing checked 2026-12-19

## Anthropic
checked 2026-12-19
Claude Fable 5.2 (`claude-fable-5-2`): input $8.00 / output $40.00 per 1M tokens https://platform.claude.com/docs/en/about-claude/pricing
Claude Opus 5.5 (`claude-opus-5-5`): input $4.00 / output $20.00 per 1M tokens https://platform.claude.com/docs/en/about-claude/pricing
Claude Sonnet 5.5 (`claude-sonnet-5-5`): input $2.00 / output $10.00 per 1M tokens https://platform.claude.com/docs/en/about-claude/pricing
Claude Haiku 5.5 (`claude-haiku-5-5`, <=100K prompt): input $0.10 / output $0.50 per 1M tokens https://platform.claude.com/docs/en/about-claude/pricing
Claude Haiku 4.5 (`claude-haiku-4-5`, legacy): input $1.00 / output $5.00 per 1M tokens https://platform.claude.com/docs/en/about-claude/pricing
Prompt caching: Fable 5.2 write $10.00 / read $0.20; Opus 5.5 write $5.00 / read $0.20; Sonnet 5.5 write $2.50 / read $0.10; Haiku 5.5 write $0.125 / read $0.01; Haiku 4.5 write $1.25 / read $0.10 per 1M tokens (5-minute write TTL) https://platform.claude.com/docs/en/about-claude/pricing checked 2026-12-19
Batch processing: 50% off standard input and output rates https://platform.claude.com/docs/en/about-claude/pricing checked 2026-12-19
Note: Haiku 5.5 jumps to $0.50/$2.50 above 100K input tokens, so the engine enforces `maxInputTokens: 100_000` for its base tier.

## Google
checked 2026-12-19
Gemini 4 Carbon (`gemini-4-carbon`): input $4.00 / output $20.00 per 1M tokens https://ai.google.dev/gemini-api/docs/pricing
Gemini 4 Neon (`gemini-4-neon`): input $3.00 / output $15.00 per 1M tokens https://ai.google.dev/gemini-api/docs/pricing
Gemini 4 Hydrogen (`gemini-4-hydrogen`): input $1.50 / output $7.50 per 1M tokens https://ai.google.dev/gemini-api/docs/pricing
Gemini 3.5 Flash-Lite (`gemini-3.5-flash-lite`): input $0.30 / output $2.50 per 1M tokens https://ai.google.dev/gemini-api/docs/pricing
Gemini 3 Flash (`gemini-3-flash-preview`, legacy): input $0.50 / output $3.00 per 1M tokens https://ai.google.dev/gemini-api/docs/pricing
Prompt caching: Carbon write $5.00 / read $0.20; Neon write $3.75 / read $0.15; Hydrogen write $1.875 / read $0.075; Flash-Lite 3.5 read $0.03; Gemini 3 Flash read $0.05 per 1M tokens https://ai.google.dev/gemini-api/docs/pricing checked 2026-12-19
Note: Gemini 4 cache-write 1.25x surcharge takes effect 2027-01-12 and is conservatively modeled now; explicit cache storage hourly fees are ignored. Batch mode modeled at 50% off standard rates.

## Mistral
checked 2026-12-19
Mistral Large 4 (`mistral-large-4`): input $0.70 / output $2.10 per 1M tokens https://docs.mistral.ai/inference/pricing
Mistral 5 Flash (`mistral-5-flash`): input $0.21 / output $0.60 per 1M tokens https://docs.mistral.ai/inference/pricing
Mistral Small 4 (`mistral-small-4`): input $0.15 / output $0.60 per 1M tokens https://docs.mistral.ai/inference/pricing
Mistral 5 Nano (`mistral-5-nano`): input $0.105 / output $0.30 per 1M tokens https://docs.mistral.ai/inference/pricing
Ministral 3 3B (`ministral-3-3b`): input $0.10 / output $0.10 per 1M tokens https://docs.mistral.ai/inference/pricing
Prompt caching: Large 4 read $0.07; Mistral 5 Flash read $0.025; Mistral 5 Nano read $0.0125 per 1M tokens; Mistral Small 4 and Ministral 3 3B have no published cache read discount (`-` on official table) https://docs.mistral.ai/inference/pricing checked 2026-12-19
Batch API: 50% off standard rates https://docs.mistral.ai/inference/pricing checked 2026-12-19

## DeepSeek
checked 2026-12-19
DeepSeek V4 Pro (`deepseek-v4-pro`, DeepSeek-V4-Pro-0813): input $1.32 / output $3.96 per 1M tokens (peak list price) https://api-docs.deepseek.com/quick_start/pricing/
DeepSeek V4.1 Flash (`deepseek-flash`, DeepSeek-V4.1-Flash-1214): input $0.30 / output $1.20 per 1M tokens (peak list price) https://api-docs.deepseek.com/quick_start/pricing/
Prompt caching: V4 Pro cache hit $0.044 (peak) / $0.022 (off-peak); V4.1 Flash cache hit $0.006 (peak) / $0.003 (off-peak) per 1M tokens https://api-docs.deepseek.com/quick_start/pricing/ checked 2026-12-19
Note: DeepSeek currently serves only two API models (no separate mid-tier exists). Delay-tolerant ("batch") traffic is modeled as off-peak scheduling (50% off peak rates outside 01:00–04:00 and 06:00–10:00 UTC Mon–Fri).

## Groq (open-weight)
checked 2026-12-19
Llama 3.3 70B Versatile (`llama-3.3-70b-versatile`): input $0.59 / output $0.79 per 1M tokens https://groq.com/pricing
gpt-oss-120B (`gpt-oss-120b`): input $0.15 / output $0.60 per 1M tokens https://groq.com/pricing
gpt-oss-20B (`gpt-oss-20b`): input $0.075 / output $0.30 per 1M tokens https://groq.com/pricing
Llama 3.1 8B Instant (`llama-3.1-8b-instant`): input $0.05 / output $0.08 per 1M tokens https://groq.com/pricing
Prompt caching: 50% off cached input tokens ($0.295 / $0.075 / $0.0375 / $0.025 per 1M tokens respectively) https://groq.com/pricing checked 2026-12-19
Batch API: 50% off standard input and output rates (24h–7d completion window) https://groq.com/pricing checked 2026-12-19