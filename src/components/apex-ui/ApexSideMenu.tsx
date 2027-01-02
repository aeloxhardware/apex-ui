import { useRef, useState, type ReactElement, type ReactNode } from 'react';
import clsx from 'clsx';
import * as Popover from '@radix-ui/react-popover';
import { usePortalRoot } from '../GpuWarningFrame';
import styles from './ApexSideMenu.module.scss';
import { BELOW_SELECTOR, roomBelow, SIDE_MENU_GAP } from './sideMenuRoom';

interface ApexSideMenuProps {
  /** Nom du choix : titre du menu. */
  title: string;
  /** Contrôle du panneau qui ouvre et referme le menu. */
  trigger: ReactElement;
  /** Précision à la suite du titre (« clic droit… »). */
  hint?: string | undefined;
  /** Texte du bandeau du bas quand la souris est sur le fond du menu. */
  help?: string | undefined;
  /** Côté du panneau où le menu se pose (à l'opposé du bord de la fenêtre que le panneau touche). */
  side?: 'left' | 'right';
  /** Menu large, pour des tuiles. */
  wide?: boolean;
  /** Contenu ; `close` referme le menu une fois le choix fait. */
  children: (close: () => void) => ReactNode;
}

/** Accroche du menu : la hauteur du contrôle, sur toute la largeur du panneau qui le contient. */
function besidePanel(control: HTMLElement | null): DOMRect {
  const row = control?.getBoundingClientRect() ?? new DOMRect();
  const panel = control?.closest('[data-apex-side-panel], [data-apex-chrome-panel]')?.getBoundingClientRect() ?? row;
  return new DOMRect(panel.left, row.top, panel.width, row.height);
}

/** Largeurs du menu, comme dans la feuille de style. */
const WIDTH = { narrow: 260, wide: 780 };

/** Marges du menu : sous le haut du panneau, au-dessus de l'Assistant et de la barre d'aide. */
function paddingOf(control: HTMLElement | null, side: 'left' | 'right', width: number) {
  const panel = besidePanel(control);
  const left = side === 'right' ? panel.right : panel.left - width - SIDE_MENU_GAP;
  const obstacles = [...document.querySelectorAll(BELOW_SELECTOR)].map((el) => el.getBoundingClientRect());
  const bottom = roomBelow(obstacles, { left, right: left + width + SIDE_MENU_GAP, height: window.innerHeight });
  return { top: 86, left: 12, right: 12, bottom };
}

/**
 * LE menu d'un choix pris dans un panneau : posé à côté du panneau, qui reste entièrement visible et ne bouge pas. Il
 * se déploie depuis le bord du panneau et ne recouvre ni l'Assistant ni la barre d'aide. Clic ailleurs, Échap ou nouveau clic sur le contrôle : il se referme.
 */
export function ApexSideMenu({ title, hint, help, trigger, side = 'right', wide = false, children }: ApexSideMenuProps) {
  const [open, setOpen] = useState(false);
  const control = useRef<HTMLButtonElement>(null);
  const anchor = useRef({ getBoundingClientRect: () => besidePanel(control.current) });
  const [padding, setPadding] = useState<ReturnType<typeof paddingOf>>();
  const onOpenChange = (next: boolean) => {
    if (next) setPadding(paddingOf(control.current, side, wide ? WIDTH.wide : WIDTH.narrow));
    setOpen(next);
  };
  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Anchor virtualRef={anchor} />
      <Popover.Trigger asChild ref={control}>
        {trigger}
      </Popover.Trigger>
      <Popover.Portal container={usePortalRoot()}>
        <Popover.Content
          className={clsx(styles.menu, wide && styles.wide)}
          side={side}
          align="start"
          sideOffset={SIDE_MENU_GAP}
          collisionPadding={padding ?? SIDE_MENU_GAP}
          aria-label={title}
          data-apex-chrome-panel
          data-apex-tooltip={help}
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <h4 className={styles.title}>{hint ? `${title} - ${hint}` : title}</h4>
          {children(() => setOpen(false))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
