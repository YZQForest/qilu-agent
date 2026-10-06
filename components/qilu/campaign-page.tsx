'use client';
import Link from '@/components/qilu/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Play, LoaderCircle } from 'lucide-react';
import { useWorkspace } from '@/stores/workspace';
import { platforms } from '@/features/catalog';
import { FlowPanel, PageHeading, PlatformBadge, EmptyCampaign, ExportButton } from './shared';
import { runAgent } from '@/agent/orchestrator';
import { evaluate } from '@/features/evaluation';
import type { FlowEvent } from '@/types/domain';
import { toast } from 'sonner';
export default function CampaignPage({ id }: { id: string }) {
  const { getCampaign, saveCampaign, connections, ready } = useWorkspace();
  const campaign = getCampaign(id);
  const [busy, setBusy] = useState(false);
  const [events, setEvents] = useState<FlowEvent[]>([]);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);
  if (!ready) return <div className="loading-state">正在读取本地项目…</div>;
  if (!campaign) return <EmptyCampaign />;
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
      toast.success('内容已生成，并完成一次检查和修改');
    } catch {
      toast.info('任务已取消或未完成，原内容已保留');
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeading
        eyebrow="PRODUCT / PLATFORM WORKSPACE"
        title={campaign.product.name + ' · 传播项目'}
        description="先核对产品资料，再进入各平台编辑。"
        action={<ExportButton campaign={campaign} />}
      />
      <div className="campaign-meta">
        <span className="demo-tag">
          {campaign.mode === 'demo'
            ? '示例内容'
            : campaign.mode === 'mixed'
              ? '模型内容 + 示例降级'
              : '模型生成内容'}
        </span>
        <span>{campaign.product.origin}</span>
        <span>{campaign.platforms.length} 个平台</span>
        <Link href={'/evaluation?campaign=' + id}>检查内容与风险 ↗</Link>
      </div>
      <div className="campaign-layout">
        <section>
          <div className="product-dossier">
            <div className="dossier-art">
              {campaign.product.id === 'yantai-apple' ? (
                <img src="/yantai-apples.jpg" alt="苹果 AI 示例视觉，非实物照片" />
              ) : (
                <span style={{ color: campaign.product.accent }}>
                  {campaign.product.name.slice(-1)}
                </span>
              )}
            </div>
            <div>
              <span className="section-label">产品资料</span>
              <h2>{campaign.product.name}</h2>
              <p>{campaign.brief}</p>
              <ul>
                {campaign.product.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="project-platform-grid">
            {campaign.platforms.map((p) => {
              const result = evaluate(campaign.contents[p]!);
              return (
                <Link key={p} href={`/platform/${id}/${p}`} className="project-platform">
                  <div>
                    <PlatformBadge platform={p} />
                    <h3>{platforms[p].name}</h3>
                    <ArrowUpRight size={16} />
                  </div>
                  <p>{platforms[p].format}</p>
                  <span>
                    {result.score >= 85 ? '结构基本齐全' : '结构有待补全'} <b>{result.score}/100</b>
                  </span>
                  <small>{platforms[p].focus}</small>
                </Link>
              );
            })}
          </div>
          <div className="project-actions">
            <div>
              <h3>重新生成这个项目</h3>
              <p>未连接 AI 时生成示例；已连接时使用你的 AI 服务。完成后会更新这份项目。</p>
            </div>
            <button className="btn primary" disabled={busy} onClick={() => void replay()}>
              {busy ? <LoaderCircle size={15} className="spin" /> : <Play size={14} />}{' '}
              {busy ? '正在执行…' : '重新生成内容'}
            </button>
            {busy && (
              <button className="btn secondary" onClick={() => abort.current?.abort()}>
                取消任务
              </button>
            )}
          </div>
          <div className="review-banner">
            <Check size={17} />
            <div>
              <strong>发布前，核实真实信息。</strong>
              <p>确认产地、规格、资质与图片来源。本项目不会自动发布到外部平台。</p>
            </div>
            <button
              className="text-link"
              onClick={() => {
                saveCampaign({ ...campaign, reviewed: !campaign.reviewed });
                toast.success(campaign.reviewed ? '已撤回审核标记' : '已标记人工审核');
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
            <span className="section-label">接下来</span>
            <h3>
              从一份资料，
              <br />
              进入具体的表达。
            </h3>
            <p>每个平台先说明沟通任务，再提供编辑、检查与素材方案。</p>
            {campaign.platforms.map((p, i) => (
              <Link className="insight-link" key={p} href={`/platform/${id}/${p}`}>
                <span>0{i + 1}</span>
                <div>
                  <strong>{platforms[p].name}</strong>
                  <p>{platforms[p].focus}</p>
                </div>
                <ArrowUpRight size={13} />
              </Link>
            ))}
            <div className="insights-foot">
              检查分数只衡量文本规则，不代表曝光、销量或行业标准。
              <Link href={'/evaluation?campaign=' + id}>查看问题与依据 →</Link>
            </div>
          </aside>
        )}
      </div>
    </>
  );
}
