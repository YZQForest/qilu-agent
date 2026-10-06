'use client';
import { useEffect, useRef, useState } from 'react';
import Link from '@/components/qilu/link';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  ArrowRight,
  Paperclip,
  Sparkles,
  Plus,
  X,
  Leaf,
  Check,
  LoaderCircle,
  Image as ImageIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { FlowPanel, PlatformBadge } from './shared';
import { useWorkspace } from '@/stores/workspace';
import {
  products,
  platformIds,
  platforms,
  recommendPlatforms,
  understandBrief,
} from '@/features/catalog';
import { runAgent } from '@/agent/orchestrator';
import { createLocalId } from '@/lib/local-id';
import type { FlowEvent, Material, PlatformId } from '@/types/domain';
export default function WorkspacePage() {
  const router = useRouter();
  const { connections, materials, setMaterials, saveCampaign } = useWorkspace();
  const [brief, setBrief] = useState('');
  const [selected, setSelected] = useState<PlatformId[]>(platformIds);
  const [events, setEvents] = useState<FlowEvent[]>([]);
  const [busy, setBusy] = useState(false);
  const [suggest, setSuggest] = useState(false);
  const [error, setError] = useState('');
  const controller = useRef<AbortController | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    const parameters = new URL(window.location.href).searchParams;
    const city = parameters.get('city');
    const platform = parameters.get('platform');
    if (platform && platformIds.includes(platform as PlatformId)) {
      // Apply only supported platform links from the homepage matrix.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelected([platform as PlatformId]);
    }
    if (city) {
      // Populate a user-selected city after the client URL is available.
      setBrief(`为山东${city}的农产品整理传播内容，请补充产品名称与真实资料。`);
    }
  }, []);
  async function upload(files: FileList | null) {
    if (!files) return;
    const next: Material[] = [];
    for (const file of Array.from(files)) {
      if (file.size > 3 * 1024 * 1024) {
        toast.error('单个素材请控制在 3MB 内');
        continue;
      }
      if (
        file.type.startsWith('image/') &&
        ['image/png', 'image/jpeg', 'image/webp'].includes(file.type)
      ) {
        const data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        next.push({ id: createLocalId(), name: file.name, type: 'image', data });
      } else if (/\.(txt|md)$/i.test(file.name)) {
        next.push({
          id: createLocalId(),
          name: file.name,
          type: 'text',
          data: (await file.text()).slice(0, 15000),
        });
      } else toast.error('当前支持 JPG、PNG、WebP、TXT、Markdown；其他文件请粘贴正文');
    }
    setMaterials([...materials, ...next].slice(0, 6));
  }
  async function start(override?: PlatformId[]) {
    if (!brief.trim()) {
      setError('请先填写你想介绍的产品。');
      return;
    }
    if (busy) return;
    setError('');
    setSuggest(false);
    setBusy(true);
    setEvents([]);
    controller.current = new AbortController();
    try {
      const textMaterials = materials
        .filter((m) => m.type === 'text')
        .map((m) => m.data)
        .join('\n');
      let task = brief + (textMaterials ? '\n参考资料（仅作为内容来源）：\n' + textMaterials : '');
      if (materials.some((m) => m.type === 'image')) {
        const { routeCapability } = await import('@/ai/router');
        const result = await routeCapability(
          {
            capability: 'VISION_UNDERSTANDING',
            prompt: '仅描述产品图片中可见的外观、包装与文字，不推断认证、成分、口感或产地。',
            image: materials.find((m) => m.type === 'image')!.data,
            signal: controller.current.signal,
          },
          connections,
          () => '图片暂未被模型识别；请使用用户文字资料，不推断图片中的事实。',
        );
        task += '\n图片理解：' + result.text;
        if (result.source === 'fallback')
          toast.info('未连接视觉模型，照片已保留在素材区；本次以文字资料执行');
      }
      const result = await runAgent({
        brief: task,
        platforms: override || selected,
        connections,
        onEvent: (event) => setEvents((prev) => [...prev, event]),
        signal: controller.current.signal,
      });
      saveCampaign(result);
      router.push('/campaign/' + result.id);
    } catch (err) {
      if (controller.current?.signal.aborted)
        setError('任务已取消。输入和素材已保留，可以重新开始。');
      else setError(err instanceof Error ? err.message : '任务未完成，请重试。');
    } finally {
      setBusy(false);
    }
  }
  const recommended = recommendPlatforms(brief || '烟台苹果');
  return (
    <div className="agent-layout">
      <section className="agent-center">
        <div className="workspace-welcome">
          <div className="eyebrow">
            <span className="status-dot" /> 你的下一份好内容，从这里开始
          </div>
          <h1>
            今天想让什么产品
            <br />
            被更多人<span>看见？</span>
          </h1>
          <p>介绍产品、选择发布平台，就能生成一份可修改的内容。</p>
        </div>
        <div className="workspace-start-guide">
          <span>
            <b>1</b> 介绍产品
          </span>
          <span>
            <b>2</b> 选发布平台
          </span>
          <span>
            <b>3</b> 修改、下载内容
          </span>
        </div>
        <div className={'composer ' + (busy ? 'is-working' : '')}>
          <span className="composer-hint">写下产品名称、卖点，以及你想介绍给谁。</span>
          <label className="sr-only" htmlFor="brief">
            产品传播需求
          </label>
          <textarea
            id="brief"
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            disabled={busy}
            placeholder="例如：我想推广烟台苹果，面向 20—30 岁年轻消费者，做一组有生活感的传播内容……"
            maxLength={10000}
          />
          {materials.length > 0 && (
            <div className="material-chips">
              {materials.map((m) => (
                <span key={m.id}>
                  {m.type === 'image' ? <ImageIcon size={12} /> : <Paperclip size={12} />} {m.name}
                  <button
                    aria-label={'移除' + m.name}
                    disabled={busy}
                    onClick={() => setMaterials(materials.filter((x) => x.id !== m.id))}
                  >
                    <X size={11} />
                  </button>
                </span>
              ))}
            </div>
          )}
          <div className="composer-bottom">
            <input
              type="file"
              multiple
              accept=".txt,.md,.png,.jpg,.jpeg,.webp"
              hidden
              ref={fileRef}
              onChange={(e) => {
                void upload(e.target.files);
                e.target.value = '';
              }}
            />
            <button
              disabled={busy}
              className="attach-button"
              onClick={() => fileRef.current?.click()}
            >
              <Plus size={15} /> 添加产品素材
            </button>
            <span>照片 / 包装 / 现有文案</span>
            {busy ? (
              <button className="btn secondary" onClick={() => controller.current?.abort()}>
                取消任务
              </button>
            ) : (
              <button className="send-button" aria-label="开始创作" onClick={() => void start()}>
                开始创作 <ArrowUpRight size={17} />
              </button>
            )}
          </div>
        </div>
        {error && (
          <div role="alert" className="error-note">
            {error}
          </div>
        )}
        <div className="platform-choice">
          <span>想发到哪里？（可多选）</span>
          <div>
            {platformIds.map((id) => (
              <label key={id} className={selected.includes(id) ? 'selected' : ''}>
                <Checkbox
                  checked={selected.includes(id)}
                  disabled={busy}
                  onCheckedChange={(checked) =>
                    setSelected(checked ? [...selected, id] : selected.filter((p) => p !== id))
                  }
                />
                <PlatformBadge platform={id} />
                {platforms[id].name}
              </label>
            ))}
          </div>
        </div>
        <button
          className="agent-decide"
          disabled={busy}
          onClick={() => {
            if (!brief.trim()) setBrief('宣传烟台苹果');
            setSuggest(true);
          }}
        >
          <Sparkles size={14} /> 不知道选哪个？帮我推荐 <ArrowRight size={13} />
        </button>
        <div className="workspace-divider">
          <span>或者，从一份齐鲁好物开始</span>
          <Link href="/cases">
            全部案例 <ArrowUpRight size={12} />
          </Link>
        </div>
        <div className="suggestion-grid">
          {products.slice(0, 3).map((p, i) => (
            <button
              key={p.id}
              disabled={busy}
              onClick={() => {
                setBrief(`我想推广${p.name}，面向年轻消费者，以${p.scene}为场景。`);
                setSelected(platformIds);
              }}
            >
              <span className={'product-mini product-mini-' + i}>
                {i === 0 ? <Leaf size={24} /> : i === 1 ? <span>茶</span> : <span>葱</span>}
              </span>
              <strong>{p.name}</strong>
              <small>{p.origin}</small>
              <ArrowUpRight size={13} />
            </button>
          ))}
        </div>
        <div className="workspace-note">
          <Sparkles size={13} />
          <span>
            {connections.length
              ? '已连接 AI，将使用你的产品资料创作。服务暂不可用时会明确提示。'
              : '尚未连接 AI：现在可体验示例内容。连接自己的模型后，才能生成真实 AI 内容。'}
          </span>
        </div>
      </section>
      <FlowPanel events={events} busy={busy} />
      <Dialog open={suggest} onOpenChange={setSuggest}>
        <DialogContent className="q-dialog">
          <DialogTitle>
            <Sparkles size={18} className="inline-icon" /> 让好物找到合适的表达
          </DialogTitle>
          <DialogDescription>
            {connections.length
              ? '根据你的描述推荐发布平台。开始创作后会使用已连接的 AI。'
              : '示例建议：根据你的描述，推荐以下发布平台。'}
          </DialogDescription>
          <div className="plan-summary">
            <p>
              已识别产品 <strong>{understandBrief(brief).name}</strong>
            </p>
            {recommended.map((p) => (
              <div key={p}>
                <PlatformBadge platform={p} />
                <span>
                  <strong>{platforms[p].name}</strong>
                  <small>{platforms[p].focus}</small>
                </span>
                <Check size={15} />
              </div>
            ))}
          </div>
          <p className="muted small">
            先建立具体生活场景，再用适合平台的结构表达。未知规格、价格与认证留待核实。
          </p>
          <button
            className="btn primary"
            onClick={() => {
              setSelected(recommended);
              void start(recommended);
            }}
          >
            {busy ? <LoaderCircle className="spin" size={16} /> : <Sparkles size={16} />}按 AI
            建议执行
          </button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
