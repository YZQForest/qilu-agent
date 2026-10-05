'use client';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowUpRight, ScanLine } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useWorkspace } from '@/stores/workspace';
import { PageHeading, PlatformBadge, Radar, ScoreOrb } from './shared';
import { platforms } from '@/features/catalog';
import { evaluate } from '@/features/evaluation';
import type { PlatformId } from '@/types/domain';
export default function EvaluationPage() {
  const params = useSearchParams();
  const { getCampaign, campaigns } = useWorkspace();
  const [campaignId, setCampaignId] = useState(params.get('campaign') || 'yantai-apple');
  const [platform, setPlatform] = useState<PlatformId>('xiaohongshu');
  const campaign = getCampaign(campaignId) || getCampaign('yantai-apple')!;
  const active = campaign.platforms.includes(platform) ? platform : campaign.platforms[0];
  const evaluation = evaluate(campaign.contents[active]!);
  const revision = campaign.revisions[active]?.at(-1);
  return (
    <>
      <PageHeading
        eyebrow="PLATFORM ADAPTATION INDEX"
        title="让每一次优化，有据可循。"
        description="七个维度，理解内容与平台之间的距离。PAI 是原型辅助指标，不是市场效果预测。"
        action={
          <Select value={campaignId} onValueChange={setCampaignId}>
            <SelectTrigger className="q-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="yantai-apple">烟台苹果 · 示例</SelectItem>
              {campaigns
                .filter((c) => c.id !== 'yantai-apple')
                .map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.product.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        }
      />
      <div className="evaluation-platforms">
        {campaign.platforms.map((p) => (
          <button key={p} onClick={() => setPlatform(p)} className={active === p ? 'active' : ''}>
            <PlatformBadge platform={p} />
            {platforms[p].name}
            <span>{evaluate(campaign.contents[p]!).score}</span>
          </button>
        ))}
      </div>
      <div className="evaluation-top">
        <section className="evaluation-overview">
          <div className="section-label">
            ADAPTATION OVERVIEW <span>规则引擎 / v1.0</span>
          </div>
          <div className="overview-body">
            <ScoreOrb score={evaluation.score} />
            <div>
              <span className="demo-tag">可解释的原型评价</span>
              <h2>{evaluation.score >= 85 ? '表达更贴近平台了。' : '好内容，还可以更进一步。'}</h2>
              <p>
                当前评分来自可复现的文本规则。视觉维度仅检查创作
                Prompt，用户匹配仅检查场景关联，均未经大规模验证。
              </p>
              <Link className="btn primary" href={`/platform/${campaign.id}/${active}`}>
                <ScanLine size={14} />
                进入内容优化 <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </section>
        <section className="radar-card">
          <div className="section-label">
            7 DIMENSIONS <span>多维适配表现</span>
          </div>
          <Radar evaluation={evaluation} />
        </section>
      </div>
      <div className="section-heading">
        <h2>每一分，都有解释。</h2>
        <span>总分 = Σ（维度分 × 权重）</span>
      </div>
      <div className="dimension-table">
        <div className="dimension-row table-head">
          <span>评价维度 / 权重</span>
          <span>适配表现</span>
          <span>评价依据</span>
          <span>改进建议</span>
        </div>
        {evaluation.dimensions.map((d) => (
          <div className="dimension-row" key={d.key}>
            <div>
              <strong>{d.label}</strong>
              <small>{Math.round(d.weight * 100)}%</small>
            </div>
            <div>
              <strong>{d.score}</strong>
              <Progress className="q-progress" value={d.score} />
            </div>
            <p>{d.evidence}</p>
            <p>{d.score >= 85 ? '已满足当前规则，建议人工复核语境。' : d.suggestion}</p>
          </div>
        ))}
      </div>
      {evaluation.warnings.length > 0 && (
        <div className="error-note">{evaluation.warnings.join(' ')}</div>
      )}
      <div className="reflection-summary">
        <div>
          <span className="section-label">REFLECTION LOOP</span>
          <h3>{revision ? '从问题诊断，到再次评价。' : '先发现问题，再改进表达。'}</h3>
          <p>
            {revision
              ? revision.reason
              : '内容低于 85 分时，Agent 将重构场景、内容结构与 CTA，再使用同一套规则评价。'}
          </p>
        </div>
        <div className="score-change">
          <span>{revision?.beforeScore ?? evaluation.score}</span>
          <i>→</i>
          <strong>{revision?.afterScore ?? '?'}</strong>
        </div>
        <Link href={`/platform/${campaign.id}/${active}`} className="btn secondary">
          查看优化过程 <ArrowUpRight size={14} />
        </Link>
      </div>
    </>
  );
}
