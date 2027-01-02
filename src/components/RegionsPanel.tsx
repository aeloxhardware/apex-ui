// Liste des régions du dernier tranchage (R-048) : numéro et couleur, survol qui allume la région, double-clic pour
// renommer. Textes à valider.
import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { emitApex } from '@/events/apexEvents';
import { ApexTextField, ApexToggle } from '@/components/apex-ui';
import { CustomTooltip } from '@/components/CustomTooltip';
import { regionColor, SMALL_REGION_FACES, type Region } from '@/utils/regions';
import { regionStore } from '@/utils/regionStore';
import styles from './RegionsPanel.module.scss';

const RENAME_HELP = 'Survoler pour allumer la région, double-cliquer pour la renommer. Un nom vide rend le numéro.';

const Row: React.FC<{ region: Region; index: number; name: string | undefined }> = ({ region, index, name }) => {
  const [editing, setEditing] = useState(false);
  const label = name ?? `Région ${index + 1}`;
  const save = (value: string) => {
    regionStore.rename(region, value === `Région ${index + 1}` ? '' : value);
    setEditing(false);
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') save(e.currentTarget.value);
    if (e.key === 'Escape') setEditing(false);
  };
  return (
    <CustomTooltip content={label} description={RENAME_HELP}>
      <li
        className={styles.row}
        onPointerEnter={() => regionStore.setHovered(region.id)}
        onPointerLeave={() => regionStore.setHovered(null)}
        onDoubleClick={() => setEditing(true)}
      >
        <span className={styles.swatch} style={{ background: regionColor(index) }}>
          {index + 1}
        </span>
        {editing ? (
          <ApexTextField
            autoFocus
            defaultValue={label}
            aria-label="Nom de la région"
            onKeyDown={onKeyDown}
            onBlur={(e) => save(e.target.value)}
            onFocus={(e) => e.target.select()}
          />
        ) : (
          <span className={styles.name}>{label}</span>
        )}
      </li>
    </CustomTooltip>
  );
};

/** Annonce la hauteur du panneau (il occupe le coin inférieur gauche) : l'Assistant s'élève au-dessus de lui. */
function useAnnounceHeight(ref: React.RefObject<HTMLElement | null>, present: boolean): void {
  useEffect(() => {
    const el = ref.current;
    if (!present || !el) return undefined;
    const announce = () => emitApex('apex-corner-panel', { height: el.getBoundingClientRect().height });
    announce();
    const observer = new ResizeObserver(announce);
    observer.observe(el);
    return () => {
      observer.disconnect();
      emitApex('apex-corner-panel', { height: 0 });
    };
  }, [ref, present]);
}

export const RegionsPanel: React.FC = () => {
  const { set, names, shown } = useSyncExternalStore(regionStore.subscribe, regionStore.getState);
  const [small, setSmall] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const present = !!set && set.regions.length > 0;
  useAnnounceHeight(panel, present);
  // Quitter la Prévisualisation rend la pièce : les régions ne restent pas affichées sans leur panneau.
  useEffect(() => () => regionStore.setShown(false), []);
  if (!set || set.regions.length === 0) return null;
  const numbered = set.regions.map((region, index) => ({ region, index }));
  const hiddenCount = numbered.filter(({ region }) => region.faces.length < SMALL_REGION_FACES).length;
  const listed = numbered.filter(({ region }) => small || region.faces.length >= SMALL_REGION_FACES);
  return (
    <section ref={panel} className={styles.panel} data-apex-chrome-panel>
      <CustomTooltip content="Régions" description="Affiche la pièce découpée en régions, une couleur par région.">
        <label className={styles.head}>
          <span>Régions ({set.regions.length})</span>
          <ApexToggle checked={shown} aria-label="Afficher les régions" onChange={regionStore.setShown} />
        </label>
      </CustomTooltip>
      {shown && (
        <ul className={styles.list}>
          {listed.map(({ region, index }) => (
            <Row key={region.id} region={region} index={index} name={names.get(region.id)} />
          ))}
        </ul>
      )}
      {shown && hiddenCount > 0 && (
        <CustomTooltip content="Petites régions" description={`Régions de moins de ${SMALL_REGION_FACES} faces.`}>
          <label className={styles.head}>
            <span>Petites régions ({hiddenCount})</span>
            <ApexToggle checked={small} aria-label="Petites régions" onChange={setSmall} />
          </label>
        </CustomTooltip>
      )}
    </section>
  );
};
