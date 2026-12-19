# Model Quality Tiers

## Method
Each model is rated from **1 (Frontier)** to **4 (Light)** per task type:
- **Tier 1 (Frontier):** Top leaderboard tier (Artificial Analysis Intelligence Index >= 55 or top Arena/agentic rankings).
- **Tier 2 (Strong):** High-capability workhorse models (AA Intelligence Index ~45–54 or flagship open/specialist models).
- **Tier 3 (Capable):** Fast, low-cost models suitable for routine chat, RAG, summarization, and structured extraction.
- **Tier 4 (Light):** Ultra-cheap models best reserved for narrow classification, routing, or simple extraction.

Primary public benchmarks checked 2026-12-19:
- Artificial Analysis Intelligence Index v5.1: https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index
- Artificial Analysis Model Leaderboard: https://artificialanalysis.ai/leaderboards/models
- LMArena (Chat / Code / Agent): https://lmarena.ai/
- Provider positioning & pricing docs listed in `PRICING_SOURCES.md`.

## Tier Matrix (Chat / Classification / Summarisation / Code / RAG / Agentic)

| Model | Tiers (Ch / Cl / Su / Co / Ra / Ag) | Public Benchmark / Documentation Evidence | Judgment Notes |
| :--- | :--- | :--- | :--- |
| **Claude Fable 5.2** | 1 / 1 / 1 / 1 / 1 / 1 | #1 on Artificial Analysis Intelligence Index (62); #1 on Arena Agent (521k obs); 62.3% on SWE-bench Multimodal (AA / LMArena, Dec 2026). | Clear Tier 1 across all 6 tasks; kept alongside Opus 5.5 because high-spend teams use it for long-horizon agents. |
| **GPT-6.3 Astra** | 1 / 1 / 1 / 1 / 1 / 1 | #2 on AA Intelligence Index (61); #1 on Arena Code and #2 on Arena Agent (Dec 2026). | Clear Tier 1 across all 6 tasks. |
| **Gemini 4 Neon** | 1 / 1 / 1 / 1 / 1 / 1 | #3 on AA Intelligence Index (59); #2 on Agent Index (94.68 vs Astra's 95.59) at $3/$15 (Dec 2026). | Promoted from Tier 2 to Tier 1 after checking Dec 2026 AA scores; makes it the cheapest Tier 1 frontier option. |
| **Claude Opus 5.5** | 1 / 1 / 1 / 1 / 1 / 1 | AA Intelligence Index 55 (#4 overall); top-tier long-running agentic coding (Anthropic docs / AA, Dec 2026). | Borderline with Tier 2 by raw index score (55 vs 54 for Sol), kept Tier 1 for strong coding/agent reliability. |
| **Gemini 4 Carbon** | 1 / 1 / 1 / 1 / 1 / 1 | Ranked #1 on AA Intelligence Index v5.0.1 (60) in Nov 2026; top-5 on v5.1 (AA, Dec 2026). | Clear Tier 1 across all tasks. |
| **GPT-6.2 Sol** | 2 / 2 / 2 / 2 / 2 / 2 | AA Intelligence Index 54 (Dec 2026); OpenAI mid-tier workhorse. | Placed Tier 2 everywhere so "must stay frontier" does not quietly downgrade to mid-tier. |
| **Claude Sonnet 5.5** | 2 / 2 / 2 / 2 / 2 / 2 | AA Intelligence Index 52 (Dec 2026); positioned by Anthropic as speed + intelligence mid-tier. | Solid Tier 2 across all tasks including agentic coding. |
| **Gemini 4 Hydrogen** | 2 / 2 / 2 / 3 / 2 / 3 | Google mid-tier ($1.50/$7.50); positioned below Neon/Carbon (Google AI docs, Dec 2026). | Judgment call: kept Tier 2 for language/RAG tasks, conservative Tier 3 on complex code and multi-step agents. |
| **DeepSeek V4 Pro** | 2 / 2 / 2 / 2 / 2 / 2 | DeepSeek flagship reasoning model (DeepSeek API docs, Dec 2026). | Strong reasoning/code performance for price, placed Tier 2 rather than Tier 1 due to trailing top-3 AA frontier scores. |
| **Mistral Large 4** | 2 / 2 / 2 / 2 / 2 / 3 | Mistral flagship ($0.70/$2.10, Mistral docs, Dec 2026). | Judgment call: Tier 2 for general/code/RAG, Tier 3 for complex multi-step agentic loops. |
| **Claude Haiku 5.5** | 3 / 2 / 2 / 3 / 3 / 3 | Listed on AA Intelligence Index v5.1; Anthropic positions it specifically for high-volume classification, extraction, and routing. | Judgment call: promoted to Tier 2 on classification & summarisation where small models match mid-tier quality. |
| **DeepSeek V4.1 Flash** | 3 / 2 / 2 / 3 / 3 / 3 | Ranked on AA Intelligence Index v5.1 (`DeepSeek-V4.1-Flash-1214`, Dec 2026). | Judgment call: Tier 2 on classification/summarisation; Tier 3 on open-ended chat, code, RAG, and agents. |
| **Mistral 5 Flash** | 3 / 2 / 2 / 3 / 3 / 3 | Listed on AA Intelligence Index v5.1 (Dec 2026); Mistral's fast general model ($0.21/$0.60). | Same task profile as Haiku 5.5 / DeepSeek Flash: strong on extraction/summaries, Tier 3 elsewhere. |
| **GPT-6 Luna** | 3 / 2 / 3 / 4 / 3 / 4 | Listed on AA Intelligence Index v5.1; lowest cost-per-task among OpenAI models ($0.0048/task, Dec 2026). | Judgment call: Tier 2 on classification, Tier 3 on chat/summaries/RAG, conservative Tier 4 on code/agentic. |
| **Gemini 3.5 Flash-Lite** | 3 / 2 / 3 / 4 / 3 / 4 | Listed on AA leaderboard; Google's budget production tier ($0.30/$2.50). | Best for classification and light chat/RAG; held at Tier 4 for code/agentic. |
| **Mistral Small 4** | 3 / 2 / 3 / 3 / 3 / 4 | Mistral small general model ($0.15/$0.60, Mistral docs). | Solid Tier 2–3 workhorse; held at Tier 4 for agentic. |
| **Llama 3.3 70B (Groq)** | 3 / 2 / 2 / 3 / 3 / 4 | Open-weight 70B model on Groq LPU (Groq pricing docs, Dec 2026). | Strong extraction/summarisation; older architecture than late-2026 frontier models so capped at Tier 4 for multi-step agents. |
| **gpt-oss-120B (Groq)** | 3 / 2 / 3 / 3 / 3 / 3 | Open-weight 120B reasoning model hosted on Groq ($0.15/$0.60). | Judgment call: kept Tier 3 for code/agents (stronger reasoning than 8B/20B), Tier 2 for classification. |
| **Mistral 5 Nano / Ministral 3 3B / gpt-oss-20B / Llama 3.1 8B Instant** | 4 / 3 / 4 / 4 / 4 / 4 | Smallest/fastest tiers on Mistral and Groq pricing docs (Dec 2026). | Judgment call: rated Tier 3 on narrow classification/routing and Tier 4 everywhere else so they only trigger under "cheapest that works" classification. |
| **Legacy models** (`gpt-5.4`, `gpt-4.1`, `gpt-4o`, `gpt-4o-mini`, `claude-haiku-4-5`, `gemini-3-flash-preview`) | 2–4 | Historical provider pricing docs. | Included only so users can select what they currently run; excluded from new recommendations (`band !== 'legacy'`). |

## Where Judgment Was Required
1. **Task-specific overrides:** Aggregate leaderboards average hard math/coding with simple text work. Small models (`Claude Haiku 5.5`, `GPT-6 Luna`, `Mistral 5 Flash`) were rated 1 tier higher on **classification/extraction** than on **code/agentic**, because structured tagging hits diminishing returns quickly.
2. **Conservative agentic floor:** `CHEAPEST_FLOOR.agentic` is locked at **Tier 2** in `lib/engine.ts`, preventing even "cheapest that works" users from being routed to tiny models that break tool-calling loops.
3. **Unbenchmarked variants:** Where a small model lacked a dedicated Dec 2026 SWE-bench or Arena Agent entry (e.g., `Mistral 5 Nano`, `Ministral 3 3B`), it was placed conservatively in Tier 4 so the engine never over-promises quality.