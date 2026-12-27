import { memo } from 'react';
import { ApexButton } from '@/components/apex-ui/ApexButton';
import { bottomTip } from '@/components/edit-node/bottomTooltip';
import { sectionLabel, sectionRange } from './bandFormat';
import { unitStart, type BandModel } from './bandModel';
import { sectionColor } from './sectionColors';
import styles from './PreviewBand.module.scss';

/** Sections d'inclinaison en lecture seule ; un clic saute à leur début. Mémoïsée : `seek` doit être stable. */
export const TiltColumn = memo(({ model, seek }: { model: BandModel; seek: (index: number) => void }) => (
  <section className={styles.column}>
    <header className={styles.head}>
      <span className={styles.title}>Inclinaisons</span>
    </header>
    <ul className={styles.sections}>
      {model.sections.map((section, i) => (
        <li key={section.first}>
          <ApexButton
            size="sm"
            className={styles.section}
            onClick={() => seek(unitStart(model, section.first))}
            {...bottomTip(sectionLabel(section), 'Aller au début de cette section.')}
          >
            <span className={styles.swatch} style={{ background: sectionColor(section, i) }} />
            <span className={styles.sectionName}>{sectionLabel(section)}</span>
            <span className={styles.sectionRange}>{sectionRange(section, model.unit)}</span>
          </ApexButton>
        </li>
      ))}
    </ul>
    <p className={styles.note}>Régions du moteur : non transmises pour l'instant.</p>
  </section>
));
TiltColumn.displayName = 'TiltColumn';
