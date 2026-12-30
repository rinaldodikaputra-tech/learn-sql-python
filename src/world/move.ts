// Changing scenes: a short fade. Any click, key press or scroll ends it at once, so nobody ever waits for it.
import { useLayoutEffect, useRef, type RefObject } from 'react';
import { flushSync } from 'react-dom';

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function moveTo(change: () => void) {
  if (!document.startViewTransition || calm() || document.hidden) { flushSync(change); return; }
  const t = document.startViewTransition(() => flushSync(change));
  const skip = () => t.skipTransition();
  const events = ['pointerdown', 'keydown', 'wheel'];
  for (const e of events) addEventListener(e, skip, { capture: true, passive: true });
  t.ready.catch(() => {});
  t.finished.catch(() => {}).then(() => { for (const e of events) removeEventListener(e, skip, true); });
}

/** Everything inside "box" with a data-key slides from its old place to its new one when "when" changes. */
export function useGlide(box: RefObject<HTMLElement | null>, when: unknown) {
  const old = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const next = new Map<string, number>();
    for (const el of box.current?.querySelectorAll<HTMLElement>('[data-key]') ?? []) {
      const to = el.offsetTop, from = old.current.get(el.dataset.key!);
      next.set(el.dataset.key!, to);
      if (from !== undefined && from !== to && !calm()) el.animate([{ transform: `translateY(${from - to}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,0,.1,1)' });
    }
    old.current = next;
  }, [when]);
}
