'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, ArrowRight, Sparkles, Sprout, Play, Globe2 } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Landscape } from './landscape';
export function Brand() {
  return (
    <Link href="/" className="brand">
      <span className="brand-symbol">
        <Sprout size={21} />
      </span>
      <span>
        齐鲁农传 <b>Agent</b>
        <small>QILU AGRO COMMUNICATION</small>
      </span>
    </Link>
  );
}
export default function Home() {
  const [open, setOpen] = useState(false);
  return (
    <main className="landing">
      <header className="landing-nav">
        <Brand />
        <nav>
          <Link href="/app">智能体工作台</Link>
          <Link href="/cases">齐鲁案例库</Link>
          <Link href="/transparency">
            关于项目 <ArrowUpRight size={13} />
          </Link>
        </nav>
        <Link className="nav-entry" href="/app">
          进入工作台 <ArrowUpRight size={15} />
        </Link>
      </header>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="status-dot" /> ROOTED IN QILU. REIMAGINED BY AI.
          </div>
          <h1>
            齐鲁农传{' '}
            <span>
              Agent<span className="title-star">✳</span>
            </span>
          </h1>
          <p className="english-title">Qilu Agro Communication Agent</p>
          <h2>
            一份产品素材，
            <br />
            智适每一个传播平台。
          </h2>
          <p className="hero-desc">
            让齐鲁好物，拥有自己的表达。
            <br />
            从产品理解到平台适配，让传播在每一处恰如其分。
          </p>
          <div className="hero-actions">
            <Link href="/app" className="btn primary">
              启动智能体 <ArrowUpRight size={18} />
            </Link>
            <button className="btn secondary" onClick={() => setOpen(true)}>
              <Play size={15} /> 体验示例
            </button>
          </div>
          <div className="hero-note">
            <span className="mini-line" /> 为山东特色农产品而生 <span>无需 API Key 即可体验</span>
          </div>
        </div>
        <div className="hero-art">
          <div className="art-index">01 / QILU INTELLIGENCE</div>
          <Landscape />
          <div className="floating-signal">
            <span className="signal-icon">
              <Sparkles size={19} />
            </span>
            <div>
              <small>从一颗苹果，开始一次新传播</small>
              <strong>
                烟台苹果 <span>YANTAI APPLE</span>
              </strong>
            </div>
            <ArrowUpRight size={17} />
          </div>
          <div className="art-caption">
            <span>地域的风物 · 世界的语言</span>
            <span>SHANDONG, CHINA</span>
          </div>
        </div>
      </section>
      <footer className="landing-footer">
        <div className="footer-platforms">
          <small>一份素材 · 四种表达</small>
          <span>小红书</span>
          <span>抖音</span>
          <span>微信公众号</span>
          <span>电商平台</span>
        </div>
        <Link href="/transparency">
          <Globe2 size={14} /> AI 人机协作原型 <ArrowRight size={14} />
        </Link>
      </footer>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="q-dialog">
          <DialogTitle>从一份齐鲁好物开始</DialogTitle>
          <DialogDescription>完整演示无需配置模型。所有案例与评分均为原型示例。</DialogDescription>
          <Link href="/campaign/yantai-apple" className="case-select">
            <span className="apple-symbol">◉</span>
            <div>
              <strong>烟台苹果</strong>
              <p>一颗苹果，四个平台的不同表达</p>
            </div>
            <ArrowUpRight />
          </Link>
          <Link href="/cases" className="text-link">
            浏览全部齐鲁案例 →
          </Link>
        </DialogContent>
      </Dialog>
    </main>
  );
}
