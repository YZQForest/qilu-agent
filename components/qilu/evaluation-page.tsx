'use client';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from '@/components/qilu/link';
import { ArrowUpRight } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useWorkspace } from '@/stores/workspace';
import { PageHeading, PlatformBadge } from './shared';
import { platforms } from '@/features/catalog';
import { evaluate } from '@/features/evaluation';
import type { PlatformId } from '@/types/domain';
export default function EvaluationPage() {
  const params = useSearchParams();
  const { getCampaign, campaigns } = useWorkspace();
  const [campaignId, setCampaignId] = useState(params.get('campaign') || 'yantai-apple');
  const [platform, setPlatform] = useState<PlatformId>('douyin');
  const campaign = getCampaign(campaignId) || getCampaign('yantai-apple')!;
  const active = campaign.platforms.includes(platform) ? platform : campaign.platforms[0];
  const result = evaluate(campaign.contents[active]!);
  const weak = [...result.dimensions].sort((a, b) => a.score - b.score)[0];
  const strong = [...result.dimensions].sort((a, b) => b.score - a.score)[0];
  const revision = campaign.revisions[active]?.at(-1);
  return (
    <>
      <PageHeading
        eyebrow="CONTENT REVIEW"
        title="这份内容，还需要改什么？"
        description="内容适配检查：按平台结构、场景与事实说明检查文本，给出可执行建议。"
        action={
          <Select value={campaignId} onValueChange={setCampaignId}>
            <SelectTrigger className="q-select" aria-label="选择检查项目">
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
      <div className="evaluation-platforms" role="group" aria-label="选择检查平台">
        {campaign.platforms.map((p) => (
          <button
            key={p}
            onClick={() => setPlatform(p)}
            className={active === p ? 'active' : ''}
            aria-pressed={active === p}
          >
            <PlatformBadge platform={p} />
            {platforms[p].name}
          </button>
        ))}
      </div>
      <section className="review-result">
        <div className="review-score">
          <span>文本规则符合度</span>
          <strong>
            {result.score}
            <small>/100</small>
          </strong>
          <p>
            {result.warnings.length
              ? '有信息风险，需要核实'
              : result.score >= 85
                ? '内容结构基本齐全'
                : '内容结构仍需补全'}
          </p>
        </div>
        <div className="review-conclusion">
          <h2>
            {result.warnings.length
              ? '先处理无依据的承诺。'
              : result.score >= 85
                ? '可以继续审核事实与素材。'
                : '先补齐内容，再准备发布。'}
          </h2>
          <p>本检查不预测传播表现；高分也不代表资料真实或商品质量合格。</p>
          <Link className="btn primary" href={`/platform/${campaign.id}/${active}`}>
            进入编辑与事实复核 <ArrowUpRight size={14} />
          </Link>
        </div>
      </section>
      <div className="review-findings">
        <section>
          <span>主要优势</span>
          <h3>{strong.label}</h3>
          <p>{strong.evidence}</p>
        </section>
        <section>
          <span>优先关注</span>
          <h3>{result.warnings.length ? '宣传依据' : weak.label}</h3>
          <p>{result.warnings[0] || weak.evidence}</p>
        </section>
        <section>
          <span>下一步</span>
          <h3>{result.warnings.length ? '补充依据或删除承诺' : '核实产品资料'}</h3>
          <p>
            {result.warnings.length
              ? '核对可验证来源，避免把模板内容当作事实。'
              : `${weak.suggestion}；同时确认产地、规格、价格与素材来源。`}
          </p>
        </section>
      </div>
      <details className="review-method">
        <summary>查看七项检查依据与评分方法</summary>
        <p className="method-note">
          固定规则的辅助检查，权重合计 100%。视觉只检查 Prompt
          文本；用户匹配只检查场景词。不是研究验证的传播指数。
        </p>
        <div className="dimension-table">
          <div className="dimension-row table-head">
            <span>检查项 / 权重</span>
            <span>分数</span>
            <span>判断依据</span>
            <span>改进方向</span>
          </div>
          {result.dimensions.map((d) => (
            <div className="dimension-row" key={d.key}>
              <div>
                <strong>{d.label}</strong>
                <small>{Math.round(d.weight * 100)}%</small>
              </div>
              <strong>{d.score}</strong>
              <p>{d.evidence}</p>
              <p>{d.suggestion}</p>
            </div>
          ))}
        </div>
      </details>
      {revision && (
        <div className="reflection-summary">
          <div>
            <span className="section-label">优化记录</span>
            <h3>同一套规则，检查前后变化。</h3>
            <p>{revision.reason}</p>
          </div>
          <div className="score-change">
            <span>{revision.beforeScore}</span>
            <i>→</i>
            <strong>{revision.afterScore}</strong>
          </div>
          <Link href={`/platform/${campaign.id}/${active}`} className="btn secondary">
            查看改写记录 ↗
          </Link>
        </div>
      )}
    </>
  );
}
