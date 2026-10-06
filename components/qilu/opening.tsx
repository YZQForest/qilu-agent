'use client';
import { useEffect, useState, useCallback } from 'react';
import { readMotion } from '@/stores/preferences';
import { ShandongMap } from './shandong-map';
export function Opening() {
  const [visible, setVisible] = useState(false);
  const finish = useCallback(() => setVisible(false), []);
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem('qilu-intro-v2') === 'seen';
      sessionStorage.setItem('qilu-intro-v2', 'seen');
    } catch {
      seen = true;
    }
    const lowPower = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    if (
      seen ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      readMotion() ||
      (lowPower && lowPower <= 2)
    )
      return;
    // A client-only first-visit effect; no body scroll or pointer lock is used.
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
      <div className="opening-map">
        <ShandongMap decorative />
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
