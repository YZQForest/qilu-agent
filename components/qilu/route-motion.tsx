'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { readMotion } from '@/stores/preferences';

// A decorative transition runs alongside navigation. It never delays the router,
// covers controls with a hit target, or remounts the model-session provider.
export function RouteMotion() {
  const path = usePathname();
  const previous = useRef(path);
  const veil = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (previous.current === path) return;
    previous.current = path;
    if (readMotion() || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animation = veil.current?.animate(
      [
        { opacity: 0, transform: 'translateX(-12%)' },
        { opacity: 0.7, transform: 'translateX(0)', offset: 0.16 },
        { opacity: 0.18, transform: 'translateX(12%)', offset: 0.55 },
        { opacity: 0, transform: 'translateX(24%)' },
      ],
      { duration: 2200, easing: 'cubic-bezier(.22,1,.36,1)' },
    );
    const cancel = () => animation?.cancel();
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    media.addEventListener('change', cancel);
    window.addEventListener('qilu-motion-change', cancel);
    return () => {
      cancel();
      media.removeEventListener('change', cancel);
      window.removeEventListener('qilu-motion-change', cancel);
    };
  }, [path]);
  return <div className="route-veil" ref={veil} aria-hidden="true" />;
}
