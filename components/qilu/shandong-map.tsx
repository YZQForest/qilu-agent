'use client';
import { cities } from '@/features/geography/shandong';
import { cityArchives, cityProducts } from '@/features/geography/catalog';
export function ShandongMap({
  selected = '370600',
  onSelect,
  decorative = false,
  atlas = false,
}: {
  selected?: string;
  onSelect?: (id: string) => void;
  decorative?: boolean;
  atlas?: boolean;
}) {
  return (
    <svg
      className={'shandong-map' + (decorative ? ' decorative' : '') + (atlas ? ' atlas-map' : '')}
      viewBox={atlas ? '24 4 714 404' : '0 0 760 460'}
      aria-label={decorative ? undefined : '山东省十六市行政区划地图'}
      aria-hidden={decorative || undefined}
    >
      <g className="geo-grid" aria-hidden="true">
        {[110, 210, 310, 410].map((y) => (
          <path key={y} d={`M15 ${y}H745`} />
        ))}
        {[110, 240, 370, 500, 630].map((x) => (
          <path key={x} d={`M${x} 10V435`} />
        ))}
      </g>
      {cities.map((city) => {
        const details = atlas
          ? cityArchives[city.id]
            ? '已收录产地档案'
            : '可新建产品'
          : `${cityProducts[city.id]?.length || 0} 份产品资料`;
        return (
          <path
            key={city.id}
            className={'city-boundary' + (!decorative && city.id === selected ? ' selected' : '')}
            d={city.path}
            role={decorative ? undefined : 'button'}
            tabIndex={decorative ? undefined : 0}
            aria-label={decorative ? undefined : `${city.name}，${details}`}
            aria-pressed={decorative ? undefined : city.id === selected}
            onClick={decorative ? undefined : () => onSelect?.(city.id)}
            onKeyDown={
              decorative
                ? undefined
                : (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onSelect?.(city.id);
                    }
                  }
            }
          >
            {!decorative && <title>{`${city.name} · ${details}`}</title>}
          </path>
        );
      })}
      <g className="geo-network" aria-hidden="true">
        {!atlas &&
          cities
            .filter((c) => cityProducts[c.id] && c.id !== '370100')
            .map((c) => (
              <path
                key={c.id}
                d={`M${cities[0].position.join(',')} Q${(cities[0].position[0] + c.position[0]) / 2},${Math.min(cities[0].position[1], c.position[1]) - 30} ${c.position.join(',')}`}
              />
            ))}
      </g>
      <g className="city-labels" aria-hidden="true">
        {cities.map((c) => (
          <g key={c.id} transform={`translate(${c.position.join(',')})`}>
            <circle
              r={cityProducts[c.id] ? 4 : 2}
              className={cityProducts[c.id] ? 'has-product' : ''}
            />
            <text x="7" y="4">
              {c.name}
            </text>
          </g>
        ))}
      </g>
      <text className="sea-label" x="540" y="350">
        黄 海 / YELLOW SEA
      </text>
      <text className="sea-label" x="360" y="58">
        渤 海 / BOHAI SEA
      </text>
    </svg>
  );
}
