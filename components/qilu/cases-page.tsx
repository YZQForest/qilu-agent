'use client';
import Link from '@/components/qilu/link';
import { ArrowUpRight, MapPin, ArrowRight } from 'lucide-react';
import { PageHeading, PlatformBadge } from './shared';
import { products, platformIds } from '@/features/catalog';
export default function CasesPage() {
  return (
    <>
      <PageHeading
        eyebrow="LOCAL ROOTS. NEW POSSIBILITIES."
        title="齐鲁风物，各有表达。"
        description="从一份地方好物出发，体验六种平台结构。以下均为 Demo 示例，非真实市场研究。"
      />
      <Link href="/campaign/yantai-apple" className="featured-case">
        <div className="featured-image">
          <img src="/yantai-apples.jpg" alt="AI 生成的烟台苹果示例图" />
          <span>AI 生成示例图 · 非真实果园记录</span>
        </div>
        <div className="featured-copy">
          <span className="eyebrow">FEATURED CASE / 01</span>
          <span className="demo-tag">完整演示 · 无需 API KEY</span>
          <h2>
            一颗烟台苹果，
            <br />
            不止一种打开方式。
          </h2>
          <p>
            从办公室的下午茶，到 15 秒的生活切片。看看 Agent
            如何让同一份产品素材，在不同平台自然生长。
          </p>
          <div className="case-platforms">
            {platformIds.map((p) => (
              <PlatformBadge key={p} platform={p} />
            ))}
            <span>4 个平台 · 7 步工作流</span>
          </div>
          <span className="btn primary">
            开启烟台苹果案例 <ArrowUpRight size={15} />
          </span>
        </div>
      </Link>
      <div className="section-heading">
        <h2>更多齐鲁好物</h2>
        <span>每一处风土，都值得被看见。</span>
      </div>
      <div className="case-grid">
        {products.slice(1).map((p, i) => (
          <Link
            href={'/campaign/' + p.id}
            key={p.id}
            className="case-card"
            style={{ '--aura': p.accent } as React.CSSProperties}
          >
            <div className="case-art">
              <span className="case-number">0{i + 2}</span>
              <span className="product-character">{p.name.slice(-1)}</span>
              <span className="case-line-art" />
              <small>QILU TERROIR</small>
            </div>
            <div className="case-card-copy">
              <span className="demo-tag">DEMO</span>
              <h3>
                {p.name}
                <ArrowUpRight size={15} />
              </h3>
              <p>{p.summary}</p>
              <small>
                <MapPin size={10} />
                {p.origin}
                <ArrowRight size={12} />
              </small>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
