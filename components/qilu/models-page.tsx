'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Orbit,
  ArrowUpRight,
  Plus,
  ShieldCheck,
  Check,
  LoaderCircle,
  Unplug,
  ChevronDown,
  BrainCircuit,
  Type,
  ScanEye,
  Image as ImageIcon,
  Video,
  ArrowDown,
} from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useWorkspace } from '@/stores/workspace';
import { capabilities } from '@/features/catalog';
import { chatAdapter, imageAdapter } from '@/ai/providers/adapters';
import { PageHeading } from './shared';
import { createLocalId } from '@/lib/local-id';
import type { Capability, ModelConnection } from '@/types/domain';
const icons = [BrainCircuit, Type, ScanEye, ImageIcon, Video];
export default function ModelsPage() {
  const router = useRouter();
  const { connections, setConnections } = useWorkspace();
  const [capability, setCapability] = useState<Capability | null>(null);
  const [provider, setProvider] = useState<'deepseek' | 'compatible'>('deepseek');
  const [key, setKey] = useState('');
  const [advanced, setAdvanced] = useState(false);
  const [baseUrl, setBaseUrl] = useState('https://api.deepseek.com');
  const [model, setModel] = useState('deepseek-flash');
  const [timeout, setTimeoutValue] = useState(60);
  const [priority, set调用顺序] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const ready = capabilities.filter((c) =>
    connections.some((x) => x.capabilities.includes(c.id) && x.verified),
  ).length;
  function open(id: Capability) {
    setCapability(id);
    setKey('');
    setError('');
    setAdvanced(true);
    setProvider(id === 'IMAGE_GENERATION' ? 'compatible' : 'deepseek');
    setBaseUrl(id === 'IMAGE_GENERATION' ? '' : 'https://api.deepseek.com');
    setModel(id === 'IMAGE_GENERATION' ? '' : 'deepseek-flash');
  }
  async function connect() {
    if (!capability) return;
    if (!key.trim()) {
      setError('请输入你自己的 API Key。');
      return;
    }
    if (!model.trim()) {
      setError('请在高级设置中填写服务商提供的模型 ID。');
      return;
    }
    try {
      const url = new URL(baseUrl);
      if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash)
        throw new Error();
    } catch {
      setError('服务地址必须是无账号密码、无查询参数的 HTTPS URL。');
      return;
    }
    setBusy(true);
    setError('');
    const candidate: ModelConnection = {
      id: createLocalId(),
      name: provider === 'deepseek' ? 'DeepSeek' : new URL(baseUrl).hostname,
      adapter: provider,
      baseUrl,
      model,
      key: key.trim(),
      capabilities: [capability],
      priority,
      timeout: Math.max(10, Math.min(120, timeout)) * 1000,
      verified: false,
    };
    try {
      const request = {
        capability,
        prompt:
          capability === 'IMAGE_GENERATION'
            ? 'Create a simple red apple illustration on a neutral background. No text.'
            : capability === 'VISION_UNDERSTANDING'
              ? 'Describe the visible image in one sentence.'
              : '请仅回答“连接成功”。',
        ...(capability === 'VISION_UNDERSTANDING' ? { image: await imageData() } : {}),
      };
      await (capability === 'IMAGE_GENERATION' ? imageAdapter : chatAdapter).execute(
        candidate,
        request,
      );
      candidate.verified = true;
      setConnections([...connections, candidate]);
      setKey('');
      setCapability(null);
      toast.success('实际请求成功，能力已连接（仅当前页面会话）');
    } catch (err) {
      setError(
        (err instanceof Error ? err.message : '服务不可用') +
          '。请检查 Key、模型 ID、余额或浏览器跨域权限，原有连接不受影响。',
      );
    } finally {
      setBusy(false);
    }
  }
  async function imageData() {
    const blob = await (await fetch('/yantai-apples.jpg')).blob();
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
  return (
    <>
      <PageHeading
        eyebrow="让 AI 帮你写文案、做图片"
        title="模型 API 配置"
        description="有自己的 AI 账号吗？填入服务商提供的密钥，就能用于写文案、做图片。"
      />
      <div className="model-banner">
        <span className="model-orbit">
          <Orbit size={48} strokeWidth={1} />
        </span>
        <div>
          <span className="section-label">连接一次，创作时直接使用</span>
          <h2>
            <strong>{ready}</strong> / 5 项 AI 能力已就绪
          </h2>
          <p>
            {ready
              ? '连接只在当前页面有效，刷新后需要重新填写密钥。'
              : '尚未连接 AI。你可以先试用示例文案和图片制作说明。'}
          </p>
        </div>
        <span className="demo-tag">{ready ? 'LIVE CAPABILITIES' : 'DEMO AVAILABLE'}</span>
      </div>
      <section className="api-settings-callout">
        <div>
          <span className="section-label">使用你自己的 AI 账号</span>
          <h2>连接你正在使用的模型</h2>
          <p>
            支持 DeepSeek 与兼容接口。填写 API Key、服务地址和模型 ID；连接检测会发出一次真实请求。
          </p>
        </div>
        <button className="btn primary" onClick={() => open('TEXT_GENERATION')}>
          配置模型 API <Plus size={16} />
        </button>
      </section>
      <div className="capability-grid">
        {capabilities.map((cap, i) => {
          const Icon = icons[i];
          const active = connections.filter((c) => c.capabilities.includes(cap.id));
          return (
            <button
              key={cap.id}
              className={'capability-card ' + (active.length ? 'connected' : '')}
              onClick={() => open(cap.id)}
            >
              <div>
                <Icon size={24} strokeWidth={1.2} />
                <span>
                  {active.length ? (
                    <>
                      <i />
                      已连接
                    </>
                  ) : cap.id === 'VIDEO_GENERATION' ? (
                    '提供制作说明'
                  ) : (
                    '待连接'
                  )}
                </span>
              </div>
              <h3>{cap.name}</h3>
              <p>{cap.description}</p>
              <footer>
                <span>
                  {active.length
                    ? active.map((c) => c.name).join(' · ')
                    : cap.id === 'VIDEO_GENERATION'
                      ? '脚本与分镜始终可用'
                      : '选择你的 AI 服务'}
                </span>
                {active.length ? <Check size={15} /> : <Plus size={15} />}
              </footer>
            </button>
          );
        })}
      </div>
      <div className="model-lower">
        <section className="routing-card">
          <div className="section-label">
            <span>多个服务怎么选？</span>
          </div>
          <h3>你选服务，我们按顺序尝试。</h3>
          <div className="routing-diagram">
            <span>你的创作需求</span>
            <ArrowUpRight size={16} />
            <span>选择可用 AI</span>
            <ArrowUpRight size={16} />
            <span>先用这个服务</span>
            <ArrowDown size={16} />
            <span>不可用时换一个</span>
            <ArrowDown size={16} />
            <strong>没有可用服务时，提供制作说明</strong>
          </div>
          <p>
            只使用检测成功的连接。第一个服务不可用时，尝试备用服务；都不可用时会清楚提示，并保留制作说明。
          </p>
        </section>
        <section className="privacy-card">
          <ShieldCheck size={26} strokeWidth={1.2} />
          <h3>你的 Key，只属于这次会话。</h3>
          <p>Key 保留在页面内存，刷新或关闭后清除；不写入 localStorage、项目数据库或应用日志。</p>
          <p>
            DeepSeek 经同源代理请求。自定义服务由浏览器直连，Key 与任务内容只发往你填写的服务地址。
          </p>
          <small>连接检测会发起一次实际 API 请求，可能产生服务商费用。</small>
        </section>
      </div>
      {connections.length > 0 && (
        <section className="connections-section">
          <div className="section-heading">
            <h2>当前会话的连接</h2>
            <span>优先级数值越小，越先调用</span>
          </div>
          {connections.map((c) => (
            <div className="connection-row" key={c.id}>
              <span className="status-dot" />
              <div>
                <strong>{c.name}</strong>
                <small>
                  {capabilities.find((cap) => cap.id === c.capabilities[0])?.name} · {c.model} ·
                  优先级 {c.priority}
                </small>
              </div>
              <span>已检测</span>
              <button
                className="icon-btn"
                aria-label={'断开' + c.name}
                onClick={() => {
                  setConnections(connections.filter((x) => x.id !== c.id));
                  toast.success('已从内存移除连接');
                }}
              >
                <Unplug size={15} />
              </button>
            </div>
          ))}
        </section>
      )}
      <Dialog
        open={!!capability}
        onOpenChange={(open) => {
          if (!busy && !open) {
            setCapability(null);
            setKey('');
          }
        }}
      >
        <DialogContent className="q-dialog">
          <DialogTitle>
            {capability === 'VIDEO_GENERATION'
              ? '让视频创意先行'
              : `连接${capabilities.find((c) => c.id === capability)?.name}`}
          </DialogTitle>
          <DialogDescription>
            {capability === 'VIDEO_GENERATION'
              ? '当前版本暂未接入视频生成服务；可导出台词、镜头画面、旁白和制作说明。'
              : '选择你已有的服务，输入 Key 后检测。不会将 Key 持久化保存。'}
          </DialogDescription>
          {capability === 'VIDEO_GENERATION' ? (
            <>
              <div className="fallback-checks">
                {[
                  '15 秒视频创意',
                  '开头 3 秒吸引人的内容',
                  '逐镜分镜与镜头运动',
                  '旁白与视频制作说明',
                ].map((t) => (
                  <p key={t}>
                    <Check size={15} />
                    {t}
                  </p>
                ))}
              </div>
              <button
                className="btn primary"
                onClick={() => {
                  setCapability(null);
                  router.push('/studio?tab=video');
                }}
              >
                先准备台词与制作说明 <ArrowUpRight size={14} />
              </button>
            </>
          ) : (
            <>
              <div className="provider-choices">
                <button
                  disabled={busy || capability === 'IMAGE_GENERATION'}
                  className={provider === 'deepseek' ? 'active' : ''}
                  onClick={() => {
                    setProvider('deepseek');
                    setBaseUrl('https://api.deepseek.com');
                    setModel('deepseek-flash');
                  }}
                >
                  DeepSeek<small>官方 API · 实际请求检测</small>
                </button>
                <button
                  disabled={busy}
                  className={provider === 'compatible' ? 'active' : ''}
                  onClick={() => {
                    setProvider('compatible');
                    setAdvanced(true);
                    setBaseUrl('');
                    setModel('');
                  }}
                >
                  兼容服务<small>自定义接口 · 需要检测</small>
                </button>
              </div>
              <label className="model-input">
                API Key（服务商提供的密钥）
                <input
                  type="password"
                  value={key}
                  disabled={busy}
                  autoComplete="off"
                  placeholder="粘贴你的 API Key"
                  onChange={(e) => setKey(e.target.value)}
                />
              </label>
              <button className="advanced-toggle" onClick={() => setAdvanced(!advanced)}>
                服务地址与模型设置 <ChevronDown size={12} />
              </button>
              {advanced && (
                <div className="advanced-fields">
                  <label className="model-input">
                    服务地址（Base URL）
                    <input
                      value={baseUrl}
                      onChange={(e) => setBaseUrl(e.target.value)}
                      disabled={busy || provider === 'deepseek'}
                      placeholder="https://your-provider.example/v1"
                    />
                  </label>
                  <label className="model-input">
                    模型名称（Model ID）
                    <input
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      disabled={busy}
                    />
                  </label>
                  <div className="two-col">
                    <label className="model-input">
                      最长等待时间（秒）
                      <input
                        type="number"
                        min={10}
                        max={120}
                        value={timeout}
                        onChange={(e) => setTimeoutValue(Number(e.target.value))}
                      />
                    </label>
                    <div>
                      <label className="model-input">调用顺序</label>
                      <Select
                        value={String(priority)}
                        onValueChange={(v) => set调用顺序(Number(v))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[1, 2, 3].map((v) => (
                            <SelectItem key={v} value={String(v)}>
                              {v === 1 ? '1 · 先使用' : `${v} · 备用`}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              )}
              {error && (
                <p role="alert" className="error-note">
                  {error}
                </p>
              )}
              <p className="muted small">
                {capability === 'IMAGE_GENERATION'
                  ? '检测将实际生成一张苹果测试图，可能产生费用。兼容服务须支持 /images/generations 与浏览器跨域。'
                  : capability === 'VISION_UNDERSTANDING'
                    ? '检测将向所选服务发送本站的 AI 苹果示例图。'
                    : '检测会发出一次小型请求，可能产生服务商费用。'}{' '}
                {provider === 'compatible' && '请仅填写你信任的服务地址。'}
              </p>
              <button className="btn primary" disabled={busy} onClick={() => void connect()}>
                {busy ? <LoaderCircle size={15} className="spin" /> : <Plus size={15} />}{' '}
                {busy ? '正在实际检测…' : '连接并检测'}
              </button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
