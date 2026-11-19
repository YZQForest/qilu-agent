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
  '/app': ['智能体工作台', '填报资料、生成初稿、人工复核'],
  '/platform-creation': ['跨平台创作', '为不同发布平台准备创意草稿'],
  '/studio': ['创意工作室', '为产品寻找合适的文字与画面'],
  '/evaluation': ['内容检查', '看看哪里需要补充，怎样改得更好'],
  '/cases': ['齐鲁案例库', '跟着一份好物，走一遍创作过程'],
  '/history': ['历史任务', '找回本机的稿件与审核记录'],
  '/settings': ['使用设置', '调整动画、草稿与连接'],
  '/': ['齐鲁风物', '从十六座城，开启下一份灵感'],
};

const scenes = {
  folio: [
    ['translate(16px, 5px) rotate(-13deg)', 'translate(-17px, 5px) rotate(-9deg)'],
    ['translate(3px, 6px) scaleX(.25) rotateY(-72deg)', 'translate(0, 0) scaleX(1) rotateY(0deg)'],
    ['translate(-12px, 9px) scaleX(.35)', 'translate(22px, 8px) scaleX(1) rotate(9deg)'],
  ],
  studio: [
    ['translate(-38px, 36px) rotate(-22deg) scale(.65)', 'translate(-34px, 5px) rotate(-13deg)'],
    ['translate(0, 34px) scale(.74)', 'translate(0, -9px) scale(1)'],
    ['translate(38px, 36px) rotate(22deg) scale(.65)', 'translate(34px, 5px) rotate(13deg)'],
  ],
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
      const scene =
        destination === '/studio'
          ? 'studio'
          : destination === '/app' || destination === '/history'
            ? 'folio'
            : 'quiet';
      stage.current.dataset.scene = scene;
      const overlay = stage.current.animate(
        [{ opacity: 0 }, { opacity: 1, offset: 0.14 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }],
        { duration: remaining, easing: 'ease-in-out' },
      );
      animations.current.push(overlay);
      stage.current.querySelectorAll<HTMLElement>('.transition-leaf').forEach((leaf, index) => {
        const [start, end] = (scene === 'studio' ? scenes.studio : scenes.folio)[index];
        animations.current.push(
          leaf.animate(
            [
              { transform: start, opacity: 0 },
              { transform: end, opacity: 1, offset: 0.4 },
              { transform: end, opacity: 1 },
            ],
            {
              duration: remaining,
              delay: index * remaining * 0.035,
              easing: 'cubic-bezier(.22,1,.36,1)',
              fill: 'backwards',
            },
          ),
        );
      });
      const panel = stage.current.querySelector<HTMLElement>('.transition-panel');
      if (panel)
        animations.current.push(
          panel.animate(
            [
              { transform: 'translateY(18px) scale(.97)' },
              { transform: 'translateY(0) scale(1)', offset: 0.28 },
              { transform: 'translateY(0) scale(1)', offset: 0.68 },
              { transform: 'translateY(-12px) scale(.99)' },
            ],
            { duration: remaining, easing: 'cubic-bezier(.22,1,.36,1)' },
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
      <div className="transition-panel">
        <div className="transition-scene">
          <i className="transition-leaf" />
          <i className="transition-leaf" />
          <i className="transition-leaf" />
        </div>
        <span className="transition-title" ref={title} />
        <span className="transition-description" ref={description} />
      </div>
    </div>
  );
}
