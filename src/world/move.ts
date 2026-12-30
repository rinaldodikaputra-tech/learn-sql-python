// Moving between scenes. Any click or key press ends the movement at once, so nobody ever waits for it.
import { useLayoutEffect, useRef, type RefObject } from 'react';
import { flushSync } from 'react-dom';

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export type Move = 'in' | 'out' | 'next' | 'back';

export function moveTo(change: () => void, move: Move = 'next') {
  if (!document.startViewTransition || calm() || document.hidden) { flushSync(change); return; }
  document.documentElement.dataset.move = move;
  const t = document.startViewTransition(() => flushSync(change));
  const skip = () => t.skipTransition();
  addEventListener('pointerdown', skip, true); addEventListener('keydown', skip, true); addEventListener('wheel', skip, { capture: true, passive: true });
  t.ready.catch(() => {});
  t.finished.catch(() => {}).then(() => { removeEventListener('pointerdown', skip, true); removeEventListener('keydown', skip, true); removeEventListener('wheel', skip, true); });
}

/** Everything inside "box" with a data-key slides from its old place to its new one when "when" changes. */
export function useGlide(box: RefObject<HTMLElement | null>, when: unknown) {
  const old = useRef(new Map<string, DOMRect>());
  useLayoutEffect(() => {
    const next = new Map<string, DOMRect>();
    for (const el of box.current?.querySelectorAll<HTMLElement>('[data-key]') ?? []) {
      const to = el.getBoundingClientRect(), from = old.current.get(el.dataset.key!);
      next.set(el.dataset.key!, to);
      if (from && !calm() && (from.left !== to.left || from.top !== to.top)) el.animate([{ translate: `${from.left - to.left}px ${from.top - to.top}px` }, { translate: '0 0' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    old.current = next;
  }, [when]);
}
