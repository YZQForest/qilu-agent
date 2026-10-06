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
          <Link href="/models">模型 API</Link>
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
            <i /> 从田野出发 · 向世界表达
          </span>
          <h1>
            把齐鲁风物，
            <br />
            <em>讲给不同的人</em>
            <span>。</span>
          </h1>
          <p>从一份农产品资料，整理出适合短视频、社交与淘宝的内容。AI 帮你改表达，你来确认事实。</p>
          <div className="hero-actions">
            <Link className="btn primary" href="/app">
              开始创作 <ArrowUpRight size={17} />
            </Link>
            <a className="btn secondary" href="#geography">
              探索齐鲁风物 <ArrowRight size={16} />
            </a>
          </div>
          <div className="hero-footnote">一份资料 / 六个平台 / 可解释的内容检查</div>
        </div>
        <div className="hero-harvest">
          <div className="harvest-circle" aria-hidden="true" />
          <div className="harvest-photo">
            <img src="/yantai-apples.jpg" alt="苹果创意视觉，AI 插画，非产品实拍" />
            <span>灵感视觉 · AI 插画</span>
          </div>
          <div className="harvest-map">
            <div className="harvest-map-heading">
              <span>齐鲁风物地图</span>
              <small>16 CITIES / SHANDONG</small>
            </div>
            <ShandongMap selected={selected} onSelect={setSelected} />
            <div className="harvest-map-caption" aria-live="polite">
              <strong>{city.name}</strong>
              <span>{cases.length ? cases.map((p) => p.name).join('、') : '等待补充真实资料'}</span>
              <a href="#geography">探索这座城 ↗</a>
            </div>
          </div>
          <span className="harvest-stamp" aria-hidden="true">
            生于齐鲁
            <br />
            传向四方
          </span>
          <div className="harvest-tag">
            <i /> 从产地故事，到每个人的日常
          </div>
        </div>
      </section>
      <div className="home-overview">
        <span>齐鲁内容工作室</span>
        <div>
          <b>16</b> 座城市
        </div>
        <div>
          <b>{products.length}</b> 种齐鲁风物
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
          <p>沿着十六座城市，发现产地与风物。选择一座城，开启你的下一份内容。</p>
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
                {cases.length ? `${cases.length} 种已收录风物` : '暂无收录产品，等待补充真实资料'}
              </p>
            </div>
            <div>
              {cases.map((p) => (
                <Link
                  className="dossier-link"
                  key={p.id}
                  href={'/app?city=' + encodeURIComponent(city.name)}
                >
                  <strong>{p.name}</strong>
                  <span>
                    以此为灵感创作 <ArrowUpRight size={14} />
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
          <p>
            内容结构、镜头节奏和用户行动随平台改变。选择你的传播方向，再从自己的产品资料开始创作。
          </p>
        </div>
        <div className="platform-ledger">
          {platformIds.map((id, i) => (
            <Link className="platform-ledger-row" key={id} href={'/app?platform=' + id}>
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
          <span className="folio">从事实，到更好的表达</span>
          <h3>
            创意可以大胆，
            <br />
            每一句事实都有依据。
          </h3>
          <div className="assistant-finding">
            <span>01</span>
            <div>
              <strong>整理产品资料</strong>
              <p>产地、规格、真实卖点，由你提供。</p>
            </div>
          </div>
          <div className="assistant-finding">
            <span>02</span>
            <div>
              <strong>生成平台内容</strong>
              <p>根据阅读习惯，调整镜头、语言与行动引导。</p>
            </div>
          </div>
          <div className="assistant-finding">
            <span>03</span>
            <div>
              <strong>检查，再完善</strong>
              <p>看清结构缺口与待核实信息，修改后再发布。</p>
            </div>
          </div>
          <Link className="btn primary" href="/app">
            开始自己的创作 <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>
      <section className="home-demo-entry">
        <div>
          <span className="folio">先熟悉，再开始</span>
          <h2>想先走一遍创作流程？</h2>
          <p>进入独立的示例体验，了解产品资料如何变成六平台内容。</p>
        </div>
        <Link className="btn secondary" href="/cases">
          进入 Demo 示例体验 <ArrowRight size={17} />
        </Link>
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
        <div className="footer-links">
          <Link href="/models">配置模型 API ↗</Link>
          <Link href="/transparency">数据与 AI 使用说明 ↗</Link>
        </div>
      </footer>
    </main>
  );
}
