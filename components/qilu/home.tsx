'use client';
import Link from '@/components/qilu/link';
import { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  FileText,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { Brand } from './brand';
import { Opening } from './opening';
import { ShandongMap } from './shandong-map';
import { cities } from '@/features/geography/shandong';
import { cityArchives, cityProducts, geographySource } from '@/features/geography/catalog';
import { products, platforms, platformIds } from '@/features/catalog';

const featured = products.find((product) => product.id === 'yantai-apple')!;

export default function Home() {
  const [selected, setSelected] = useState('');
  const city = cities.find((entry) => entry.id === selected);
  const archive = cityArchives[selected];
  const cases = products.filter((product) => (cityProducts[selected] || []).includes(product.id));
  const newTask = city ? '/app?city=' + encodeURIComponent(city.name) : '/app';
  const others = products.filter((product) => product.id !== featured.id);
  return (
    <main className="q-home atlas-home">
      <Opening />
      <header className="atlas-nav atlas-shell">
        <Brand />
        <nav aria-label="首页导航">
          <a href="#geography">山东地图</a>
          <a href="#cases">产地故事</a>
          <Link href="/app" className="atlas-nav-entry">
            进入工作台 <ArrowUpRight size={15} />
          </Link>
        </nav>
      </header>
      <section className="atlas-hero atlas-shell" aria-label="齐鲁产地档案">
        <div className="atlas-intro">
          <span className="atlas-kicker">
            <i /> 山东 · 十六市风物档案
          </span>
          <h1>
            齐鲁风物，
            <br />
            <em>从产地写起。</em>
          </h1>
          <p>填一次品种、产地和品质，写出五种用途的文案。每一份都能核对事实，确认后再定稿。</p>
          <div className="atlas-actions">
            <Link className="atlas-primary" href="/app">
              开始写文案 <ArrowUpRight size={17} />
            </Link>
            <Link className="atlas-quiet" href="/app?demo=1">
              体验评审示例 <ArrowRight size={15} />
            </Link>
          </div>
          <a className="atlas-scroll" href="#cases">
            <ArrowDown size={14} /> 阅读产地故事
          </a>
        </div>
        <figure className="atlas-plate" id="geography">
          <div className="atlas-plate-header">
            <div>
              <h2>山东风物图</h2>
              <small>十六市 · 产地索引</small>
            </div>
            <label className="atlas-select">
              <span className="sr-only">查看地市</span>
              <select value={selected} onChange={(event) => setSelected(event.target.value)}>
                <option value="">全省概览</option>
                {cities.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <ShandongMap selected={selected} onSelect={setSelected} atlas />
          <figcaption className="atlas-plate-caption" aria-live="polite">
            {archive ? (
              <div className="atlas-city-file" key={selected}>
                {archive.photo && (
                  <figure>
                    <img
                      src={archive.photo.path}
                      alt={archive.photo.alt}
                      width={152}
                      height={105}
                    />
                    <figcaption>
                      <a href={archive.photo.original} target="_blank" rel="noreferrer">
                        {archive.photo.author}
                      </a>
                      {' · '}
                      <a
                        href={`https://creativecommons.org/licenses/by-sa/${archive.photo.license}/`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        CC BY-SA {archive.photo.license}
                      </a>
                      {' · 缩放裁切'}
                    </figcaption>
                  </figure>
                )}
                <div>
                  <span>{archive.place}</span>
                  <strong>{archive.product}</strong>
                  <p>{archive.description}</p>
                  <a
                    className="atlas-record-source"
                    href={archive.source.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {archive.source.name} <ArrowUpRight size={12} />
                  </a>
                </div>
              </div>
            ) : (
              <div className="atlas-city-empty">
                <strong>{city ? city.name : '山东 · 十六市'}</strong>
                <span>
                  {city
                    ? '可从这里新建产品，地市会自动填入。'
                    : '选择一座城市，查看产地资料或开始填写产品。'}
                </span>
              </div>
            )}
            {city && (
              <div className="atlas-city-actions">
                {cases[0] && (
                  <Link href={'/campaign/' + cases[0].id}>
                    看案例 <ArrowUpRight size={13} />
                  </Link>
                )}
                <Link href={newTask}>
                  {archive ? `从${city.name}写起` : '新建产品'} <ArrowUpRight size={13} />
                </Link>
              </div>
            )}
          </figcaption>
          <details className="atlas-source">
            <summary>地图来源</summary>
            <p>
              {geographySource.note}{' '}
              <a href={geographySource.url} target="_blank" rel="noreferrer">
                {geographySource.name}
              </a>
            </p>
          </details>
        </figure>
      </section>
      <ol className="atlas-ledger atlas-shell" aria-label="创作流程">
        <li>
          <span>01</span>
          <div>
            <b>填产品资料</b>
            <small>产地、品种与品质</small>
          </div>
          <FileText size={17} />
        </li>
        <li>
          <span>02</span>
          <div>
            <b>写五类初稿</b>
            <small>电商、包装、口播、溯源、推介</small>
          </div>
          <BookOpen size={17} />
        </li>
        <li>
          <span>03</span>
          <div>
            <b>人工确认定稿</b>
            <small>核实事实、修改、导出</small>
          </div>
          <ShieldCheck size={17} />
        </li>
      </ol>
      <section className="atlas-stories atlas-shell" id="cases">
        <div className="atlas-section-title">
          <div>
            <span className="atlas-kicker">
              <i /> 风物档案 / 01
            </span>
            <h2>从一份产地故事开始。</h2>
          </div>
          <Link href="/cases" className="atlas-quiet">
            查看案例索引 <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="atlas-story-grid">
          <Link className="atlas-feature" href={'/campaign/' + featured.id}>
            <figure>
              <img src="/yantai-apples.jpg" alt="苹果创意视觉，非果园实拍" loading="lazy" />
              <figcaption>AI 创意图 · 非实拍</figcaption>
            </figure>
            <div className="atlas-feature-copy">
              <small>精选案例 · 烟台</small>
              <h3>一颗苹果，六种表达。</h3>
              <p>从同一份产品资料出发，看不同平台怎么写。</p>
              <span>
                阅读案例 <ArrowUpRight size={16} />
              </span>
            </div>
          </Link>
          <div className="atlas-story-index">
            <p className="atlas-kicker">产地索引</p>
            {others.map((product, index) => (
              <Link key={product.id} href={'/campaign/' + product.id}>
                <small>{String(index + 2).padStart(2, '0')}</small>
                <span>
                  <strong>{product.name}</strong>
                  <small>
                    <MapPin size={12} /> {product.origin}
                  </small>
                </span>
                <ArrowUpRight size={16} />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="atlas-platforms atlas-shell" id="platforms">
        <div>
          <span className="atlas-kicker">
            <i /> 传播工具 / 02
          </span>
          <h2>写给不同平台的人。</h2>
          <p>从六种平台结构中选一个，直接开始草稿。</p>
        </div>
        <div className="atlas-platform-list">
          {platformIds.map((id) => (
            <Link key={id} href={'/platform-creation?platform=' + id}>
              <span>{platforms[id].name}</span>
              <small>{platforms[id].format}</small>
              <ArrowUpRight size={15} />
            </Link>
          ))}
        </div>
      </section>
      <footer className="atlas-footer atlas-shell">
        <Brand />
        <span>资料由人核实 · 文案由人定稿</span>
        <Link href="/transparency">
          数据与 AI 使用说明 <ArrowUpRight size={14} />
        </Link>
      </footer>
    </main>
  );
}
