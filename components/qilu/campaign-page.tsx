'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Sparkles, Check, Play, LoaderCircle } from 'lucide-react';
import { useWorkspace } from '@/stores/workspace';
import { platforms } from '@/features/catalog';
import { FlowPanel, PageHeading, PlatformBadge, EmptyCampaign, ExportButton } from './shared';
import { runAgent } from '@/agent/orchestrator';
import type { FlowEvent } from '@/types/domain';
import { toast } from 'sonner';
export default function CampaignPage({ id }: { id: string }) {
  const { getCampaign, saveCampaign, connections, ready } = useWorkspace();
  const campaign = getCampaign(id);
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [events, setEvents] = useState<FlowEvent[]>([]);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);
  if (!ready) return <div className="loading-state">正在读取本地项目…</div>;
  if (!campaign) return <EmptyCampaign />;
  const score = Math.round(
    campaign.platforms.reduce((sum, p) => sum + (campaign.evaluations[p]?.score || 0), 0) /
      campaign.platforms.length,
  );
  async function replay() {
    if (!campaign) return;
    setBusy(true);
    setEvents([]);
    abort.current = new AbortController();
    try {
      const result = await runAgent({
        brief: campaign.brief,
        product: campaign.product,
        platforms: campaign.platforms,
        connections,
        onEvent: (e) => setEvents((prev) => [...prev, e]),
        signal: abort.current.signal,
      });
      saveCampaign({ ...result, id: campaign.id });
      toast.success('已完成适配、评价与一轮自主优化');
    } catch {
      toast.info('任务已取消或未完成，原内容已保留');
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeading
        eyebrow="ONE PRODUCT. DISTINCT EXPRESSIONS."
        title={campaign.product.name + ' · 传播适配画布'}
        description="让同一份产品价值，在不同平台找到恰当的表达。"
        action={<ExportButton campaign={campaign} />}
      />
      <div className="campaign-meta">
        <span className="demo-tag">
          {campaign.mode === 'demo'
            ? 'DEMO / 示例数据'
            : campaign.mode === 'mixed'
              ? '模型 + 示例降级'
              : 'AI 模型生成'}
        </span>
        <span>{campaign.product.origin}</span>
        <span>{campaign.platforms.length} 个传播平台</span>
        <span>PAI 规则 v1</span>
      </div>
      <div className="campaign-layout">
        <section>
          <div className="platform-canvas">
            <div className="canvas-grid" />
            <div className="canvas-head">
              <span>PLATFORM ADAPTATION CANVAS</span>
              <span>
                <i className="status-dot" /> {busy ? '智能体执行中' : '点击节点，进入平台工作区'}
              </span>
            </div>
            <svg
              className="canvas-lines"
              viewBox="0 0 800 540"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {[
                'M400 260 C250 260 300 130 140 130',
                'M400 260 C550 260 500 130 660 130',
                'M400 260 C250 260 300 410 140 410',
                'M400 260 C550 260 500 410 660 410',
              ]
                .slice(0, campaign.platforms.length)
                .map((path) => (
                  <g key={path}>
                    <path d={path} />
                    <path className="flow-line" d={path} />
                  </g>
                ))}
            </svg>
            <div className="canvas-core">
              <div className="core-image">
                {campaign.product.id === 'yantai-apple' ? (
                  <img src="/yantai-apples.jpg" alt="烟台苹果 AI 示例图" />
                ) : (
                  <span style={{ color: campaign.product.accent }}>
                    {campaign.product.name.slice(-1)}
                  </span>
                )}
              </div>
              <strong>{campaign.product.name}</strong>
              <span>PRODUCT INTELLIGENCE</span>
              <small>1 份素材 → {campaign.platforms.length} 种表达</small>
            </div>
            {campaign.platforms.map((p, i) => (
              <Link key={p} href={`/platform/${id}/${p}`} className={'canvas-node node-' + i}>
                <div>
                  <PlatformBadge platform={p} />
                  <strong>{platforms[p].name}</strong>
                  <ArrowUpRight size={14} />
                </div>
                <p>{platforms[p].format}</p>
                <div className="node-score">
                  <span>
                    PAI <b>{campaign.evaluations[p]?.score}</b>
                  </span>
                  <small>{campaign.revisions[p]?.length ? '已优化' : '待优化'}</small>
                </div>
              </Link>
            ))}
            <div className="canvas-bottom">
              <span>CAPABILITY ROUTER</span>
              <span>理解 → 适配 → 生成 → 评价 → 优化</span>
            </div>
          </div>
          <div className="campaign-summary">
            <div>
              <small>平均适配指数</small>
              <strong>
                {score}
                <span>/ 100</span>
              </strong>
            </div>
            <div>
              <small>内容已准备</small>
              <strong>
                {campaign.platforms.length}
                <span>平台</span>
              </strong>
            </div>
            <div>
              <small>下一步</small>
              <p>
                {campaign.revisions[campaign.platforms[0]]?.length
                  ? '审核内容，完成你最后的创作判断。'
                  : '运行 Agent，观看完整自主优化过程。'}
              </p>
            </div>
            <button className="btn primary" disabled={busy} onClick={() => void replay()}>
              {busy ? <LoaderCircle size={15} className="spin" /> : <Play size={14} />}{' '}
              {busy ? '正在执行…' : '运行 Agent 演示'}
            </button>
          </div>
          <div className="review-banner">
            <Check size={17} />
            <div>
              <strong>好内容的最后一步，由你决定。</strong>
              <p>示例素材与 AI 内容需核实产地、规格与资质；不会自动发布到外部平台。</p>
            </div>
            <button
              className="text-link"
              onClick={() => {
                saveCampaign({ ...campaign, reviewed: !campaign.reviewed });
                toast.success(
                  campaign.reviewed ? '已撤回审核标记' : '已标记人工审核；请确保信息真实',
                );
              }}
            >
              {campaign.reviewed ? '已审核 · 撤回' : '标记已审核'} →
            </button>
          </div>
        </section>
        {busy || events.length ? (
          <FlowPanel events={events} busy={busy} />
        ) : (
          <aside className="campaign-insights">
            <div className="section-label">
              ADAPTATION NOTES <Sparkles size={13} />
            </div>
            <h3>
              不同平台，
              <br />
              不同的沟通方式。
            </h3>
            <p>保留产品核心，重构表达方式。每个平台的内容都有自己的任务。</p>
            {campaign.platforms.map((p, i) => (
              <button key={p} onClick={() => router.push(`/platform/${id}/${p}`)}>
                <span>0{i + 1}</span>
                <div>
                  <strong>{platforms[p].name}</strong>
                  <p>{platforms[p].focus}</p>
                </div>
                <ArrowUpRight size={13} />
              </button>
            ))}
            <div className="insights-foot">
              PAI 是可解释的原型辅助指标，
              <br />
              不代表真实传播效果或行业标准。
              <Link href={'/evaluation?campaign=' + id}>查看评价依据 →</Link>
            </div>
          </aside>
        )}
      </div>
    </>
  );
}
