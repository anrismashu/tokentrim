## Day 1
2026-12-18
**Hours worked:** <2>
**Shipped today:** Initialized Next.js + TypeScript + Vitest repo with GitHub Actions CI. Built the 6-provider model catalog, Zod workload schema, and deterministic 5-lever cost engine (downgrade, routing, caching, batch, committed capacity) with 11 unit tests. Fixed downgrade selection so the engine does not skip a valid cheaper model when the #1 ranked option is only cheaper after caching. Sent outreach messages to book 3 API-paying user conversations.
**Learned:** Applying levers sequentially as running-cost stages guarantees they sum exactly to total savings without double-counting. Logged initial assumptions: cache hit-rate curve by monthly volume (0% / 50% / 85%), task routing splits, DeepSeek off-peak treated as batch, and Meterline's flat 20% discount applied to optimised spend.
**Stuck on:** <one real snag or thing you had to double-check today>
**Tomorrow:** Verify every model and price against the 6 official provider pages, add benchmark-backed tiers in MODEL_TIERS.md, build lib/intake.ts + lib/prompt.ts + intake tests, and hold conversation #1.