'use client';
import { useEffect } from 'react';
import { readMotion } from '@/stores/preferences';
export function Preferences() {
  useEffect(() => {
    document.documentElement.dataset.reduceMotion = String(readMotion());
  }, []);
  return null;
}
