import { useEffect, useRef, type RefObject } from 'react';

/** Marge (px) sous laquelle on considère que l'utilisateur lit le bas de la liste. */
const NEAR_BOTTOM_PX = 24;

/**
 * Garde une liste qui grandit (texte qui s'écrit, nouvelle réponse) calée sur son bas, tant que l'utilisateur n'a pas
 * remonté pour relire : s'il remonte, on ne l'en arrache pas ; s'il redescend en bas, le suivi reprend.
 */
export function useStickToBottom(scroller: RefObject<HTMLElement | null>, content: RefObject<HTMLElement | null>): void {
  const stick = useRef(true);
  useEffect(() => {
    const box = scroller.current;
    const inner = content.current;
    if (!box || !inner) return undefined;
    const onScroll = () => {
      stick.current = box.scrollHeight - box.scrollTop - box.clientHeight <= NEAR_BOTTOM_PX;
    };
    const follow = () => {
      if (stick.current) box.scrollTop = box.scrollHeight;
    };
    box.addEventListener('scroll', onScroll, { passive: true });
    const observer = new ResizeObserver(follow);
    observer.observe(inner);
    return () => {
      box.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, [scroller, content]);
}
