# Automated Tests

Run: `npm test`

All 15 tests run in Vitest (`vitest run`) locally and automatically on every push/PR to `main` via `.github/workflows/ci.yml`.

| File | Test | What it covers |
| :--- | :--- | :--- |
| `tests/engine.test.ts` | computes current spend from published per-token prices | Verifies exact input/output token cost math against catalog list rates. |
| `tests/engine.test.ts` | never recommends a model below the required quality tier | Exhaustively checks all 3 quality bars × 6 task types to guarantee quality floors hold. |
| `tests/engine.test.ts` | keeps "must stay frontier" lines on frontier-tier models, switching to a cheaper one | Ensures frontier workloads stay Tier 1 while still finding cheaper frontier alternatives. |
| `tests/engine.test.ts` | does not double count: lever savings sum exactly to total savings | **Anti-double-counting proof:** verifies per-line and portfolio lever savings equal `currentCost - optimisedCost`. |
| `tests/engine.test.ts` | prices caching on the recommended model, not the one being replaced | Verifies caching savings are computed on the post-downgrade/routing model, not the pricier original. |
| `tests/engine.test.ts` | never produces a negative lever or a higher bill | Guarantees every lever stage is `>= 0` and optimised spend never exceeds current spend. |
| `tests/engine.test.ts` | gives no caching savings when the prefix is too short or traffic is too sparse | Confirms minimum prefix token threshold and low-volume TTL expiry (`< 4k` req/mo -> 0% hit rate). |
| `tests/engine.test.ts` | applies exactly the batch discount to the batchable share | Verifies 50% batch discount applies strictly to `batchShare` and yields $0 when `batchShare = 0`. |
| `tests/engine.test.ts` | applies committed capacity as a flat 20% on the optimised spend | Verifies Meterline's flat 20% discount applies last, on post-lever spend. |
| `tests/engine.test.ts` | is honest when the setup is already efficient | Verifies `verdict: 'low'`, zero fake downgrade savings, and `< $50/mo` savings on an already-optimal stack. |
| `tests/engine.test.ts` | catalog covers 6+ providers with positive, sourced prices | Guards catalog integrity (6+ providers, positive rates, valid HTTPS pricing URLs). |
| `tests/intake.test.ts` | accepts valid output, fills defaults in code and marks guesses | Validates Zod intake schema parsing, code-side defaults, and `inferred` field tracking. |
| `tests/intake.test.ts` | strips markdown fences but rejects prose and malformed JSON | Verifies defensive JSON parsing and fallback errors on non-JSON or truncated LLM responses. |
| `tests/intake.test.ts` | clamps absurd numbers and normalises percentages | Verifies out-of-range numbers are clamped, percentages like `60` become `0.6`, and hallucinated model IDs become `''`. |
| `tests/intake.test.ts` | rejects the wrong shape | Confirms empty `lines` arrays and invalid task enums return `schema_mismatch`. |