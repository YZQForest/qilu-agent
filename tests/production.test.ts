import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  appendRevision,
  blankFacts,
  demoFacts,
  inspectQualityClaims,
  inspectRules,
  isFinal,
  localDraft,
  makePrompt,
  recordCheck,
  reviewDoc,
  reviewerRoles,
  ruleCheck,
  validateFacts,
  workflowIds,
  type ProductionDoc,
} from '../features/production';
import { createWord } from '../features/production-export';

const at = '2026-11-11T12:00:00.000Z';
function draft(body = localDraft('trace', demoFacts)) {
  const doc: ProductionDoc = { id: 'trace', kind: 'trace', revisions: [], audit: [] };
  return recordCheck(
    appendRevision(doc, { at, body, type: 'draft', actor: '模板' }),
    demoFacts,
    at,
  );
}
test('五个分支独立输出，未填认证和指标不会被模板补造', () => {
  const facts = { ...demoFacts, sugar: '', size: '', evidence: '' };
  const drafts = workflowIds.map((kind) => localDraft(kind, facts));
  assert.equal(new Set(drafts).size, 5);
  for (const value of drafts) {
    assert.match(value, /红富士/);
    assert.doesNotMatch(value, /13\.5|有机|地理标志/);
    assert.deepEqual(ruleCheck(value, facts), []);
  }
  const prompt = makePrompt('trace', { ...facts, certificate: '内部-001' }, '逐行排列');
  assert.match(prompt, /产地溯源卡文本/);
  assert.match(prompt, /逐行排列/);
  assert.doesNotMatch(prompt, /内部-001/);
});
test('规则拦截功效与未经填报的认证，不能只勾选复核就定稿', () => {
  const blocked = draft('可防 · 癌，治 病，１００％有效，通过有机认证');
  assert.equal(ruleCheck(blocked.revisions[0].body, demoFacts).length, 3);
  assert.throws(() =>
    reviewDoc(blocked, demoFacts, '审核者', reviewerRoles[0], true, at, 'approve'),
  );
  assert.throws(() =>
    reviewDoc(draft(), demoFacts, '审核者', reviewerRoles[0], false, at, 'approve'),
  );
  assert.throws(() => reviewDoc(draft(), demoFacts, '审核者', '无授权', true, at, 'approve'));
});
test('定稿绑定版本，编辑与重新生成撤销定稿但保留审核及正文历史', () => {
  const approved = reviewDoc(draft(), demoFacts, '审核者', reviewerRoles[0], true, at, 'approve');
  assert.equal(isFinal(approved, demoFacts), true);
  const edited = appendRevision(approved, {
    at,
    body: '已核对为红富士',
    type: 'edit',
    actor: '修改者',
  });
  assert.equal(isFinal(edited, demoFacts), false);
  assert.equal(edited.revisions.length, 2);
  assert.equal(edited.audit.at(-1)?.action, '人工保存修改');
  assert.equal(edited.audit.at(-2)?.action, '人工确认定稿');
  const rejected = reviewDoc(
    edited,
    demoFacts,
    '审核者',
    reviewerRoles[0],
    false,
    at,
    'reject',
    '待补证据',
  );
  assert.equal(rejected.audit.at(-1)?.action, '人工退回');
  assert.equal(isFinal(rejected, demoFacts), false);
});
test('资料校验要求可核验的品质来源与认证证据', () => {
  assert.ok(validateFacts(blankFacts));
  assert.equal(validateFacts(demoFacts), '');
  assert.ok(validateFacts({ ...demoFacts, evidence: '' }));
  assert.ok(validateFacts({ ...demoFacts, moisture: '120' }));
  assert.ok(validateFacts({ ...demoFacts, certification: '绿色食品' }));
});
test('Word 是可读取的 OOXML ZIP，中文正文与 XML 转义均保留', async () => {
  const word = createWord('红富士', '产品 <优选> & 采收记录', '审核者');
  const bytes = await word.arrayBuffer();
  assert.equal(new DataView(bytes).getUint32(0, true), 0x04034b50);
  assert.match(new TextDecoder().decode(bytes), /word\/document\.xml/);
  assert.match(new TextDecoder().decode(bytes), /产品 &lt;优选&gt; &amp; 采收记录/);
});

test('risk locations preserve offsets in the original manuscript, including punctuation', () => {
  const text = '🍎 果肉清甜。可防 · 癌，１００％有效；通过有机认证。';
  const findings = inspectRules(text, demoFacts);
  assert.deepEqual(
    findings.flatMap((finding) => finding.hits.map((hit) => text.slice(hit.start, hit.end))),
    ['防 · 癌', '１００％有效', '有机认证'],
  );
  assert.deepEqual(
    ruleCheck(text, demoFacts),
    findings.map((finding) => finding.message),
  );
});

test('校样把未填或不一致的品质数值定位到原文，保留人工复核决定', () => {
  const text = '🍎 果径约 8 cm，糖度（°Bx）：１３．５。含水率 87%。';
  const facts = { ...demoFacts, sugar: '', moisture: '80' };
  const findings = inspectQualityClaims(text, facts);
  assert.deepEqual(
    findings.flatMap(({ hits }) => hits.map(({ start, end }) => text.slice(start, end))),
    ['糖度（°Bx）：１３．５', '含水率 87%'],
  );
  assert.match(findings[0].message, /未填写糖度/);
  assert.match(findings[1].message, /不一致/);
  assert.deepEqual(inspectQualityClaims('糖度 13.5 °Bx、果径 80 毫米。', demoFacts), []);
  assert.deepEqual(ruleCheck(text, facts), []);
});
