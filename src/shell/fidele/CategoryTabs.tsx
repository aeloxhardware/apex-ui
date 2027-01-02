import React, { useEffect, useRef } from 'react';
import { ApexButton } from '@/components/apex-ui';
import { FadeScroller } from '@/components/FadeScroller';
import { SETTINGS_PAGES } from './catalogue';
import styles from './CategoryTabs.module.scss';
import { wheelTarget } from './tabScroll';

/** La molette fait défiler la rangée de côté. Écouteur direct : ceux de React sont passifs et ne peuvent pas retenir la page. */
function useWheelScroll(ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const row = ref.current;
    if (!row) return undefined;
    let target: number | null = null;
    const onWheel = (e: WheelEvent) => {
      const max = row.scrollWidth - row.clientWidth;
      if (max <= 0 || e.deltaY === 0) return;
      e.preventDefault();
      target = wheelTarget({ left: row.scrollLeft, target, max }, e.deltaY);
      row.scrollTo({ left: target, behavior: 'smooth' });
    };
    const onEnd = () => {
      target = null;
    };
    row.addEventListener('wheel', onWheel, { passive: false });
    row.addEventListener('scrollend', onEnd);
    return () => {
      row.removeEventListener('wheel', onWheel);
      row.removeEventListener('scrollend', onEnd);
    };
  }, [ref]);
}

/**
 * Pages de réglages, sur une seule ligne : le bout s'estompe tant qu'il en reste à voir. L'onglet choisi se place au milieu,
 * donc cliquer le dernier visible découvre les suivants.
 */
export const CategoryTabs: React.FC<{ current: number; onChange: (index: number) => void }> = ({ current, onChange }) => {
  const row = useRef<HTMLDivElement>(null);
  const chosen = useRef<HTMLButtonElement>(null);
  useWheelScroll(row);
  useEffect(() => {
    const [tab, view] = [chosen.current, row.current];
    if (!tab || !view) return;
    view.scrollTo({ left: tab.offsetLeft - (view.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' });
  }, [current]);
  return (
    <div role="tablist" aria-label="Catégories de réglages">
      <FadeScroller ref={row} className={styles.row}>
        {SETTINGS_PAGES.map(({ title }, index) => (
          <ApexButton
            key={title}
            ref={index === current ? chosen : undefined}
            role="tab"
            aria-selected={index === current}
            className={styles.tab}
            data-apex-tooltip={`Réglages : ${title.toLowerCase()}.`}
            onClick={() => onChange(index)}
          >
            {title}
          </ApexButton>
        ))}
      </FadeScroller>
    </div>
  );
};
