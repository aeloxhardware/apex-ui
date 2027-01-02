import React, { useLayoutEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { CustomTooltip } from '../CustomTooltip';
import styles from './ApexTabs.module.scss';

export interface ApexTab<T extends string> {
  id: T;
  label: string;
  /** Texte de l'infobulle (bas de l'écran). */
  desc: string;
}

interface ApexTabsProps<T extends string> {
  tabs: readonly ApexTab<T>[];
  value: T;
  onChange: (id: T) => void;
  ariaLabel: string;
}

/** Rangée d'onglets à pastille coulissante (même rendu que le sélecteur de ModelingSidebar). */
export function ApexTabs<T extends string>({ tabs, value, onChange, ariaLabel }: ApexTabsProps<T>) {
  const bar = useRef<HTMLDivElement>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const [indicator, setIndicator] = useState<React.CSSProperties>({});

  useLayoutEffect(() => {
    const element = bar.current;
    if (!element) return undefined;
    const measure = () => {
      const button = buttons.current.get(value);
      if (!button) return;
      // offsetLeft/offsetTop : relatifs à la barre (position: relative), insensibles à l'animation d'entrée.
      // L'enveloppe de l'infobulle est remise en `static` pour qu'ils restent mesurés depuis la barre.
      setIndicator({
        width: button.offsetWidth,
        height: button.offsetHeight,
        left: button.offsetLeft,
        top: button.offsetTop,
        opacity: 1,
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [value]);

  return (
    <div ref={bar} className={styles.bar} role="tablist" aria-label={ariaLabel}>
      <div className={styles.indicator} style={indicator} />
      {tabs.map(({ id, label, desc }) => (
        <CustomTooltip key={id} content={label} description={desc} inline wrapperStyle={{ position: 'static' }}>
          <button
            type="button"
            role="tab"
            aria-selected={value === id}
            ref={(el) => {
              if (el) buttons.current.set(id, el);
            }}
            className={clsx(styles.tab, { [styles.active]: value === id })}
            onClick={() => onChange(id)}
          >
            {label}
          </button>
        </CustomTooltip>
      ))}
    </div>
  );
}
