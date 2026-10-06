'use client';
import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from '@/components/qilu/link';
import {
  Image as ImageIcon,
  Type,
  Video,
  FolderOpen,
  Sparkles,
  Download,
  ArrowUpRight,
  LoaderCircle,
  Check,
} from 'lucide-react';
import { toast } from 'sonner';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { PageHeading, downloadFile } from './shared';
import { useWorkspace } from '@/stores/workspace';
import { routeCapability } from '@/ai/router';
import { createContent } from '@/features/content';
import { generateContent } from '@/agent/orchestrator';
import { evaluate } from '@/features/evaluation';
import type { PlatformId } from '@/types/domain';
const styles = ['自然原产地', '清新生活', '高端礼赠', '电商产品', '国风齐鲁', 'AI 推荐'];
export default function StudioPage() {
  const params = useSearchParams();
  const { getCampaign, connections, materials, saveCampaign } = useWorkspace();
  const campaign =
    getCampaign(params.get('campaign') || 'yantai-apple') || getCampaign('yantai-apple')!;
  const requested = params.get('platform') as PlatformId;
  const platform = campaign.platforms.includes(requested) ? requested : campaign.platforms[0];
  const content = campaign.contents[platform]!;
  const [style, setStyle] = useState('清新生活');
  const [prompt, setPrompt] = useState(content.imagePrompt);
  const [image, setImage] = useState<string | undefined>();
  const [resultSource, setResultSource] = useState<'live' | 'fallback'>('fallback');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);
  async function createImage() {
    setBusy(true);
    setMessage('');
    abort.current = new AbortController();
    try {
      const result = await routeCapability(
        {
          capability: 'IMAGE_GENERATION',
          prompt: `${style}风格。${prompt}`,
          signal: abort.current.signal,
        },
        connections,
        () =>
          `${style}风格。${prompt}\n构图：主体居中偏下，顶部 20% 留白；自然侧光；保留产品真实纹理。不得添加未授权品牌、产地认证或功效文字。`,
      );
      setImage(result.image);
      setResultSource(result.source);
      setMessage(
        result.source === 'live'
          ? '图片已由连接的服务生成，请人工检查后使用。'
          : connections.some((connection) => connection.capabilities.includes('IMAGE_GENERATION'))
            ? result.reason || '图片 AI 暂不可用，已保留制作说明。'
            : '尚未连接图片 AI，已生成可修改的图片制作说明。',
      );
      if (result.source === 'fallback') setPrompt(result.text);
      toast.success(result.source === 'live' ? '图片生成完成' : '图片创作说明已准备好');
    } catch {
      setMessage('图片未生成成功，制作说明与原始素材已保留，可以重试。');
    } finally {
      setBusy(false);
    }
  }
  async function createText() {
    setBusy(true);
    abort.current = new AbortController();
    try {
      const result = await generateContent(
        campaign.product,
        platform,
        campaign.brief,
        connections,
        abort.current.signal,
        content,
      );
      saveCampaign({
        ...campaign,
        reviewed: false,
        contents: { ...campaign.contents, [platform]: result.content },
        evaluations: { ...campaign.evaluations, [platform]: evaluate(result.content) },
        mode: result.source === 'live' || campaign.mode !== 'demo' ? 'mixed' : 'demo',
      });
      toast.success(result.source === 'live' ? '文本已更新到平台工作区' : '示例文案已更新');
    } catch {
      toast.error('生成失败，请重试');
    } finally {
      setBusy(false);
    }
  }
  const videoPlatform = ['douyin', 'kuaishou', 'bilibili'].includes(platform) ? platform : 'douyin';
  const videoContent =
    campaign.contents[videoPlatform] || createContent(campaign.product, videoPlatform);
  const videoFormat =
    videoPlatform === 'bilibili'
      ? '3 分钟，16:9 横屏'
      : videoPlatform === 'kuaishou'
        ? '30 秒，9:16 竖屏'
        : '15 秒，9:16 竖屏';
  const videoPrompt = `产品：${campaign.product.name}\n${videoFormat}，${style}风格。\n开头吸引人的一句话：${videoContent.hook}\n分镜：\n${videoContent.shots.map((s) => `${s.time} ${s.visual}\n旁白：${s.voice}\n镜头运动：${s.camera}`).join('\n\n') || '00–03s 场景提问；03–07s 产品特写；07–12s 使用场景；12–15s 评论互动。'}\n希望读者下一步做什么：${videoContent.cta}\n不虚构认证、地理标志、功效或真实用户体验。AI 视频发布前应标识。`;
  return (
    <>
      <PageHeading
        eyebrow="写文案 · 做配图 · 准备视频"
        title="创意工作室"
        description={`为${campaign.product.name}，寻找更合适的视觉与表达。`}
        action={
          <Link className="btn secondary" href={'/campaign/' + campaign.id}>
            返回项目 <ArrowUpRight size={14} />
          </Link>
        }
      />
      <Tabs defaultValue={params.get('tab') || 'image'}>
        <TabsList className="q-tabs studio-tabs" variant="line">
          <TabsTrigger value="text">
            <Type size={15} />
            写文案
          </TabsTrigger>
          <TabsTrigger value="image">
            <ImageIcon size={15} />
            做图片
          </TabsTrigger>
          <TabsTrigger value="video">
            <Video size={15} />
            做视频
          </TabsTrigger>
          <TabsTrigger value="materials">
            <FolderOpen size={15} />
            我的素材
          </TabsTrigger>
        </TabsList>
        <TabsContent value="image">
          <div className="studio-layout">
            <section className="studio-controls">
              <div className="section-label">第一步 · 选一种风格</div>
              <h3>想让好物呈现哪种气质？</h3>
              <div className="style-grid">
                {styles.map((s, i) => (
                  <button
                    className={style === s ? 'active' : ''}
                    key={s}
                    onClick={() => setStyle(s)}
                  >
                    <span className={'style-swatch swatch-' + i} />
                    {s}
                    {style === s && <Check size={11} />}
                  </button>
                ))}
              </div>
              <div className="section-label">第二步 · 补充你的想法</div>
              <label className="editor-field">
                <span>这张图想怎么拍、有什么要求？</span>
                <textarea rows={7} value={prompt} onChange={(e) => setPrompt(e.target.value)} />
              </label>
              <button className="btn primary" disabled={busy} onClick={() => void createImage()}>
                {busy ? <LoaderCircle className="spin" size={15} /> : <Sparkles size={15} />}{' '}
                {busy
                  ? '正在创作…'
                  : connections.some((c) => c.capabilities.includes('IMAGE_GENERATION'))
                    ? '生成图片'
                    : '生成图片创作说明'}
              </button>
              <p className="disclaimer">
                未连接图片 AI 时，会给你一份图片制作说明；预览图只是示例。
              </p>
            </section>
            <section className="studio-result">
              <div className="section-label">
                效果预览 <span>{image ? '连接服务生成' : 'AI 预制示例 · 非本次生成'}</span>
              </div>
              <div className="studio-image">
                {image || campaign.product.id === 'yantai-apple' ? (
                  <img
                    src={image || '/yantai-apples.jpg'}
                    alt={image ? '模型生成的产品创意图片' : 'AI 预制苹果示例，非产品实拍'}
                  />
                ) : (
                  <div
                    className="product-art"
                    style={{ '--aura': campaign.product.accent } as React.CSSProperties}
                  >
                    {campaign.product.name.slice(-1)}
                  </div>
                )}
                <span>
                  {style}
                  <small>{campaign.product.name} / VISUAL CONCEPT</small>
                </span>
              </div>
              {message && (
                <p role="status" className="studio-status">
                  {message}
                </p>
              )}
              <div className="studio-result-footer">
                <span>
                  {resultSource === 'live'
                    ? 'AI 生成内容，请复核产品外观'
                    : '图片为演示视觉，风格选择用于下一次创作'}
                </span>
                <button
                  onClick={() =>
                    downloadFile(campaign.product.name + '-image-prompt.txt', prompt, 'text/plain')
                  }
                  className="btn secondary"
                >
                  <Download size={13} />
                  下载创作说明
                </button>
              </div>
              {image && (
                <a href={image} target="_blank" rel="noreferrer" className="text-link">
                  打开生成图片并保存 ↗
                </a>
              )}
            </section>
          </div>
        </TabsContent>
        <TabsContent value="text">
          <div className="studio-text editor-panel">
            <div className="section-label">PLATFORM WRITING</div>
            <h2>{content.title}</h2>
            <p className="text-preview">{content.body}</p>
            <div className="button-row">
              <button className="btn primary" disabled={busy} onClick={() => void createText()}>
                {busy ? <LoaderCircle className="spin" size={14} /> : <Sparkles size={14} />}
                帮我重新写文案
              </button>
              <Link className="btn secondary" href={`/platform/${campaign.id}/${platform}`}>
                进入平台精细编辑 <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="video">
          <div className="video-studio">
            <div>
              <span className="section-label">STORY BEFORE MOTION</span>
              <h2>
                让每一秒，
                <br />
                都有表达的理由。
              </h2>
              <p>视频服务尚未接入。先把创意、节奏与镜头准备好，再交给视频工具实现。</p>
              <div className="fallback-checks">
                {[
                  '具体开场问题',
                  videoFormat + '镜头结构',
                  '旁白与镜头运动',
                  '可以下载的制作说明',
                ].map((t) => (
                  <p key={t}>
                    <Check size={14} />
                    {t}
                  </p>
                ))}
              </div>
              <button
                className="btn primary"
                onClick={() => {
                  downloadFile(
                    campaign.product.name + '-video-prompt.txt',
                    videoPrompt,
                    'text/plain',
                  );
                  toast.success('视频制作说明已下载');
                }}
              >
                <Download size={14} />
                下载视频制作说明
              </button>
            </div>
            <pre>{videoPrompt}</pre>
          </div>
        </TabsContent>
        <TabsContent value="materials">
          <div className="materials-page">
            <div className="section-heading">
              <h2>当前会话的产品素材</h2>
              <Link className="text-link" href="/app">
                添加素材 →
              </Link>
            </div>
            {materials.length ? (
              <div className="materials-grid">
                {materials.map((m) => (
                  <article key={m.id}>
                    {m.type === 'image' ? (
                      <img src={m.data} alt={m.name} />
                    ) : (
                      <pre>{m.data.slice(0, 300)}</pre>
                    )}
                    <strong>{m.name}</strong>
                    <small>本次会话 · 刷新后清除</small>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <FolderOpen size={38} strokeWidth={1} />
                <span>让创作从你的真实素材开始。</span>
                <p>在工作台上传照片、包装或文字介绍，素材会出现在这里。</p>
                <Link href="/app" className="btn primary">
                  添加产品素材 <ArrowUpRight size={14} />
                </Link>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </>
  );
}
