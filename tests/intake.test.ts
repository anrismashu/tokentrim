import { describe, expect, it } from 'vitest';
import { DEFAULTS, parseIntakeResponse } from '@/lib/intake';

const valid = {
  lines: [
    { label: 'Support bot', modelId: 'openai:gpt-4o', requestsPerMonth: 40000, task: 'chat', stated: ['requestsPerMonth', 'task'] },
    { label: 'Ticket tagging', modelId: null, requestsPerMonth: 200000, task: 'classification', stated: ['requestsPerMonth', 'task'] },
  ],
};

describe('LLM output validation', () => {
  it('accepts valid output, fills defaults in code and marks guesses', () => {
    const r = parseIntakeResponse(JSON.stringify(valid));
    if (!r.ok) throw new Error('expected ok');
    expect(r.lines).toHaveLength(2);
    expect(r.lines[0].modelId).toBe('openai:gpt-4o');
    expect(r.inferred[r.lines[0].id]).toContain('inputTokens');
    expect(r.inferred[r.lines[0].id]).not.toContain('requestsPerMonth');
    expect(r.lines[1].modelId).toBe('');
    expect(r.lines[1].inputTokens).toBe(DEFAULTS.classification.in);
  });

  it('strips markdown fences but rejects prose and malformed JSON', () => {
    expect(parseIntakeResponse('```json\n' + JSON.stringify(valid) + '\n```').ok).toBe(true);
    expect(parseIntakeResponse('Sure! Here are your lines').ok).toBe(false);
    expect(parseIntakeResponse('{"lines": [').ok).toBe(false);
  });

  it('clamps absurd numbers and normalises percentages', () => {
    const r = parseIntakeResponse(
      JSON.stringify({
        lines: [{ requestsPerMonth: -5, inputTokens: 1e12, prefixShare: 60, batchShare: 150, modelId: 'made:up' }],
      }),
    );
    if (!r.ok) throw new Error('expected ok');
    const l = r.lines[0];
    expect(l.requestsPerMonth).toBe(1);
    expect(l.inputTokens).toBe(1_000_000);
    expect(l.prefixShare).toBeCloseTo(0.6);
    expect(l.batchShare).toBe(1);
    expect(l.modelId).toBe('');
  });

  it('rejects the wrong shape', () => {
    expect(parseIntakeResponse('{"lines": []}')).toEqual({ ok: false, reason: 'schema_mismatch' });
    expect(parseIntakeResponse('{"lines":[{"task":"poetry"}]}').ok).toBe(false);
  });
});