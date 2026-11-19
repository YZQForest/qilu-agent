'use client';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ClipboardCheck,
  FileDown,
  FileText,
  History,
  MapPin,
  Pencil,
  Package,
  Mic,
  ShoppingBag,
  Handshake,
  ListChecks,
  Sparkles,
} from 'lucide-react';
import { useWorkspace } from '@/stores/workspace';
import { loadProduction, writeProduction } from '@/stores/production';
import { createLocalId } from '@/lib/local-id';
import {
  appendRevision,
  blankFacts,
  certificationKinds,
  currentBody,
  demoFacts,
  factLabels,
  factLines,
  inspectQualityClaims,
  inspectRules,
  isFinal,
  localDraft,
  makePrompt,
  promptPolicy,
  recordCheck,
  reviewDoc,
  reviewerRoles,
  shandongCities,
  validateFacts,
  workflowIds,
  workflows,
  type Dossier,
  type Facts,
  type ProductionDoc,
  type Revision,
  type RuleFinding,
  type RuleHit,
  type Workflow,
} from '@/features/production';
import { saveWord } from '@/features/production-export';

const errorText = (err: unknown) => (err instanceof Error ? err.message : '操作失败，请重试。');
const now = () => new Date().toISOString();
const date = (iso: string) => new Date(iso).toLocaleString('zh-CN', { hour12: false });
const workflowIcons = {
  shop: ShoppingBag,
  pack: Package,
  video: Mic,
  trace: MapPin,
  trade: Handshake,
};
const workflowHints = {
  shop: '卖点、规格与选购提示',
  pack: '主标语与产地说明',
  video: '开场、特写与收尾',
  trace: '批次、采收与品质信息',
  trade: '产品规格与供货沟通',
};
const basic: (keyof Facts)[] = [
  'product',
  'variety',
  'category',
  'city',
  'town',
  'method',
  'harvest',
  'lot',
];
const quality: (keyof Facts)[] = ['sugar', 'size', 'moisture', 'evidence'];
const proofFacts = [
  { label: '产地与批次', keys: ['city', 'town', 'variety', 'method', 'harvest', 'lot'] },
  {
    label: '品质与认证',
    keys: ['sugar', 'size', 'moisture', 'evidence', 'certification', 'certificate'],
  },
] as const;

type DraftProgress = {
  kind: Workflow;
  status: 'waiting' | 'writing' | 'ready';
  body?: string;
  source?: string;
};

function ProofText({
  body,
  marks,
  onEdit,
}: {
  body: string;
  marks: (RuleHit & { tone: string })[];
  onEdit: (start: number, end: number) => void;
}) {
  const parts: ReactNode[] = [];
  let cursor = 0;
  for (const { start, end, tone } of marks) {
    if (start < cursor) continue;
    parts.push(
      body.slice(cursor, start),
      <button
        key={start}
        type="button"
        className="proof-mark"
        data-tone={tone}
        onClick={() => onEdit(start, end)}
      >
        {body.slice(start, end)}
      </button>,
    );
    cursor = end;
  }
  parts.push(body.slice(cursor));
  return body.trim() ? parts : '这一版还没有正文。';
}

function ProofFindings({
  body,
  findings,
  tone,
  onEdit,
}: {
  body: string;
  findings: RuleFinding[];
  tone: 'risk' | 'fact';
  onEdit: (start: number, end: number) => void;
}) {
  return findings.map(({ message, hits }) => (
    <div key={message} className="proof-finding" data-tone={tone}>
      <p>{message}</p>
      {hits.slice(0, 4).map(({ start, end }) => (
        <button key={start} type="button" onClick={() => onEdit(start, end)}>
          {body.slice(start, end)} <ArrowUpRight size={12} />
        </button>
      ))}
      {hits.length > 4 && <small>其余 {hits.length - 4} 处可在校样正文查看。</small>}
    </div>
  ));
}

export default function ProductionPage({
  initialView = 'form',
}: {
  initialView?: 'form' | 'history';
}) {
  const { connections } = useWorkspace();
  const [view, setView] = useState<'form' | 'review' | 'history'>(initialView);
  const [progress, setProgress] = useState<DraftProgress[]>([]);
  const [historySearch, setHistorySearch] = useState('');
  const [historyOrder, setHistoryOrder] = useState('recent');
  const [reviewPane, setReviewPane] = useState<'document' | 'check'>('document');
  const [writing, setWriting] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [facts, setFacts] = useState<Facts>(blankFacts);
  const [kinds, setKinds] = useState<Workflow[]>(workflowIds);
  const [demo, setDemo] = useState(false);
  const [note, setNote] = useState('');
  const [revisionNote, setRevisionNote] = useState('');
  const [records, setRecords] = useState<Dossier[]>([]);
  const [id, setId] = useState('');
  const [docId, setDocId] = useState('');
  const [correcting, setCorrecting] = useState(false);
  const [draft, setDraft] = useState('');
  const [editor, setEditor] = useState('');
  const [reviewer, setReviewer] = useState('');
  const [role, setRole] = useState(reviewerRoles[0]);
  const [confirmed, setConfirmed] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [printRecord, setPrintRecord] = useState<{
    title: string;
    body: string;
    footer: string;
  } | null>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const authorRef = useRef<HTMLInputElement>(null);
  const reviewerRef = useRef<HTMLInputElement>(null);
  const factWarningRef = useRef<HTMLHeadingElement>(null);
  const progressRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const printRef = useRef<HTMLDivElement>(null);
  const controller = useRef<AbortController | null>(null);
  const dossier = records.find((entry) => entry.id === id);
  const doc = dossier?.documents.find((entry) => entry.id === docId);
  const dirty = !!doc && draft !== currentBody(doc);
  const final = !!(doc && dossier && isFinal(doc, dossier.facts));
  const findings = doc && dossier ? inspectRules(draft, dossier.facts) : [];
  const issues = findings.map((finding) => finding.message);
  const factFindings = doc && dossier ? inspectQualityClaims(draft, dossier.facts) : [];
  const marks = [
    ...findings.flatMap(({ hits }) => hits.map((hit) => ({ ...hit, tone: 'risk' }))),
    ...factFindings.flatMap(({ hits }) => hits.map((hit) => ({ ...hit, tone: 'fact' }))),
  ].sort((a, b) => a.start - b.start);
  const firstRisk = marks.find((mark) => mark.tone === 'risk');
  const source = doc?.revisions.findLast((revision) => revision.prompt)?.prompt?.source;
  const readyCount = progress.filter((row) => row.status === 'ready').length;
  const pending = progress.length > 0 && !!busy;
  const matchedHistory = records.filter((entry) =>
    [entry.facts.product, entry.facts.city, entry.facts.lot].some((text) =>
      text.toLowerCase().includes(historySearch.trim().toLowerCase()),
    ),
  );
  function unfinished(entry: Dossier) {
    return entry.documents.filter((item) => !isFinal(item, entry.facts)).length;
  }
  matchedHistory.sort((a, b) =>
    historyOrder === 'name'
      ? a.facts.product.localeCompare(b.facts.product, 'zh-CN')
      : historyOrder === 'pending'
        ? unfinished(b) - unfinished(a) || b.created.localeCompare(a.created)
        : b.created.localeCompare(a.created),
  );
  const goTop = () => window.scrollTo({ top: 0, behavior: 'instant' });
  useEffect(() => {
    // Read browser-only task history after hydration.
    try {
      const saved = loadProduction();
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRecords(saved);
      const params = new URL(window.location.href).searchParams;
      const city = params.get('city');
      if (initialView === 'form' && params.get('demo') === '1') {
        setFacts({ ...demoFacts });
        setDemo(true);
      } else if (city && shandongCities.some((entry) => entry === city)) {
        setFacts((value) => ({ ...value, city }));
      }
    } catch (err) {
      setError(errorText(err));
    }
    return () => controller.current?.abort();
  }, [initialView]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  useEffect(() => {
    if (!printRecord || !printRef.current) return;
    const clearPrint = () => setPrintRecord(null);
    window.addEventListener('afterprint', clearPrint, { once: true });
    window.print();
    return () => window.removeEventListener('afterprint', clearPrint);
  }, [printRecord]);

  const selectDoc = (item: ProductionDoc) => {
    setDocId(item.id);
    setReviewPane('document');
    setWriting(false);
    setReviewing(false);
    setDraft(currentBody(item));
    setConfirmed(false);
    setReason('');
    setRevisionNote('');
    setError('');
  };
  function editProof(start?: number, end?: number) {
    setNotice('');
    setWriting(true);
    setReviewPane('document');
    requestAnimationFrame(() => {
      const editor = editorRef.current;
      editor?.focus();
      if (start !== undefined) editor?.setSelectionRange(start, end ?? start);
    });
  }
  function openReview() {
    setReviewing(true);
    setReviewPane('check');
    requestAnimationFrame(() => (factWarningRef.current ?? reviewerRef.current)?.focus());
  }
  function saveEdit() {
    if (!doc || !dossier || !dirty) return;
    if (!editor.trim()) {
      setReviewPane('document');
      requestAnimationFrame(() => authorRef.current?.focus());
      return;
    }
    action(() => {
      const revision = appendRevision(doc, {
        at: now(),
        body: draft,
        type: 'edit',
        actor: editor.trim(),
      });
      update(recordCheck(revision, dossier.facts, now()));
      setConfirmed(false);
      setReviewing(false);
      setWriting(false);
      setReviewPane('document');
      setNotice('修改已保存。请复核这一版。');
    });
  }
  const openTask = (entry: Dossier) => {
    if (dirty && !window.confirm('当前正文还没保存，确定放弃这次编辑？')) return;
    setId(entry.id);
    setCorrecting(false);
    setView('review');
    selectDoc(entry.documents[0]);
    setNotice('已打开本机历史任务。');
    requestAnimationFrame(goTop);
  };
  const update = (item: ProductionDoc) => {
    if (!dossier) return;
    const next = {
      ...dossier,
      documents: dossier.documents.map((entry) => (entry.id === item.id ? item : entry)),
    };
    setRecords(writeProduction(next, dossier));
  };
  const action = (fn: () => void) => {
    setError('');
    setNotice('');
    try {
      fn();
    } catch (err) {
      setError(errorText(err));
    }
  };

  async function generateRevision(
    kind: Workflow,
    data: Facts,
    extra: string,
    sample: boolean,
    version: number,
  ): Promise<Revision> {
    const text = makePrompt(kind, data, extra);
    let body = localDraft(kind, data);
    let source = sample ? '评审示例模板' : '本地模板';
    {
      const { routeCapability } = await import('@/ai/router');
      const result = await routeCapability(
        {
          capability: 'TEXT_GENERATION',
          system:
            '你是农产品文案助手，只按可核验的已填资料写待审初稿。不得生成疾病功效、推断认证或虚构检测和供货数据。',
          prompt: text,
          signal: controller.current?.signal,
        },
        connections,
        () => body,
      );
      if (result.source === 'live' && result.text.trim()) {
        body = result.text.trim().slice(0, 6000);
        source = result.provider;
      } else source = sample ? '评审示例模板（AI 暂不可用）' : '本地模板（AI 暂不可用）';
    }
    return {
      at: now(),
      body,
      type: 'draft',
      actor: source,
      prompt: { version, policy: promptPolicy, text, note: extra, source },
    };
  }

  async function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || (dirty && !window.confirm('还有未保存的正文，确定继续生成？'))) return;
    const input = Object.fromEntries(
      Object.entries(facts).map(([key, value]) => [key, value.trim()]),
    ) as Facts;
    const invalid = validateFacts(input);
    if (invalid || !kinds.length) {
      setError(invalid || '至少选择一种要生成的文案。');
      return;
    }
    const previous = correcting ? dossier : undefined;
    const sample = previous?.demo ?? demo;
    setProgress(kinds.map((kind) => ({ kind, status: 'waiting' })));
    setBusy('准备文案');
    requestAnimationFrame(() => progressRef.current?.scrollIntoView({ behavior: 'instant' }));
    setError('');
    setNotice('');
    controller.current = new AbortController();
    try {
      const documents: ProductionDoc[] = [];
      const generate = async (kind: Workflow) => {
        setProgress((rows) =>
          rows.map((row) => (row.kind === kind ? { ...row, status: 'writing' } : row)),
        );
        const existing = previous?.documents.find((item) => item.kind === kind);
        const base: ProductionDoc = existing
          ? {
              ...existing,
              audit: [
                ...existing.audit,
                {
                  at: now(),
                  revision: existing.revisions.length,
                  action: '基础资料更正',
                  detail: factLines(previous!.facts, true).join('\n'),
                },
              ],
            }
          : { id: createLocalId(), kind, revisions: [], audit: [] };
        const revision = await generateRevision(
          kind,
          input,
          note,
          sample,
          base.revisions.filter((item) => item.prompt).length + 1,
        );
        setProgress((rows) =>
          rows.map((row) =>
            row.kind === kind
              ? { ...row, status: 'ready', body: revision.body, source: revision.prompt?.source }
              : row,
          ),
        );
        return recordCheck(appendRevision(base, revision), input, revision.at);
      };
      for (let offset = 0; offset < kinds.length; offset += 3) {
        setBusy(`第 ${offset + 1}–${Math.min(offset + 3, kinds.length)} 份文案`);
        documents.push(...(await Promise.all(kinds.slice(offset, offset + 3).map(generate))));
      }
      const entry: Dossier = {
        id: previous?.id ?? createLocalId(),
        created: previous?.created ?? now(),
        demo: sample,
        facts: input,
        documents,
      };
      if (controller.current?.signal.aborted) return;
      setRecords(writeProduction(entry, previous));
      setView('review');
      setId(entry.id);
      selectDoc(entry.documents[0]);
      setCorrecting(false);
      const fallbackCount = documents.filter(
        (item) => item.revisions.at(-1)?.prompt?.source !== 'DeepSeek',
      ).length;
      setNotice(
        `已生成 ${documents.length} 份待审初稿。${fallbackCount ? `其中 ${fallbackCount} 份因 AI 暂不可用，使用了本地模板。` : '请逐份修改和复核。'}`,
      );
      requestAnimationFrame(goTop);
    } catch (err) {
      if (controller.current?.signal.aborted) setNotice('已停止起草，资料仍在。');
      else setError(errorText(err));
    } finally {
      setProgress([]);
      setBusy('');
    }
  }
  async function regenerate() {
    if (!doc || !dossier || dirty || busy) return;
    setBusy(workflows[doc.kind].title);
    setError('');
    setNotice('');
    controller.current = new AbortController();
    try {
      const revision = await generateRevision(
        doc.kind,
        dossier.facts,
        revisionNote,
        dossier.demo,
        doc.revisions.filter((item) => item.prompt).length + 1,
      );
      const item = recordCheck(appendRevision(doc, revision), dossier.facts, revision.at);
      update(item);
      selectDoc(item);
      setNotice(
        revision.prompt?.source === 'DeepSeek'
          ? '新初稿已保存，旧版本和复核记录仍可查看。'
          : 'AI 暂不可用，本次已保存本地模板，旧版本仍可查看。',
      );
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy('');
    }
  }
  function changeFacts() {
    if (!dossier || dirty) return;
    setFacts(dossier.facts);
    setKinds(dossier.documents.map((item) => item.kind));
    setDemo(dossier.demo);
    setNote('');
    setCorrecting(true);
    setView('form');
    setNotice('更正后将为本任务各文案生成新版本，原定稿需要重新复核。');
    goTop();
  }
  function finish(decision: 'approve' | 'reject') {
    if (!doc || !dossier || dirty) return;
    action(() => {
      update(reviewDoc(doc, dossier.facts, reviewer, role, confirmed, now(), decision, reason));
      setConfirmed(false);
      setReason('');
      setNotice(
        decision === 'approve' ? '当前版本已确认定稿，可导出。' : '已退回，请修改后再复核。',
      );
      setReviewing(false);
      setReviewPane('document');
    });
  }
  function exportDoc(format: 'Word' | 'PDF') {
    if (!doc || !dossier || !doc.final || dirty || !isFinal(doc, dossier.facts)) return;
    const title = `${dossier.demo ? '评审示例 · ' : ''}${dossier.facts.product} · ${workflows[doc.kind].title}`;
    const footer = `第 ${doc.final.revision} 版 · 复核：${doc.final.name}（${doc.final.role}）· ${date(doc.final.at)}${dossier.demo ? ' · 虚构资料，仅供演示' : ''}`;
    const body = currentBody(doc);
    action(() => {
      update({
        ...doc,
        audit: [
          ...doc.audit,
          {
            at: now(),
            revision: doc.revisions.length,
            action: format === 'Word' ? '发起 Word 下载' : '打开 PDF 打印',
            detail: doc.final!.name,
          },
        ],
      });
      if (format === 'Word') saveWord(title, body, footer);
      else {
        setNotice('请在打印窗口中选择「另存为 PDF」。');
        setPrintRecord({ title, body, footer });
      }
    });
  }
  function showHistory() {
    if (dirty && !window.confirm('当前正文还没保存，确定返回历史任务？')) return;
    setCorrecting(false);
    setId('');
    setDocId('');
    setDraft('');
    setView('history');
    setNotice('');
    setError('');
    goTop();
  }
  function newTask() {
    if (dirty && !window.confirm('当前正文还没保存，确定新建任务？')) return;
    setFacts(blankFacts);
    setKinds(workflowIds);
    setDemo(false);
    setNote('');
    setId('');
    setDocId('');
    setDraft('');
    setCorrecting(false);
    setView('form');
    setNotice('');
    setError('');
    goTop();
  }
  function field(key: keyof Facts) {
    const options =
      key === 'city'
        ? shandongCities
        : key === 'category'
          ? ['初级生鲜', '简单初加工']
          : key === 'certification'
            ? certificationKinds
            : null;
    const required = basic.includes(key) && key !== 'lot';
    return (
      <label
        key={key}
        className={key === 'evidence' || key === 'certificate' ? 'production-wide' : undefined}
      >
        <span>
          {factLabels[key]}
          {required && <b aria-hidden="true"> *</b>}
        </span>
        {options ? (
          <select
            required={required}
            value={facts[key]}
            onChange={(event) => setFacts({ ...facts, [key]: event.target.value })}
          >
            {key !== 'category' && (
              <option value="">{key === 'certification' ? '不声明认证' : '请选择'}</option>
            )}
            {options.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        ) : (
          <input
            required={required || key === 'certificate'}
            value={facts[key]}
            type={key === 'harvest' ? 'date' : 'text'}
            inputMode={['sugar', 'size', 'moisture'].includes(key) ? 'decimal' : undefined}
            maxLength={key === 'evidence' || key === 'certificate' ? 300 : 90}
            placeholder={
              key === 'evidence'
                ? '例如：2026-10-15 批次抽样记录；不等同于检测报告'
                : key === 'certificate'
                  ? '证书编号或授权记录；仅供人工复核'
                  : key === 'product'
                    ? '例如：苹果'
                    : key === 'variety'
                      ? '例如：红富士'
                      : key === 'town'
                        ? '例如：栖霞市／桃村镇'
                        : key === 'method'
                          ? '例如：露地栽培'
                          : key === 'lot'
                            ? '例如：2026-10-A'
                            : undefined
            }
            onChange={(event) => setFacts({ ...facts, [key]: event.target.value })}
          />
        )}
      </label>
    );
  }

  return (
    <>
      <div className="production-page" aria-busy={!!busy && !pending}>
        <header className="atlas-work-header">
          <div>
            <span className="atlas-kicker">
              <i /> 产地出版工作台
            </span>
            <h1>
              {view === 'history'
                ? '本机历史任务'
                : view === 'review'
                  ? (dossier?.facts.product ?? '稿件复核')
                  : correcting
                    ? '更正产品资料'
                    : '新建农产品文案'}
            </h1>
            <p>
              {view === 'history'
                ? '找到以前的稿件，接着修改、复核或导出。'
                : view === 'review'
                  ? '逐份核对事实，确认后再定稿。'
                  : '填一次产品资料，按用途写出五种文案。'}
            </p>
          </div>
          <div className="production-actions">
            {view === 'form' && !correcting && (
              <button
                type="button"
                className="btn secondary"
                disabled={!!busy}
                onClick={() => {
                  setFacts({ ...demoFacts });
                  setKinds(workflowIds);
                  setDemo(true);
                  setNote('');
                  setError('');
                  setNotice('已载入虚构评审资料，可以生成待审初稿。');
                }}
              >
                <Sparkles size={15} /> 载入评审示例
              </button>
            )}
            {view !== 'form' && (
              <button type="button" className="btn secondary" disabled={!!busy} onClick={newTask}>
                <FileText size={15} /> 新建任务
              </button>
            )}
            {view !== 'history' && (
              <button
                type="button"
                className="btn secondary"
                disabled={!!busy || correcting}
                onClick={showHistory}
              >
                <History size={15} /> 历史任务
              </button>
            )}
          </div>
        </header>
        {view !== 'history' && (
          <ol className="production-steps" aria-label="工作流程">
            {['填报资料', '生成初稿', '人工复核', '定稿导出'].map((step, index) => {
              const active = view === 'review' ? (final && !dirty ? 3 : 2) : pending ? 1 : 0;
              return (
                <li
                  key={step}
                  aria-current={active === index ? 'step' : undefined}
                  data-complete={active > index}
                >
                  <b>{active > index ? <Check size={13} /> : String(index + 1).padStart(2, '0')}</b>
                  <span>{step}</span>
                </li>
              );
            })}
          </ol>
        )}
        {view === 'form' && !pending && (
          <form ref={formRef} className="production-form" onSubmit={(event) => void start(event)}>
            <fieldset disabled={!!busy} className="production-form-layout">
              <legend className="sr-only">生成文案</legend>
              <section
                className="production-panel production-fields"
                aria-labelledby="production-facts-title"
              >
                <div className="production-section-head">
                  <span className="production-section-icon">
                    <FileText size={19} />
                  </span>
                  <div>
                    <h2 id="production-facts-title">
                      {correcting ? '更正本任务资料' : '填报产品资料'}
                    </h2>
                    <p>写下真实信息，没确认的数据可以留空。</p>
                  </div>
                  <span className="production-required">* 必填</span>
                </div>
                {demo && (
                  <div className="production-demo">
                    <span>评审示例 · 虚构资料</span>
                    <button
                      type="button"
                      className="text-link"
                      disabled={correcting}
                      onClick={() => {
                        setDemo(false);
                        setFacts(blankFacts);
                        setNote('');
                      }}
                    >
                      清空并填真实资料
                    </button>
                  </div>
                )}
                <div className="atlas-field-group">
                  <h3>产品与品种</h3>
                  <div className="production-grid">{basic.slice(0, 3).map(field)}</div>
                </div>
                <div className="atlas-field-group">
                  <h3>产地与种植</h3>
                  <div className="production-grid">{basic.slice(3, 6).map(field)}</div>
                </div>
                <div className="atlas-field-group">
                  <h3>采收与批次</h3>
                  <div className="production-grid">{basic.slice(6).map(field)}</div>
                </div>
                <details className="production-details" open={demo || undefined}>
                  <summary>
                    <span>品质指标与认证</span>
                    <small>选填</small>
                    <ChevronDown size={16} />
                  </summary>
                  <div className="production-grid">
                    {quality.map(field)}
                    {field('certification')}
                    {facts.certification && field('certificate')}
                  </div>
                </details>
                <details className="production-details production-model-options">
                  <summary>
                    <span>文案风格</span>
                    <small>选填</small>
                    <ChevronDown size={16} />
                  </summary>
                  <label className="production-stack">
                    <span>补充表达要求（选填）</span>
                    <input
                      value={note}
                      maxLength={400}
                      onChange={(event) => setNote(event.target.value)}
                      placeholder="例如：语气朴实，口播用短句"
                    />
                  </label>
                </details>
              </section>
              <section
                className="production-panel production-output"
                aria-labelledby="production-output-title"
              >
                <div className="production-section-head">
                  <span className="production-section-icon">
                    <ListChecks size={19} />
                  </span>
                  <div>
                    <h2 id="production-output-title">选择文案用途</h2>
                    <p>按场景出稿，可多选。</p>
                  </div>
                  <span className="production-count">{kinds.length} / 5</span>
                </div>
                <div className="production-options">
                  {workflowIds.map((kind) => {
                    const Icon = workflowIcons[kind];
                    return (
                      <label key={kind} data-selected={kinds.includes(kind)}>
                        <span className="production-option-icon" aria-hidden="true">
                          <Icon size={16} />
                        </span>
                        <span className="production-option-copy">
                          <b>{workflows[kind].title}</b>
                          <small>{workflowHints[kind]}</small>
                        </span>
                        <input
                          type="checkbox"
                          checked={kinds.includes(kind)}
                          disabled={correcting}
                          onChange={(event) =>
                            setKinds(
                              event.target.checked
                                ? [...kinds, kind]
                                : kinds.filter((item) => item !== kind),
                            )
                          }
                        />
                      </label>
                    );
                  })}
                </div>
                <div className="production-submit">
                  <div className="production-submit-action">
                    <a className="production-mobile-count" href="#production-output-title">
                      已选 <strong>{kinds.length}</strong> 种 <ChevronDown size={13} />
                    </a>
                    <button className="btn primary" type="submit" disabled={!!busy}>
                      生成待审初稿 <ArrowRight size={17} />
                    </button>
                  </div>
                  {correcting && (
                    <button
                      type="button"
                      className="btn secondary"
                      onClick={() => {
                        setCorrecting(false);
                        setView('review');
                      }}
                    >
                      取消更正
                    </button>
                  )}
                  <p>
                    <ClipboardCheck size={14} /> DeepSeek 起草，人工复核后定稿
                  </p>
                </div>
              </section>
            </fieldset>
          </form>
        )}
        {pending && (
          <section
            ref={progressRef}
            className="production-panel atlas-generation"
            aria-label="起草进度"
          >
            <div className="production-result-head">
              <div>
                <span className="atlas-kicker">正在起草</span>
                <h2>
                  {facts.product} · {readyCount} / {progress.length} 份已完成
                </h2>
              </div>
              <button
                type="button"
                className="btn secondary"
                onClick={() => controller.current?.abort()}
              >
                停止起草
              </button>
            </div>
            <progress value={readyCount} max={progress.length} aria-label="已完成稿件数" />
            <div className="atlas-progress-list">
              {progress.map((row) => (
                <details
                  key={row.kind}
                  className="atlas-progress-row"
                  onToggle={(event) => {
                    if (row.status !== 'ready') event.currentTarget.open = false;
                  }}
                >
                  <summary>
                    <span>{workflows[row.kind].title}</span>
                    <small data-stage={row.status}>
                      {row.status === 'ready'
                        ? row.source === 'DeepSeek'
                          ? '已完成 · 可预览'
                          : '已使用模板 · 可预览'
                        : row.status === 'writing'
                          ? '起草中'
                          : '等待起草'}
                    </small>
                  </summary>
                  {row.body && <p>{row.body}</p>}
                </details>
              ))}
            </div>
          </section>
        )}
        {error && (
          <p role="alert" className="production-error">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="production-notice">
            {notice}
          </p>
        )}
        {view === 'review' && dossier && doc && !correcting && (
          <section className="production-panel production-dossier" aria-label="编辑与复核">
            <div className="proof-heading">
              <div>
                <h2>稿件校样</h2>
                <p>
                  {dossier.demo
                    ? '评审示例 · 虚构资料'
                    : `${dossier.facts.city} · ${dossier.facts.variety}`}
                </p>
              </div>
              <span className="proof-progress">
                {dossier.documents.filter((item) => isFinal(item, dossier.facts)).length} /{' '}
                {dossier.documents.length} 已定稿
              </span>
            </div>
            <label className="proof-mobile-choice production-stack">
              <span>当前稿件</span>
              <select
                value={doc.id}
                disabled={!!busy}
                onChange={(event) => {
                  const item = dossier.documents.find((entry) => entry.id === event.target.value);
                  if (item && (!dirty || window.confirm('放弃当前未保存的编辑？'))) selectDoc(item);
                }}
              >
                {dossier.documents.map((item) => (
                  <option key={item.id} value={item.id}>
                    {workflows[item.kind].title} ·{' '}
                    {isFinal(item, dossier.facts) ? '已定稿' : '待复核'}
                  </option>
                ))}
              </select>
            </label>
            <div className="atlas-review-switch" role="group" aria-label="选择移动审稿面板">
              <button
                type="button"
                className="btn secondary"
                aria-pressed={reviewPane === 'document'}
                onClick={() => setReviewPane('document')}
              >
                正文
              </button>
              <button
                type="button"
                className="btn secondary"
                aria-pressed={reviewPane === 'check'}
                onClick={() => setReviewPane('check')}
              >
                资料与核验
                {issues.length || factFindings.length
                  ? ` · ${issues.length + factFindings.length}`
                  : ''}
              </button>
            </div>
            <div className="production-review-grid" data-pane={reviewPane}>
              <nav className="atlas-manuscripts" aria-label="选择文案">
                <span className="atlas-kicker">稿件目录</span>
                {dossier.documents.map((item, index) => (
                  <button
                    type="button"
                    aria-pressed={item.id === doc.id}
                    key={item.id}
                    disabled={!!busy}
                    onClick={() => {
                      if (
                        item.id !== doc.id &&
                        (!dirty || window.confirm('放弃当前未保存的编辑？'))
                      )
                        selectDoc(item);
                    }}
                  >
                    <small>{String(index + 1).padStart(2, '0')}</small>
                    <span>
                      {workflows[item.kind].title}
                      <small data-final={isFinal(item, dossier.facts)}>
                        {isFinal(item, dossier.facts) ? '已定稿' : '待复核'}
                      </small>
                    </span>
                  </button>
                ))}
              </nav>
              <div className="production-editor proof-sheet">
                <header className="proof-sheet-header">
                  <div>
                    <span className="proof-version">
                      第 {doc.revisions.length} 版 ·{' '}
                      {dirty ? '修改未保存' : final ? '已定稿' : '待复核'}
                    </span>
                    <h3>{workflows[doc.kind].title}</h3>
                  </div>
                  <button
                    type="button"
                    className="btn secondary"
                    disabled={!!busy}
                    onClick={() => (writing ? setWriting(false) : editProof())}
                  >
                    {writing ? <FileText size={15} /> : <Pencil size={15} />}
                    {writing ? '查看校样' : '编辑正文'}
                  </button>
                </header>
                {source && (
                  <div className="atlas-source-note">
                    <span>{source === 'DeepSeek' ? 'DeepSeek 初稿' : source}</span>
                    {source !== 'DeepSeek' && (
                      <button
                        type="button"
                        className="text-link"
                        disabled={dirty || !!busy}
                        onClick={() => void regenerate()}
                      >
                        重试这一稿
                      </button>
                    )}
                  </div>
                )}
                {writing ? (
                  <label className="production-stack">
                    <span className="sr-only">编辑{workflows[doc.kind].title}</span>
                    <textarea
                      ref={editorRef}
                      value={draft}
                      maxLength={6000}
                      rows={12}
                      disabled={!!busy}
                      onChange={(event) => {
                        setDraft(event.target.value);
                        setConfirmed(false);
                      }}
                    />
                  </label>
                ) : (
                  <div className="proof-body" aria-label="稿件校样正文">
                    <ProofText body={draft} marks={marks} onEdit={editProof} />
                  </div>
                )}
                {dirty && (
                  <label className="production-stack proof-editor-name">
                    <span>修改人</span>
                    <input
                      ref={authorRef}
                      value={editor}
                      maxLength={60}
                      onChange={(event) => setEditor(event.target.value)}
                      placeholder="姓名或岗位"
                    />
                  </label>
                )}
              </div>
              <aside className="production-review proof-evidence" aria-label="资料与核验">
                <h3>
                  <ClipboardCheck size={17} /> 资料与核验
                </h3>
                <div className="proof-check">
                  <h4>
                    <ListChecks size={16} /> 规则检查
                  </h4>
                  {!issues.length && (
                    <p className="production-check-pass">
                      <Check size={15} /> 未发现已知风险话术，仍需核对事实。
                    </p>
                  )}
                  <ProofFindings body={draft} findings={findings} tone="risk" onEdit={editProof} />
                  <button
                    type="button"
                    className="text-link"
                    disabled={dirty || !!busy}
                    onClick={() =>
                      action(() => {
                        update(recordCheck(doc, dossier.facts, now()));
                        setNotice('已记录本次规则检查。');
                      })
                    }
                  >
                    记录检查结果
                  </button>
                  {factFindings.length > 0 && (
                    <h4 ref={factWarningRef} tabIndex={-1}>
                      待人工核对
                    </h4>
                  )}
                  <ProofFindings
                    body={draft}
                    findings={factFindings}
                    tone="fact"
                    onEdit={editProof}
                  />
                </div>
                {proofFacts.map(({ label, keys }) => (
                  <div className="proof-fact-group" key={label}>
                    <h4>{label}</h4>
                    <dl>
                      {keys.map((key) => (
                        <div key={key}>
                          <dt>{factLabels[key]}</dt>
                          <dd data-missing={!dossier.facts[key]?.trim()}>
                            {dossier.facts[key]?.trim() || '未填写'}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
                <button
                  type="button"
                  className="text-link proof-correct"
                  disabled={dirty || !!busy}
                  onClick={changeFacts}
                >
                  更正产品资料 <ArrowUpRight size={13} />
                </button>
                {reviewing && !final && (
                  <div className="proof-signoff">
                    <h4>经营主体复核</h4>
                    <div className="production-grid">
                      <label>
                        <span>复核人姓名</span>
                        <input
                          ref={reviewerRef}
                          value={reviewer}
                          maxLength={60}
                          onChange={(event) => {
                            setReviewer(event.target.value);
                            setConfirmed(false);
                          }}
                        />
                      </label>
                      <label>
                        <span>复核人身份</span>
                        <select
                          value={role}
                          onChange={(event) => {
                            setRole(event.target.value);
                            setConfirmed(false);
                          }}
                        >
                          {reviewerRoles.map((item) => (
                            <option key={item}>{item}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <label className="production-inline">
                      <input
                        type="checkbox"
                        checked={confirmed}
                        disabled={dirty || !!issues.length || !!busy}
                        onChange={(event) => setConfirmed(event.target.checked)}
                      />
                      我已核对资料与正文，有权代表经营主体确认这一版。
                    </label>
                    <details className="production-details">
                      <summary>退回修改</summary>
                      <label className="production-stack">
                        <span>退回原因</span>
                        <input
                          value={reason}
                          maxLength={300}
                          onChange={(event) => setReason(event.target.value)}
                        />
                      </label>
                      <button
                        type="button"
                        className="btn secondary"
                        disabled={!reviewer.trim() || !reason.trim() || dirty || !!busy}
                        onClick={() => finish('reject')}
                      >
                        确认退回
                      </button>
                    </details>
                  </div>
                )}
              </aside>
            </div>
            <div className="proof-actions">
              <p role="status">
                {dirty
                  ? '正文有未保存的修改。'
                  : final
                    ? `已由 ${doc.final?.name} 确认定稿`
                    : issues.length
                      ? `发现 ${issues.length} 类风险，请修改后定稿。`
                      : reviewing
                        ? '请填写复核人并确认本版。'
                        : factFindings.length
                          ? `有 ${factFindings.length} 类品质数值待核对。`
                          : '核对资料与正文后，由经营主体确认定稿。'}
              </p>
              {dirty ? (
                <button type="button" className="btn primary" disabled={!!busy} onClick={saveEdit}>
                  保存本次修改 <Check size={16} />
                </button>
              ) : final ? (
                <details className="proof-export">
                  <summary className="btn primary">
                    导出稿件 <ChevronDown size={15} />
                  </summary>
                  <div>
                    <button
                      type="button"
                      className="btn secondary"
                      disabled={!!busy}
                      onClick={() => exportDoc('Word')}
                    >
                      <FileDown size={16} /> 下载 Word
                    </button>
                    <button
                      type="button"
                      className="btn secondary"
                      disabled={!!busy}
                      onClick={() => exportDoc('PDF')}
                    >
                      <FileDown size={16} /> 打印／另存 PDF
                    </button>
                  </div>
                </details>
              ) : reviewing ? (
                <button
                  type="button"
                  className="btn primary"
                  disabled={!confirmed || !reviewer.trim() || !!issues.length || !!busy}
                  onClick={() => finish('approve')}
                >
                  确认定稿 <Check size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  className="btn primary"
                  disabled={!!busy}
                  onClick={firstRisk ? () => editProof(firstRisk.start, firstRisk.end) : openReview}
                >
                  {firstRisk ? '修改风险话术' : '人工复核'} <ArrowRight size={16} />
                </button>
              )}
            </div>
            <details className="production-details">
              <summary>调整生成要求并重写初稿</summary>
              <label className="production-stack">
                <span>本次补充要求</span>
                <input
                  value={revisionNote}
                  maxLength={400}
                  onChange={(event) => setRevisionNote(event.target.value)}
                />
              </label>
              <button
                className="btn secondary"
                type="button"
                disabled={dirty || !!busy}
                onClick={() => void regenerate()}
              >
                生成新版本，保留旧稿
              </button>
            </details>
            <details className="production-details">
              <summary>
                <History size={16} /> 历史版本与审核日志
              </summary>
              <h3>版本正文与生成指令</h3>
              {doc.revisions.length > 1 && (
                <details className="production-version">
                  <summary>对照最近两版</summary>
                  <div className="proof-compare">
                    {doc.revisions.slice(-2).map((revision, index) => (
                      <div key={index}>
                        <b>
                          第 {doc.revisions.length - 1 + index} 版 · {revision.actor}
                        </b>
                        <pre>{revision.body}</pre>
                      </div>
                    ))}
                  </div>
                </details>
              )}
              {[...doc.revisions].reverse().map((revision, index) => (
                <details key={doc.revisions.length - index} className="production-version">
                  <summary>
                    第 {doc.revisions.length - index} 版 ·{' '}
                    {revision.type === 'edit' ? '人工修改' : '初稿'} · {revision.actor} ·{' '}
                    {date(revision.at)}
                  </summary>
                  <pre>{revision.body}</pre>
                  {revision.prompt && (
                    <>
                      <b>
                        生成指令 v{revision.prompt.version} · {revision.prompt.policy}
                      </b>
                      <pre>{revision.prompt.text}</pre>
                    </>
                  )}
                </details>
              ))}
              <h3>操作与审核日志</h3>
              <ol className="production-audit">
                {[...doc.audit].reverse().map((entry, index) => (
                  <li key={doc.audit.length - index}>
                    <b>
                      {entry.action} · 第 {entry.revision} 版
                    </b>
                    <small>{date(entry.at)}</small>
                    <p>{entry.detail}</p>
                  </li>
                ))}
              </ol>
            </details>
          </section>
        )}
        {view === 'history' && (
          <section className="production-panel atlas-history">
            <div className="production-result-head">
              <div>
                <h2>
                  <History size={19} /> 任务档案
                </h2>
                <p>仅保存在本浏览器，刷新后仍可查看。</p>
              </div>
              <div className="atlas-case-filters">
                <label className="production-stack">
                  <span>查找任务</span>
                  <input
                    type="search"
                    value={historySearch}
                    onChange={(event) => setHistorySearch(event.target.value)}
                    placeholder="产品、城市或批次"
                  />
                </label>
                <label className="production-stack">
                  <span>排序</span>
                  <select
                    value={historyOrder}
                    onChange={(event) => setHistoryOrder(event.target.value)}
                  >
                    <option value="recent">最新创建</option>
                    <option value="pending">待复核优先</option>
                    <option value="name">产品名称</option>
                  </select>
                </label>
              </div>
            </div>
            {matchedHistory.length ? (
              <ul className="production-history">
                {matchedHistory.map((entry) => {
                  const completed = entry.documents.filter((item) =>
                    isFinal(item, entry.facts),
                  ).length;
                  return (
                    <li key={entry.id}>
                      <button
                        type="button"
                        className="atlas-history-row"
                        disabled={!!busy}
                        onClick={() => openTask(entry)}
                      >
                        <FileText size={18} />
                        <span>
                          <b>{entry.facts.product}</b>
                          <small>
                            {entry.demo ? '评审示例 · ' : ''}
                            {entry.facts.city} · {date(entry.created)}
                          </small>
                        </span>
                        <span>
                          {completed} / {entry.documents.length} 已定稿
                        </span>
                        <ArrowRight size={17} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="atlas-empty">
                {records.length
                  ? '没有匹配的任务，换个关键词试试。'
                  : '还没有本机任务。新建任务或载入评审示例即可开始。'}
              </p>
            )}
          </section>
        )}
        {view === 'form' && !pending && (
          <details className="production-panel production-scope">
            <summary>
              使用边界与评审目标 <ArrowDown size={15} />
            </summary>
            <p>
              AI
              整理资料、批量起草、润色和排版。农户、合作社管理员或受托运营人员负责填报、核验、修正和定稿。本机复核为流程留痕，不代表实名签章。
            </p>
            <p>
              面向山东初级生鲜及简单初加工产品，只辅助撰写与检查文案。不出具检测报告、不替代专业质检，不预测产量或行情。
            </p>
            <p>
              <b>待验证目标：</b>以相同任务对比人工写作，希望总用时减少
              ≥75%、最终稿的违规风险发生率相对降低 ≥80%，并减少外包支出。当前无实测结论。
            </p>
          </details>
        )}
      </div>
      {printRecord && (
        <article ref={printRef} className="production-print">
          <h1>{printRecord.title}</h1>
          <div>{printRecord.body}</div>
          <footer>{printRecord.footer}</footer>
        </article>
      )}
    </>
  );
}
