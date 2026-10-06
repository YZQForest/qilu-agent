'use client';
import Link from '@/components/qilu/link';
import { useState, useSyncExternalStore } from 'react';
import { ArrowUpRight, ArrowRight, Menu, X } from 'lucide-react';
import { Brand } from './brand';
import { Opening } from './opening';
import { ShandongMap } from './shandong-map';
import { HomeActivity } from './home-activity';
import { cities } from '@/features/geography/shandong';
import { cityProducts, geographySource } from '@/features/geography/catalog';
import { products, platforms, platformIds } from '@/features/catalog';
import { readDrafts, readServerDrafts, subscribeDrafts } from '@/stores/drafts';
export default function Home() {
  const [selected, setSelected] = useState('370600');
  const [search, setSearch] = useState('');
  const [menu, setMenu] = useState(false);
  const campaigns = useSyncExternalStore(subscribeDrafts, readDrafts, readServerDrafts);
  const city = cities.find((c) => c.id === selected)!;
  const cases = products.filter((p) => (cityProducts[selected] || []).includes(p.id));
  const visibleCities = cities.filter((c) => c.name.includes(search));
  return (
    <main className="q-home">
      <Opening />
      <header className="home-nav">
        <Brand />
        <nav aria-label="首页导航" className={menu ? 'is-open' : ''} onClick={() => setMenu(false)}>
          <Link href="/">首页</Link>
          <a href="#geography">齐鲁地图</a>
          <a href="#platforms">平台矩阵</a>
          <Link href="/cases">产品案例</Link>
        </nav>
        <Link className="home-entry" href="/app">
          进入创作空间 <ArrowUpRight size={15} />
        </Link>
        <button
          className="mobile-menu"
          aria-label={menu ? '收起菜单' : '展开菜单'}
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </header>
      <section className="home-hero">
        <div className="hero-editorial">
          <span className="folio">
            <i /> 山东风物 · 平台表达
          </span>
          <h1>
            把齐鲁风物，
            <br />
            讲给不同的人<span>。</span>
          </h1>
          <p>从一份农产品资料，整理出适合短视频、社交与淘宝的内容。AI 帮你改表达，你来确认事实。</p>
          <div className="hero-actions">
            <Link className="btn primary" href="/app">
              开始创作 <ArrowUpRight size={17} />
            </Link>
            <Link className="btn secondary" href="/campaign/yantai-apple">
              看烟台苹果案例 <ArrowRight size={16} />
            </Link>
          </div>
          <div className="hero-footnote">一份资料 / 六个平台 / 可解释的内容检查</div>
        </div>
        <div className="hero-geography">
          <span className="map-corner">SHANDONG / 370000</span>
          <ShandongMap selected={selected} onSelect={setSelected} />
          <div className="hero-city" aria-live="polite">
            <span>正在探索</span>
            <strong>{city.name}</strong>
            <p>{cases.length ? cases.map((p) => p.name).join('、') : '尚未收录产品资料'}</p>
            <a href="#geography">查看城市资料 ↗</a>
          </div>
          <p className="map-caption">真实行政区划骨架 · 连线为案例地域关联示意</p>
        </div>
      </section>
      <div className="home-overview">
        <span>齐鲁内容工作室</span>
        <div>
          <b>16</b> 座城市
        </div>
        <div>
          <b>{products.length}</b> 份产品案例
        </div>
        <div>
          <b>{platformIds.length}</b> 种平台结构
        </div>
        <div>
          <b>{campaigns.length}</b> 个本地项目
        </div>
        <a href="#activity">查看创作记录 ↘</a>
      </div>
      <section className="home-section geography-section" id="geography">
        <div className="section-intro">
          <span className="folio">01 / 从产地开始</span>
          <h2>
            先认识风物，
            <br />
            再选择表达。
          </h2>
          <p>点击地图或城市名称，查看资料与案例。没有资料的城市不会填入虚构热度。</p>
          <label className="city-search">
            <span>搜索城市</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="输入城市名称"
            />
          </label>
          <div className="city-picker" role="group" aria-label="选择山东城市">
            {visibleCities.map((c) => (
              <button key={c.id} aria-pressed={c.id === selected} onClick={() => setSelected(c.id)}>
                {c.name}
              </button>
            ))}
            {!visibleCities.length && <p>没有匹配的城市，试试其他名称。</p>}
          </div>
        </div>
        <div className="geography-detail">
          <ShandongMap selected={selected} onSelect={setSelected} />
          <div className="city-dossier" aria-live="polite">
            <div>
              <span className="folio">城市资料 / {selected}</span>
              <h3>{city.name}</h3>
              <p>
                {cases.length
                  ? `${cases.length} 份可编辑产品案例`
                  : '暂无收录产品，等待补充真实资料'}
              </p>
            </div>
            <div>
              {cases.map((p) => (
                <Link className="dossier-link" key={p.id} href={'/campaign/' + p.id}>
                  <strong>{p.name}</strong>
                  <span>
                    查看六平台内容 <ArrowUpRight size={14} />
                  </span>
                </Link>
              ))}
              <Link className="text-link" href={'/app?city=' + encodeURIComponent(city.name)}>
                为{city.name}创建任务 →
              </Link>
            </div>
          </div>
          <details className="map-source">
            <summary>地图与数据来源</summary>
            <p>{geographySource.note} 资料案例由项目提供；未接入平台统计接口。</p>
            <a href={geographySource.url} target="_blank" rel="noreferrer">
              {geographySource.name} · 获取日期 {geographySource.fetchedAt} ↗
            </a>
          </details>
        </div>
      </section>
      <section className="home-section platform-section" id="platforms">
        <div className="section-intro">
          <span className="folio">02 / 平台矩阵</span>
          <h2>
            同一份产品，
            <br />
            六种沟通任务。
          </h2>
          <p>内容结构、镜头节奏和用户行动随平台改变。进入任一平台，查看可编辑的苹果案例。</p>
        </div>
        <div className="platform-ledger">
          {platformIds.map((id, i) => (
            <Link className="platform-ledger-row" key={id} href={'/platform/yantai-apple/' + id}>
              <span className="ledger-index">0{i + 1}</span>
              <span className="ledger-brand" style={{ color: platforms[id].color }}>
                {platforms[id].short}
              </span>
              <div>
                <h3>{platforms[id].name}</h3>
                <p>{platforms[id].format}</p>
              </div>
              <span className="ledger-focus">{platforms[id].focus}</span>
              <ArrowUpRight size={18} />
            </Link>
          ))}
        </div>
      </section>
      <HomeActivity campaigns={campaigns} />
      <section className="home-section assistant-section">
        <div className="section-intro">
          <span className="folio">04 / 内容判断</span>
          <h2>
            先看哪里不足，
            <br />
            再决定怎么改。
          </h2>
          <p>检查内容结构、信息依据与行动引导。分数仅反映文本规则符合度，不预测传播效果。</p>
        </div>
        <div className="assistant-body">
          <span className="folio">烟台苹果 · 淘宝案例</span>
          <h3>参数完整，比一句“品质之选”更有用。</h3>
          <div className="assistant-finding">
            <span>判断</span>
            <p>已有商品详情结构，规格与价格仍待核实。</p>
          </div>
          <div className="assistant-finding">
            <span>依据</span>
            <p>内容包含商品信息、SKU、配送及售后区块，但对应数值尚未提供。</p>
          </div>
          <div className="assistant-finding">
            <span>下一步</span>
            <p>填入实际规格、库存与配送条款，再运行检查。</p>
          </div>
          <Link className="btn primary" href="/evaluation?campaign=yantai-apple">
            查看内容检查与建议 <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>
      <section className="home-final">
        <span className="folio">从资料到内容</span>
        <h2>你的下一份齐鲁好物是什么？</h2>
        <Link className="btn primary" href="/app">
          创建传播任务 <ArrowUpRight size={18} />
        </Link>
      </section>
      <footer className="home-footer">
        <Brand />
        <span>产品资料需核实 · AI 内容需审核</span>
        <Link href="/transparency">数据与 AI 使用说明 ↗</Link>
      </footer>
    </main>
  );
}
