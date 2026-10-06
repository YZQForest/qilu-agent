'use client';
import { useEffect, useState, useCallback } from 'react';
import { readMotion } from '@/stores/preferences';
import { cities } from '@/features/geography/shandong';
import type { CSSProperties } from 'react';
export function Opening() {
  const [visible, setVisible] = useState(false);
  const finish = useCallback(() => setVisible(false), []);
  useEffect(() => {
    const lowPower = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    if (
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      readMotion() ||
      (lowPower && lowPower <= 2)
    )
      return;
    // Each homepage mount, including refresh, replays the opening. No session cache.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVisible(true);
  }, []);
  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(finish, 3900);
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish();
    };
    window.addEventListener('keydown', key);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', key);
    };
  }, [finish, visible]);
  if (!visible) return null;
  return (
    <div className="opening" data-testid="opening">
      <div className="opening-halo" aria-hidden="true" />
      <div className="opening-map">
        <svg className="assembly-map" viewBox="-100 -80 960 620" aria-hidden="true">
          {cities.map((city, index) => (
            <path
              key={city.id}
              className="intro-city"
              d={city.path}
              data-city={city.name}
              style={
                {
                  '--dx': `${(city.position[0] - 380) * 0.65}px`,
                  '--dy': `${(city.position[1] - 230) * 0.8}px`,
                  '--turn': `${index % 2 ? 9 : -9}deg`,
                  '--delay': `${index * 0.023}s`,
                  '--city-tint': ['#86afaa', '#b1a0ca', '#d7b294', '#92b4cb'][index % 4],
                } as CSSProperties
              }
            />
          ))}
          <g className="assembly-labels">
            {cities.map((city) => (
              <g key={city.id} transform={`translate(${city.position.join(',')})`}>
                <circle r="2" />
                <text x="6" y="3">
                  {city.name}
                </text>
              </g>
            ))}
          </g>
        </svg>
      </div>
      <div className="opening-word">
        <span>十六座城，一片齐鲁。</span>
        <strong>齐鲁农传</strong>
        <small>FIELD TO FEED · 让风物成为内容</small>
      </div>
      <button className="skip-intro" onClick={finish}>
        跳过开场 · Esc
      </button>
    </div>
  );
}
