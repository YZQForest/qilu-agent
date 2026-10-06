'use client';
import { useState } from 'react';
import Link from '@/components/qilu/link';
import { platforms, platformIds } from '@/features/catalog';
import type { Campaign, PlatformId } from '@/types/domain';
import { downloadFile } from './shared';
export function HomeActivity({ campaigns }: { campaigns: Campaign[] }) {
  const [days, setDays] = useState(7);
  const [now] = useState(() => Date.now());
  const [selected, setSelected] = useState<PlatformId>('douyin');
  const rows = platformIds.map((id) => ({
    id,
    name: platforms[id].name,
    count: campaigns.filter(
      (c) => c.contents[id] && now - Date.parse(c.createdAt) < days * 86400000,
    ).length,
  }));
  const max = Math.max(1, ...rows.map((r) => r.count));
  const active = rows.find((r) => r.id === selected)!;
  return (
    <section className="home-section activity-section" id="activity">
      <div className="section-intro">
        <span className="folio">03 / 创作记录</span>
        <h2>
          内容在哪里
          <br />
          被准备好。
        </h2>
        <p>按本设备已保存的项目统计。单位：份；不代表平台曝光、互动或销量。</p>
        <div className="period-toggle" role="group" aria-label="创作统计时间范围">
          {[7, 30].map((n) => (
            <button key={n} aria-pressed={n === days} onClick={() => setDays(n)}>
              近 {n} 天
            </button>
          ))}
        </div>
        <button
          className="text-link"
          onClick={() =>
            downloadFile(
              '创作统计.csv',
              '平台,时间范围,内容份数\n' +
                rows.map((r) => `${r.name},近${days}天,${r.count}`).join('\n'),
              'text/csv',
            )
          }
        >
          导出统计 CSV ↗
        </button>
      </div>
      <div className="activity-data">
        <div className="bar-chart" aria-label={`近${days}天各平台已保存内容份数`}>
          {rows.map((r) => (
            <button
              key={r.id}
              className={'bar-row' + (r.id === selected ? ' active' : '')}
              aria-pressed={r.id === selected}
              onClick={() => setSelected(r.id)}
              title={`${r.name}，近${days}天 ${r.count} 份内容`}
            >
              <span>{r.name}</span>
              <span className="bar-track">
                <i
                  style={{ width: `${(r.count / max) * 100}%`, background: platforms[r.id].color }}
                />
              </span>
              <b>
                {r.count}
                <small>份</small>
              </b>
            </button>
          ))}
        </div>
        <div className="activity-detail" aria-live="polite">
          <strong>
            {active.name} · {active.count} 份内容
          </strong>
          <p>
            {active.count
              ? '在创作空间查看和继续编辑这些内容。'
              : '此时间范围尚无已保存内容，创建任务后这里会更新。'}
          </p>
          <Link href="/app">创建传播任务 →</Link>
        </div>
      </div>
    </section>
  );
}
