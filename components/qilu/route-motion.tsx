'use client';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { readMotion } from '@/stores/preferences';
import {
  requestNavigationMotion,
  readNavigationMotion,
  readServerNavigationMotion,
  subscribeNavigationMotion,
} from '@/stores/navigation-motion';

const destinations: Record<string, [string, string]> = {
  '/app': ['智能体工作台', '告诉我你的产品，一起写出好内容'],
  '/studio': ['创意工作室', '为产品寻找合适的文字与画面'],
  '/evaluation': ['内容检查', '看看哪里需要补充，怎样改得更好'],
  '/models': ['模型 API 配置', '连接你自己的 AI 服务'],
  '/cases': ['示例体验', '跟着一份好物，走一遍创作过程'],
  '/settings': ['使用设置', '调整动画、草稿与连接'],
  '/': ['齐鲁风物', '从十六座城，开启下一份灵感'],
};

// The transition starts from shared transient navigation metadata; pathname changes
// cover browser history and programmatic routes. Animation never holds up
// routing or remounts the provider that contains the user's model session.
export function RouteMotion() {
  const path = usePathname();
  const previous = useRef(path);
  const navigation = useSyncExternalStore(
    subscribeNavigationMotion,
    readNavigationMotion,
    readServerNavigationMotion,
  );
  const stage = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLSpanElement>(null);
  const description = useRef<HTMLSpanElement>(null);
  const animations = useRef<Animation[]>([]);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const cancel = () => {
      animations.current.forEach((animation) => animation.cancel());
      animations.current = [];
    };
    const play = (destination: string, remaining: number) => {
      cancel();
      if (!stage.current || readMotion() || media.matches) return;
      const copy =
        destinations[destination] ||
        (destination.startsWith('/platform/')
          ? ['内容编辑', '把每一句话，改成你的表达']
          : ['创作项目', '整理资料，继续完善你的内容']);
      if (title.current) title.current.textContent = copy[0];
      if (description.current) description.current.textContent = copy[1];
      const overlay = stage.current.animate(
        [
          { opacity: 0.85 },
          { opacity: 1, offset: 0.16 },
          { opacity: 1, offset: 0.55 },
          { opacity: 0 },
        ],
        { duration: remaining, easing: 'ease-in-out' },
      );
      animations.current.push(overlay);
      stage.current.querySelectorAll<HTMLElement>('.transition-ribbon').forEach((ribbon, index) => {
        animations.current.push(
          ribbon.animate(
            [
              { transform: 'translate3d(-120%, 15%, 0) rotate(-24deg) scale(.8)', opacity: 0 },
              {
                transform: 'translate3d(0, 0, 0) rotate(-14deg) scale(1.05)',
                opacity: 0.85,
                offset: 0.4,
              },
              { transform: 'translate3d(130%, -20%, 0) rotate(4deg) scale(1.15)', opacity: 0 },
            ],
            { duration: remaining * 0.95, delay: index * 75, easing: 'cubic-bezier(.22,1,.36,1)' },
          ),
        );
      });
      const panel = stage.current.querySelector<HTMLElement>('.transition-panel');
      if (panel)
        animations.current.push(
          panel.animate(
            [
              { opacity: 0.65, transform: 'translateY(24px) scale(.92)', filter: 'blur(3px)' },
              { opacity: 1, transform: 'translateY(0) scale(1)', filter: 'blur(0)', offset: 0.3 },
              {
                opacity: 1,
                transform: 'translateY(-4px) scale(1)',
                filter: 'blur(0)',
                offset: 0.68,
              },
              { opacity: 0, transform: 'translateY(-24px) scale(1.04)', filter: 'blur(5px)' },
            ],
            { duration: remaining * 0.86, easing: 'cubic-bezier(.22,1,.36,1)' },
          ),
        );
    };
    if (navigation) {
      const remaining = 2200 - (Date.now() - navigation.startedAt);
      if (remaining > 0) play(navigation.destination, remaining);
    }
    window.addEventListener('qilu-motion-change', cancel);
    media.addEventListener('change', cancel);
    return () => {
      cancel();
      window.removeEventListener('qilu-motion-change', cancel);
      media.removeEventListener('change', cancel);
    };
  }, [navigation]);
  useEffect(() => {
    if (previous.current === path) return;
    previous.current = path;
    if (readNavigationMotion()?.destination !== path) requestNavigationMotion(path);
  }, [path]);
  return (
    <div className="route-stage" ref={stage} aria-hidden="true">
      <div className="transition-ribbon ribbon-lilac" />
      <div className="transition-ribbon ribbon-peach" />
      <div className="transition-ribbon ribbon-sky" />
      <div className="transition-panel">
        <span className="transition-seal">齐</span>
        <span className="transition-title" ref={title} />
        <span className="transition-description" ref={description} />
        <div className="transition-dots">
          <i />
          <i />
          <i />
        </div>
      </div>
    </div>
  );
}
