'use client';
import { useState } from 'react';
import Link from '@/components/qilu/link';
import { ArrowUpRight, MapPin, Search } from 'lucide-react';
import { products } from '@/features/catalog';
import { shandongCities } from '@/features/production';

const featured = products.find((entry) => entry.id === 'yantai-apple')!;
const locations = shandongCities.filter((city) =>
  products.some((entry) => entry.origin.endsWith(city)),
);

export default function CasesPage() {
  const [city, setCity] = useState('');
  const [query, setQuery] = useState('');
  const filtered = products.filter(
    (entry) =>
      (!city || entry.origin.endsWith(city)) &&
      [entry.name, entry.origin, entry.summary].some((part) =>
        part.toLowerCase().includes(query.trim().toLowerCase()),
      ),
  );
  return (
    <div className="atlas-cases">
      <header className="atlas-work-header">
        <div>
          <span className="atlas-kicker">
            <i /> 齐鲁 · 案例档案
          </span>
          <h1>每一处产地，都有自己的表达。</h1>
          <p>打开一份示例，看看产品资料如何变成不同平台的草稿。</p>
        </div>
        <Link href="/app?demo=1" className="btn primary">
          体验评审示例 <ArrowUpRight size={15} />
        </Link>
      </header>
      <Link href={'/campaign/' + featured.id} className="atlas-feature atlas-case-feature">
        <figure>
          <img src="/yantai-apples.jpg" alt="苹果创意图，非果园实拍" />
          <figcaption>AI 创意图 · 非实拍</figcaption>
        </figure>
        <div className="atlas-feature-copy">
          <small>精选案例 · 烟台</small>
          <h2>一颗苹果，六种表达。</h2>
          <p>同一份资料，不同平台有不同的语言和节奏。</p>
          <span>
            阅读完整案例 <ArrowUpRight size={16} />
          </span>
        </div>
      </Link>
      <section className="production-panel atlas-case-index">
        <div className="production-result-head">
          <div>
            <h2>产地索引</h2>
            <p>{filtered.length} 份示例 · 非市场研究</p>
          </div>
          <div className="atlas-case-filters">
            <label>
              <span>城市</span>
              <select value={city} onChange={(event) => setCity(event.target.value)}>
                <option value="">全部收录城市</option>
                {locations.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <label>
              <span>
                <Search size={13} /> 查找案例
              </span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="产品或产地"
              />
            </label>
          </div>
        </div>
        <div className="atlas-story-index">
          {filtered.map((entry) => (
            <Link href={'/campaign/' + entry.id} key={entry.id}>
              <MapPin size={17} />
              <span>
                <strong>{entry.name}</strong>
                <small>
                  {entry.origin} · {entry.summary}
                </small>
              </span>
              <ArrowUpRight size={16} />
            </Link>
          ))}
          {!filtered.length && (
            <p className="atlas-empty">没有匹配的案例，试试其他产品名或城市。</p>
          )}
        </div>
      </section>
    </div>
  );
}
