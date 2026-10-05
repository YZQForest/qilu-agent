import test from 'node:test';
import assert from 'node:assert/strict';
import { products, platformIds, recommendPlatforms, understandBrief } from '../features/catalog';
import { createContent } from '../features/content';
import { evaluate } from '../features/evaluation';
import { routeCapability } from '../ai/router';
import { runAgent, parseContent } from '../agent/orchestrator';
import { chatAdapter } from '../ai/providers/adapters';
import { POST } from '../app/api/model/route';
import type { ModelConnection, FlowEvent } from '../types/domain';

test('all four platform structures are distinct and improve after reflection', () => {
  for (const p of products) {
    const bodies = new Set<string>();
    for (const id of platformIds) {
      const before = createContent(p, id, false);
      const after = createContent(p, id, true);
      assert.ok(evaluate(after).score > evaluate(before).score);
      assert.ok(evaluate(after).score >= 85);
      assert.equal(
        evaluate(after).dimensions.reduce((sum, d) => sum + d.weight, 0),
        1,
      );
      bodies.add(after.body);
    }
    assert.equal(bodies.size, 4);
  }
});
test('PAI penalizes unsupported advertising claims and returns evidence', () => {
  const c = createContent(products[0], 'xiaohongshu');
  const original = evaluate(c);
  const flagged = evaluate({ ...c, body: c.body + '全国第一，零农药' });
  assert.equal(flagged.warnings.length, 2);
  assert.ok(flagged.score < original.score);
  assert.ok(flagged.dimensions.every((d) => d.evidence.length > 0));
});
test('requested platforms are respected and custom products stay distinct', () => {
  assert.deepEqual(recommendPlatforms('做小红书和抖音'), ['xiaohongshu', 'douyin']);
  assert.deepEqual(recommendPlatforms('企业礼赠'), ['wechat', 'commerce']);
  assert.equal(understandBrief('宣传烟台苹果').id, 'yantai-apple');
  assert.notEqual(understandBrief('宣传莱阳梨').name, '烟台苹果');
});
test('provider output rejects malformed or wrong-platform JSON', () => {
  assert.throws(() => parseContent('{bad', 'douyin'));
  assert.throws(() =>
    parseContent(JSON.stringify(createContent(products[0], 'xiaohongshu')), 'douyin'),
  );
});
test('router uses priority, retries secondary and honestly falls back', async () => {
  const original = chatAdapter.execute;
  const tried: string[] = [];
  const make = (id: string, priority: number): ModelConnection => ({
    id,
    name: id,
    priority,
    adapter: 'compatible',
    baseUrl: 'https://example.invalid',
    model: 'test',
    key: 'test-only-placeholder',
    capabilities: ['TEXT_GENERATION'],
    timeout: 100,
    verified: true,
  });
  try {
    chatAdapter.execute = async (c) => {
      tried.push(c.id);
      if (c.id === 'primary') throw new Error('offline');
      return { text: 'success', source: 'live', provider: c.name };
    };
    const result = await routeCapability(
      { capability: 'TEXT_GENERATION', prompt: 'test' },
      [make('secondary', 2), make('primary', 1)],
      () => 'fallback',
    );
    assert.deepEqual(tried, ['primary', 'secondary']);
    assert.equal(result.source, 'live');
    const absent = await routeCapability(
      { capability: 'VIDEO_GENERATION', prompt: 'test' },
      [],
      () => 'complete video prompt',
    );
    assert.equal(absent.source, 'fallback');
    assert.equal(absent.text, 'complete video prompt');
    chatAdapter.execute = async () => {
      throw new Error('offline');
    };
    const failed = await routeCapability(
      { capability: 'TEXT_GENERATION', prompt: 'test' },
      [make('primary', 1)],
      () => 'demo',
    );
    assert.equal(failed.source, 'fallback');
    assert.match(failed.reason!, /offline/);
  } finally {
    chatAdapter.execute = original;
  }
});
test('full no-key Agent completes seven stages with score history', async () => {
  const events: FlowEvent[] = [];
  const campaign = await runAgent({
    brief: '宣传烟台苹果',
    platforms: platformIds,
    connections: [],
    onEvent: (e) => events.push(e),
    signal: new AbortController().signal,
  });
  assert.equal(campaign.mode, 'demo');
  assert.equal(events.filter((e) => e.status === 'completed').length, 7);
  for (const id of platformIds) {
    assert.ok(campaign.revisions[id]?.length);
    assert.ok(campaign.evaluations[id]!.score >= 85);
  }
  assert.ok(!JSON.stringify(campaign).includes('test-only-placeholder'));
});
test('cancelled Agent stops rather than saving incomplete output', async () => {
  const abort = new AbortController();
  abort.abort();
  await assert.rejects(
    runAgent({ brief: '烟台苹果', connections: [], onEvent: () => {}, signal: abort.signal }),
    { name: 'AbortError' },
  );
});
test('proxy validates origin and body before making requests', async () => {
  const cross = await POST(
    new Request('https://qilu.example/api/model', {
      method: 'POST',
      headers: { origin: 'https://evil.example' },
      body: '{}',
    }),
  );
  assert.equal(cross.status, 403);
  const invalid = await POST(
    new Request('https://qilu.example/api/model', { method: 'POST', body: '{"key":""}' }),
  );
  assert.equal(invalid.status, 400);
  const huge = await POST(
    new Request('https://qilu.example/api/model', {
      method: 'POST',
      headers: { 'content-length': '6000000' },
      body: '{}',
    }),
  );
  assert.equal(huge.status, 413);
});
