'use client';
import { useRouter } from 'next/navigation';
import { requestNavigationMotion } from '@/stores/navigation-motion';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';

// Direct router access avoids the pinned Vinext Link's broken production
// dynamic-import/prefetch facade and preserves the in-memory model session.
const Link = forwardRef<HTMLAnchorElement, ComponentPropsWithoutRef<'a'>>(function Link(
  { href, onClick, target, ...props },
  ref,
) {
  const router = useRouter();
  return (
    <a
      {...props}
      ref={ref}
      href={href}
      target={target}
      onClick={(event) => {
        onClick?.(event);
        if (
          event.defaultPrevented ||
          !href ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          (target && target !== '_self') ||
          props.download !== undefined ||
          href.startsWith('#')
        )
          return;
        const destination = new URL(href, window.location.href);
        if (destination.origin !== window.location.origin) return;
        event.preventDefault();
        if (destination.pathname !== window.location.pathname)
          requestNavigationMotion(destination.pathname);
        router.push(destination.pathname + destination.search + destination.hash);
      }}
    />
  );
});
export default Link;
