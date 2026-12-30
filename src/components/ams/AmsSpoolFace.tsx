import React from 'react';
import { AmsSpool } from './AmsSpool';
import { labelColor } from './amsLabelColor';
import type { AmsEntry } from './amsSpoolsState';
import type { FilamentProfile } from '@/utils/filamentCatalog';
import styles from './AmsBox.module.scss';

/** Une bobine de l'AMS avec son profil (pour la copie floutée du « + »). */
export interface GhostSpool {
  entry: AmsEntry;
  profile: FilamentProfile | undefined;
}

/** La bobine dessinée (joues, filament, aspect) et, posé dessus à la verticale, le matériau de son profil. */
export const AmsSpoolFace: React.FC<GhostSpool> = ({ entry, profile }) => (
  <>
    <AmsSpool color={entry.color} finish={profile?.finish ?? null} />
    <span className={styles.material} data-ams-label="" style={{ color: labelColor(entry.color) }}>
      {profile?.type ?? ''}
    </span>
  </>
);
