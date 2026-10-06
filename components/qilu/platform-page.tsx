'use client';
import { useState, useEffect, useRef } from 'react';
import Link from '@/components/qilu/link';
import {
  Sparkles,
  Copy,
  Check,
  ArrowUpRight,
  Image as ImageIcon,
  Video,
  RefreshCw,
  LoaderCircle,
  FileText,
} from 'lucide-react';
import { toast } from 'sonner';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useWorkspace } from '@/stores/workspace';
import { platforms, platformIds } from '@/features/catalog';
import { evaluate } from '@/features/evaluation';
import { generateContent } from '@/agent/orchestrator';
import { contentText } from '@/features/content';
import { BackLink, EmptyCampaign, PlatformBadge, ScoreOrb, downloadFile } from './shared';
import type { Content, PlatformId } from '@/types/domain';
function Editor({
  label,
  value,
  onChange,
  large = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  large?: boolean;
}) {
  return (
    <label className="editor-field">
      <span>
        {label}
        <small>{value.length} 字</small>
      </span>
      {large ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={10} />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}
export default function PlatformPage({
  campaignId,
  platform,
}: {
  campaignId: string;
  platform: string;
}) {
  const { getCampaign, saveCampaign, connections, ready } = useWorkspace();
  const campaign = getCampaign(campaignId);
  const id = platform as PlatformId;
  const [busy, setBusy] = useState(false);
  const [promptOpen, setPromptOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);
  if (!ready) return <div className="loading-state">正在读取平台内容…</div>;
  if (!campaign || !platformIds.includes(id) || !campaign.contents[id]) return <EmptyCampaign />;
  const content = campaign.contents[id]!;
  const evaluation = evaluate(content);
  const info = platforms[id];
  function update(patch: Partial<Content>) {
    if (!campaign) return;
    const next = { ...content, ...patch };
    saveCampaign({
      ...campaign,
      reviewed: false,
      contents: { ...campaign.contents, [id]: next },
      evaluations: { ...campaign.evaluations, [id]: evaluate(next) },
    });
  }
  async function optimize() {
    if (!campaign) return;
    setBusy(true);
    abort.current = new AbortController();
    try {
      const result = await generateContent(
        campaign.product,
        id,
        campaign.brief,
        connections,
        abort.current.signal,
        content,
      );
      const next = result.content;
      const after = evaluate(next);
      saveCampaign({
        ...campaign,
        reviewed: false,
        mode: result.source === 'live' || campaign.mode !== 'demo' ? 'mixed' : 'demo',
        contents: { ...campaign.contents, [id]: next },
        evaluations: { ...campaign.evaluations, [id]: after },
        revisions: {
          ...campaign.revisions,
          [id]: [
            ...(campaign.revisions[id] || []),
            {
              before: content,
              after: next,
              beforeScore: evaluation.score,
              afterScore: after.score,
              reason:
                evaluation.dimensions
                  .filter((d) => d.score < 85)
                  .map((d) => d.suggestion)
                  .join('；') || '调整表达并重新评价；评分可能保持不变。',
              at: new Date().toISOString(),
            },
          ],
        },
      });
      toast.success(
        result.source === 'live'
          ? '模型优化完成，已重新评价'
          : 'Demo 优化完成：应用平台模板并重新评价',
      );
      setHistoryOpen(true);
    } catch {
      toast.error('优化未完成，原文已保留，可重试');
    } finally {
      setBusy(false);
    }
  }
  const videoFormat =
    id === 'bilibili'
      ? '3 分钟横屏视频，16:9'
      : id === 'kuaishou'
        ? '30 秒竖屏视频，9:16'
        : '15 秒竖屏视频，9:16';
  const videoPrompt = `${videoFormat}。${content.body}\n${content.shots.map((s) => `${s.time}：${s.visual}；镜头：${s.camera}；旁白：${s.voice}`).join('\n')}\n行动引导：${content.cta}\n不添加虚构认证或广告承诺，生成后标注 AI 创作。`;
  return (
    <>
      <BackLink href={'/campaign/' + campaignId} label={campaign.product.name + ' / 传播项目'} />
      <div className="platform-heading">
        <PlatformBadge platform={id} large />
        <div>
          <h1>
            {info.name} <span>{info.format}</span>
          </h1>
          <p>
            {campaign.product.name} · {campaign.mode === 'demo' ? 'Demo 示例内容' : 'AI 辅助内容'} ·
            自动保存至本设备
          </p>
        </div>
        <button
          className="btn secondary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(contentText(content));
              toast.success('内容已复制');
            } catch {
              toast.error('剪贴板不可用，请使用导出按钮');
            }
          }}
        >
          <Copy size={13} />
          复制内容
        </button>
      </div>
      <div className="platform-tabs">
        {campaign.platforms.map((p) => (
          <Link className={p === id ? 'active' : ''} href={`/platform/${campaignId}/${p}`} key={p}>
            <PlatformBadge platform={p} />
            {platforms[p].name}
          </Link>
        ))}
      </div>
      <div className="platform-workspace">
        <div className="content-column">
          <div className="strategy-strip">
            <div>
              <small>目标用户</small>
              <p>{content.audience}</p>
            </div>
            <div>
              <small>传播角度</small>
              <p>{content.angle}</p>
            </div>
            <div>
              <small>语言风格</small>
              <p>{content.style}</p>
            </div>
          </div>
          <Tabs defaultValue="content">
            <TabsList className="q-tabs" variant="line">
              <TabsTrigger value="content">
                {['douyin', 'kuaishou', 'bilibili'].includes(id) ? '脚本与分镜' : '内容编辑'}
              </TabsTrigger>
              <TabsTrigger value="visual">
                {['douyin', 'kuaishou', 'bilibili'].includes(id) ? '视频创作方案' : '视觉创作方案'}
              </TabsTrigger>
              <TabsTrigger value="facts">事实复核</TabsTrigger>
            </TabsList>
            <TabsContent value="content">
              <div className="editor-panel">
                <div className="section-label">
                  <span>
                    {['douyin', 'kuaishou', 'bilibili'].includes(id)
                      ? 'SCRIPT & STORYBOARD'
                      : 'CONTENT EDITOR'}
                  </span>
                  <span>
                    <Check size={11} className="inline-icon" />
                    即时保存
                  </span>
                </div>
                <Editor
                  label={id === 'taobao' ? '商品标题' : '标题'}
                  value={content.title}
                  onChange={(v) => update({ title: v })}
                />
                {['douyin', 'kuaishou', 'bilibili'].includes(id) && (
                  <Editor
                    label="开场问题"
                    value={content.hook}
                    onChange={(v) => update({ hook: v })}
                  />
                )}
                <Editor
                  label={
                    id === 'wechat'
                      ? '品牌故事与长文'
                      : id === 'taobao'
                        ? '卖点 / 参数 / 信任信息'
                        : ['douyin', 'kuaishou', 'bilibili'].includes(id)
                          ? '视频创意'
                          : '话题正文'
                  }
                  value={content.body}
                  onChange={(v) => update({ body: v })}
                  large
                />
                {['douyin', 'kuaishou', 'bilibili'].includes(id) ? (
                  <div className="shot-editor">
                    <div className="section-label">
                      {id === 'bilibili'
                        ? '3 分钟分镜'
                        : id === 'kuaishou'
                          ? '30 秒分镜'
                          : '15 秒分镜'}{' '}
                      <span>{content.shots.length} 个镜头</span>
                    </div>
                    {content.shots.map((shot, i) => (
                      <div className="shot-card" key={i}>
                        <div>
                          <span className="shot-index">SHOT {String(i + 1).padStart(2, '0')}</span>
                          <input
                            aria-label={'镜头' + (i + 1) + '时间'}
                            value={shot.time}
                            onChange={(e) =>
                              update({
                                shots: content.shots.map((s, n) =>
                                  n === i ? { ...s, time: e.target.value } : s,
                                ),
                              })
                            }
                          />
                        </div>
                        {(['visual', 'voice', 'camera'] as const).map((field, n) => (
                          <label key={field}>
                            <span>{['画面', '旁白', '镜头运动'][n]}</span>
                            <textarea
                              rows={2}
                              value={shot[field]}
                              onChange={(e) =>
                                update({
                                  shots: content.shots.map((s, index) =>
                                    index === i ? { ...s, [field]: e.target.value } : s,
                                  ),
                                })
                              }
                            />
                          </label>
                        ))}
                      </div>
                    ))}
                    <button
                      className="text-link"
                      onClick={() =>
                        update({
                          shots: [
                            ...content.shots,
                            {
                              time: '12–15s',
                              visual: '新镜头',
                              voice: '请填写旁白',
                              camera: '固定镜头',
                            },
                          ],
                        })
                      }
                    >
                      + 添加镜头
                    </button>
                  </div>
                ) : id === 'weibo' ? (
                  <Editor
                    label="Hashtag · 用逗号分隔"
                    value={content.tags.join(', ')}
                    onChange={(v) =>
                      update({
                        tags: v
                          .split(/[,，]/)
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                ) : null}
                <Editor
                  label="CTA · 行动引导"
                  value={content.cta}
                  onChange={(v) => update({ cta: v })}
                />
                <button
                  className="btn secondary"
                  onClick={() =>
                    downloadFile(`${campaign.product.name}-${info.name}.md`, contentText(content))
                  }
                >
                  <FileText size={13} />
                  导出当前平台内容
                </button>
              </div>
            </TabsContent>
            <TabsContent value="visual">
              <div className="visual-plan">
                <div className="section-label">
                  CREATIVE DIRECTION <span>能力感知 · 智能降级</span>
                </div>
                {['douyin', 'kuaishou', 'bilibili'].includes(id) ? (
                  <div className="video-placeholder">
                    <Video size={36} />
                    <h3>画面未生成，创意已就绪。</h3>
                    <p>提供本平台脚本与视频 Prompt，可导出后交给视频工具制作。</p>
                    <button
                      className="btn primary"
                      onClick={() => {
                        downloadFile('video-prompt.txt', videoPrompt, 'text/plain');
                        toast.success('完整视频 Prompt 已导出');
                      }}
                    >
                      生成视频完整 Prompt <ArrowUpRight size={14} />
                    </button>
                  </div>
                ) : (
                  <div className="visual-preview">
                    {campaign.product.id === 'yantai-apple' ? (
                      <img src="/yantai-apples.jpg" alt="AI 创作的苹果示例封面" />
                    ) : (
                      <div
                        className="product-art"
                        style={{ '--aura': campaign.product.accent } as React.CSSProperties}
                      >
                        {campaign.product.name.slice(-1)}
                      </div>
                    )}
                    <span>AI 示例图片 · 非真实产品实拍</span>
                  </div>
                )}
                {['douyin', 'kuaishou', 'bilibili'].includes(id) ? (
                  <div className="editor-field">
                    <span>视频创作 Prompt · 随脚本同步</span>
                    <textarea readOnly aria-label="视频创作 Prompt" value={videoPrompt} rows={12} />
                  </div>
                ) : (
                  <Editor
                    label="图片创作 Prompt"
                    value={content.imagePrompt}
                    onChange={(v) => update({ imagePrompt: v })}
                    large
                  />
                )}
                <div className="button-row">
                  <Link
                    href={'/studio?campaign=' + campaignId + '&platform=' + id}
                    className="btn primary"
                  >
                    <ImageIcon size={14} />
                    前往创意工作室
                  </Link>
                  <Link href="/models" className="btn secondary">
                    添加媒体能力 <ArrowUpRight size={13} />
                  </Link>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="facts">
              <div className="editor-panel">
                <h3>可信传播，从真实信息开始。</h3>
                <Editor
                  label="事实依据与待核实信息"
                  value={content.proof}
                  onChange={(v) => update({ proof: v })}
                  large
                />
                {campaign.product.facts.map((f) => (
                  <p className="fact-row" key={f}>
                    <Check size={12} />
                    {f}
                  </p>
                ))}
                <p className="disclaimer">
                  不虚构产地证明、认证、功效或销量。AI 不代替用户对事实的核验。
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </div>
        <aside className="platform-preview">
          <div className="preview-card">
            <div className="section-label">
              PLATFORM PREVIEW <span>内容示意</span>
            </div>
            <div className="phone-preview">
              <div className="phone-top">
                <span>齐鲁好物</span>
                <span>···</span>
              </div>
              {campaign.product.id === 'yantai-apple' ? (
                <img src="/yantai-apples.jpg" alt="苹果 AI 示例图" />
              ) : (
                <div
                  className="product-art"
                  style={{ '--aura': campaign.product.accent } as React.CSSProperties}
                >
                  {campaign.product.name.slice(-1)}
                </div>
              )}
              <div className="phone-copy">
                <small>
                  {['douyin', 'kuaishou', 'bilibili'].includes(id)
                    ? `00:00 / ${id === 'bilibili' ? '03:00' : id === 'kuaishou' ? '00:30' : '00:15'} · 脚本预览`
                    : 'AI 示例素材'}
                </small>
                <strong>{content.title}</strong>
                <p>
                  {['douyin', 'kuaishou', 'bilibili'].includes(id)
                    ? content.hook
                    : content.body.slice(0, 110)}
                </p>
                <span>{content.tags.map((t) => '#' + t).join(' ')}</span>
              </div>
            </div>
          </div>
          <div className="platform-score">
            <ScoreOrb score={evaluation.score} />
            <p>
              {evaluation.score < 85
                ? '还有提升空间，让 Agent 再想一步。'
                : '达到原型适配目标，仍需人工审核。'}
            </p>
            <button className="btn primary" disabled={busy} onClick={() => void optimize()}>
              {busy ? <LoaderCircle className="spin" size={14} /> : <Sparkles size={14} />}{' '}
              {busy ? '正在自主优化…' : 'Agent 自主优化'}
            </button>
            <button className="text-link" onClick={() => setHistoryOpen(true)}>
              查看优化过程 →
            </button>
          </div>
          <button className="prompt-link" onClick={() => setPromptOpen(true)}>
            查看图片 Prompt <ArrowUpRight size={13} />
          </button>
        </aside>
      </div>
      <Dialog open={promptOpen} onOpenChange={setPromptOpen}>
        <DialogContent className="q-dialog">
          <DialogTitle>视觉创作 Prompt</DialogTitle>
          <DialogDescription>未连接图片模型时，使用此方案继续制作。</DialogDescription>
          <p className="prompt-box">{content.imagePrompt}</p>
          <Link
            onClick={() => setPromptOpen(false)}
            href={'/studio?campaign=' + campaignId + '&platform=' + id}
            className="btn primary"
          >
            修改风格 / 生成图片 <ArrowUpRight size={14} />
          </Link>
        </DialogContent>
      </Dialog>
      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent className="q-dialog history-dialog">
          <DialogTitle>Reflection · 每次优化都有依据</DialogTitle>
          <DialogDescription>
            评分由相同规则重新计算，不保证每次提升。历史保存在本设备。
          </DialogDescription>
          {(campaign.revisions[id] || []).length ? (
            campaign.revisions[id]!.slice(-3)
              .reverse()
              .map((rev, i) => (
                <div className="revision" key={i}>
                  <div>
                    <strong>{rev.beforeScore}</strong>
                    <span>→</span>
                    <strong>{rev.afterScore}</strong>
                    <small>内容适配检查</small>
                  </div>
                  <p>{rev.reason}</p>
                  <div className="before-after">
                    <div>
                      <small>优化前</small>
                      <p>{rev.before.title}</p>
                    </div>
                    <div>
                      <small>优化后</small>
                      <p>{rev.after.title}</p>
                    </div>
                  </div>
                </div>
              ))
          ) : (
            <div className="empty-history">
              <RefreshCw size={25} />
              <p>还没有优化记录。点击“Agent 自主优化”开始。</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
