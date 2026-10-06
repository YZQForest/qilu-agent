'use client';
import Link from '@/components/qilu/link';
import { Check, LoaderCircle, ArrowUpRight, ArrowLeft, Download } from 'lucide-react';
import { stages, platforms } from '@/features/catalog';
import type { FlowEvent, PlatformId, Evaluation, Campaign } from '@/types/domain';
import { contentText } from '@/features/content';
import { toast } from 'sonner';
export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
export function PlatformBadge({
  platform,
  large = false,
}: {
  platform: PlatformId;
  large?: boolean;
}) {
  const p = platforms[platform];
  return (
    <span
      className={'platform-badge ' + (large ? 'large' : '')}
      style={{ '--platform-color': p.color } as React.CSSProperties}
    >
      {p.short}
    </span>
  );
}
export function FlowPanel({ events, busy = false }: { events: FlowEvent[]; busy?: boolean }) {
  return (
    <aside className="flow-panel">
      <div className="section-label">
        <span>创作进度</span>
        <span className={busy ? 'live-label' : ''}>{busy ? '● 执行中' : '一步步帮你完成'}</span>
      </div>
      <h3>从产品资料，到可用内容</h3>
      <div className="flow-list">
        {stages.map((stage, index) => {
          const event = events.filter((e) => e.stage === stage.id).at(-1);
          return (
            <div key={stage.id} className={'flow-step ' + (event?.status || 'waiting')}>
              <div className="flow-step-dot">
                {event?.status === 'completed' ? (
                  <Check size={12} />
                ) : event?.status === 'running' ? (
                  <LoaderCircle size={12} className="spin" />
                ) : (
                  String(index + 1).padStart(2, '0')
                )}
              </div>
              <div>
                <strong>{stage.name}</strong>
                <small>
                  {
                    [
                      '整理名称、产地与卖点',
                      '确定要做哪些内容',
                      '按发布平台调整表达',
                      '准备文案与画面说明',
                      '检查遗漏与夸大宣传',
                      '找到需要修改的地方',
                      '完成后由你确认',
                    ][index]
                  }
                </small>
                {event && <p>{event.detail}</p>}
              </div>
              <span className="flow-state">
                {event?.status === 'completed'
                  ? '完成'
                  : event?.status === 'running'
                    ? '运行中'
                    : '等待'}
              </span>
            </div>
          );
        })}
      </div>
      <div className="flow-footnote">
        <span>发布前，再核对一次</span>
        <p>
          AI 帮你写和改，
          <br />
          你负责真实信息与最终发布。
        </p>
      </div>
    </aside>
  );
}
export function ScoreOrb({ score, label = '内容检查评分' }: { score: number; label?: string }) {
  return (
    <div className="score-orb" style={{ '--score': `${score}%` } as React.CSSProperties}>
      <div>
        <strong>
          {score}
          <small>/100</small>
        </strong>
        <span>{label}</span>
      </div>
    </div>
  );
}
export function Radar({ evaluation }: { evaluation: Evaluation }) {
  const center = 140;
  const radius = 95;
  const point = (i: number, factor: number) => {
    const a = (i * 2 * Math.PI) / 7 - Math.PI / 2;
    return `${center + Math.cos(a) * radius * factor},${center + Math.sin(a) * radius * factor}`;
  };
  return (
    <svg viewBox="0 0 280 280" className="radar" role="img" aria-label="七维平台适配雷达图">
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon
          key={f}
          points={evaluation.dimensions.map((_, i) => point(i, f)).join(' ')}
          fill="none"
          stroke="#ffffff12"
        />
      ))}
      {evaluation.dimensions.map((d, i) => (
        <g key={d.key}>
          <line
            x1={center}
            y1={center}
            x2={point(i, 1).split(',')[0]}
            y2={point(i, 1).split(',')[1]}
            stroke="#ffffff10"
          />
          <text
            x={point(i, 1.26).split(',')[0]}
            y={point(i, 1.26).split(',')[1]}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#8c9a8f"
            fontSize="9"
          >
            {d.label}
          </text>
        </g>
      ))}
      <polygon
        points={evaluation.dimensions.map((d, i) => point(i, d.score / 100)).join(' ')}
        fill="#a7d4ab20"
        stroke="#bed8af"
        strokeWidth="1.5"
      />
      {evaluation.dimensions.map((d, i) => (
        <circle
          key={d.key}
          cx={point(i, d.score / 100).split(',')[0]}
          cy={point(i, d.score / 100).split(',')[1]}
          r="2.5"
          fill="#bed8af"
        />
      ))}
    </svg>
  );
}
export function EmptyCampaign() {
  return (
    <div className="empty-state">
      <span>尚未找到这个项目</span>
      <p>该项目可能只保存在另一台设备，或已被清除。</p>
      <Link href="/cases" className="btn primary">
        浏览示例 <ArrowUpRight size={15} />
      </Link>
    </div>
  );
}
export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link className="back-link" href={href}>
      <ArrowLeft size={13} />
      {label}
    </Link>
  );
}
export function downloadFile(name: string, content: string, type = 'text/markdown;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function ExportButton({ campaign }: { campaign: Campaign }) {
  return (
    <button
      className="btn secondary"
      onClick={() => {
        downloadFile(
          campaign.product.name + '-传播内容.md',
          `# ${campaign.product.name}\n\n模式：${campaign.mode}；${campaign.reviewed ? '用户已标记审核' : '未人工审核'}\n内容适配检查 为原型辅助指标。\n\n` +
            campaign.platforms
              .map(
                (p) =>
                  `## ${platforms[p].name}\n\n${contentText(campaign.contents[p]!)}\n\n内容适配检查 ${campaign.evaluations[p]?.score}/100`,
              )
              .join('\n\n---\n\n'),
        );
        toast.success('已导出 Markdown 内容，发布前请核实事实');
      }}
    >
      <Download size={14} />
      导出内容
    </button>
  );
}
