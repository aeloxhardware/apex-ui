import React, { useLayoutEffect, useRef, useState } from 'react';
import { motion, type Variants } from 'framer-motion';
import { Pencil, RotateCcw, User, X } from '@/lib/icons';
import { AmsBackdrop } from './AmsBackdrop';
import { AmsSpool } from './AmsSpool';
import { SpoolFlight } from './SpoolFlight';
import { DiscardChangesDialog } from './DiscardChangesDialog';
import { SPOOL_SHADOW } from './spoolShadow';
import { FINISH_CHOICES, NUM_FIELDS, draftOf, isDirty } from './filamentSheetData';
import { ApexNumberField } from '@/components/ApexNumberField';
import { ApexTextField } from '@/components/apex-ui';
import { bottomTip } from '@/components/edit-node/bottomTooltip';
import { CLOSE_TIP, SHEET_CANCEL_TIP, SHEET_EDIT_TIP, SHEET_REVERT_TIP, SHEET_SAVE_TIP, spoolTip } from '@/utils/amsTooltips';
import { brandOf, finishLabel, materialNameOf, rangeText, withUnit } from '@/utils/filamentText';
import type { FilamentProfile } from '@/utils/filamentCatalog';
import type { FilamentEdits } from '@/utils/userFilaments';
import styles from './AmsOverlays.module.scss';

interface SheetProps {
  profile: FilamentProfile;
  /** Couleur de la bobine dans l'AMS. */
  color: string;
  /** Bobine cliquée dans l'AMS (écran) : elle s'agrandit et vole jusqu'à la fiche, qui n'apparaît qu'ensuite. */
  from?: DOMRect | undefined;
  /** Rectangle actuel de la bobine dans l'AMS, où elle retourne à la fermeture. */
  backRect?: (() => DOMRect | null) | undefined;
  /** Profil d'usine dont celui-ci est une copie (pour y revenir), s'il existe. */
  factory: FilamentProfile | undefined;
  onSave: (edits: FilamentEdits) => void;
  onRevert: () => void;
  onClose: () => void;
}

// Cascade des informations : chaque ligne (libellé + valeur) glisse vers la gauche en s'affichant, vers la droite en partant.
const ROW_VARIANTS: Variants = {
  hidden: (i: number) => ({ opacity: 0, x: 28, transition: { delay: i * 0.012, duration: 0.2, ease: 'easeIn' } }),
  shown: (i: number) => ({ opacity: 1, x: 0, transition: { delay: 0.05 + i * 0.012, duration: 0.3, ease: [0.22, 1, 0.36, 1] } }),
};

const Row: React.FC<{ label: string; i: number; children: React.ReactNode }> = ({ label, i, children }) => (
  <>
    <motion.dt variants={ROW_VARIANTS} custom={i}>
      {label}
    </motion.dt>
    <motion.dd variants={ROW_VARIANTS} custom={i}>
      {children}
    </motion.dd>
  </>
);

/** Liste des lignes de la fiche : montre (`shown`) ou retire ses lignes en cascade. */
const Rows: React.FC<{ shown: boolean; children: React.ReactNode }> = ({ shown, children }) => (
  <motion.dl className={styles.sheetRows} initial="hidden" animate={shown ? 'shown' : 'hidden'}>
    {children}
  </motion.dl>
);

/** Lecture seule : tous les champs du profil. */
const SheetView: React.FC<{ profile: FilamentProfile; shown: boolean }> = ({ profile, shown }) => (
  <Rows shown={shown}>
    <Row label="Type" i={0}>
      {profile.type ?? '—'}
    </Row>
    <Row label="Aspect" i={1}>
      {finishLabel(profile.finish)}
    </Row>
    {NUM_FIELDS.map((f, k) => (
      <Row key={f.key} label={f.label} i={2 + k}>
        {withUnit(profile[f.key], f.unit)}
      </Row>
    ))}
    <Row label="Plage de buse" i={2 + NUM_FIELDS.length}>
      {rangeText(profile.nozzle_temp_range)}
    </Row>
    <Row label="Fabricant du profil" i={3 + NUM_FIELDS.length}>
      {profile.vendor}
    </Row>
    <Row label="Source" i={4 + NUM_FIELDS.length}>
      {profile.user ? 'Profil utilisateur (copie)' : profile.orca_source}
    </Row>
  </Rows>
);

/** Édition : le brouillon part du profil ; l'enregistrement crée une copie (cf. userFilaments.ts). */
const SheetEdit: React.FC<{ draft: FilamentEdits; setDraft: (d: FilamentEdits) => void; shown: boolean }> = ({
  draft,
  setDraft,
  shown,
}) => {
  const range = draft.nozzle_temp_range ?? [null, null];
  return (
    <Rows shown={shown}>
      <Row label="Type" i={0}>
        <ApexTextField value={draft.type ?? ''} onChange={(e) => setDraft({ ...draft, type: e.target.value || null })} />
      </Row>
      <Row label="Aspect" i={1}>
        <div className={styles.finishChoices}>
          {FINISH_CHOICES.map((f) => (
            <button
              key={f ?? 'none'}
              type="button"
              className={draft.finish === f ? styles.choiceActive : styles.choice}
              onClick={() => setDraft({ ...draft, finish: f })}
            >
              {finishLabel(f)}
            </button>
          ))}
        </div>
      </Row>
      {NUM_FIELDS.map((f, k) => (
        <Row key={f.key} label={f.label} i={2 + k}>
          <ApexNumberField
            value={draft[f.key] ?? null}
            nullable
            min={f.min}
            step={f.step}
            suffix={f.unit}
            ariaLabel={f.label}
            onChange={(v) => setDraft({ ...draft, [f.key]: v })}
          />
        </Row>
      ))}
      <Row label="Plage de buse" i={2 + NUM_FIELDS.length}>
        <span className={styles.rangeFields}>
          <ApexNumberField
            value={range[0]}
            nullable
            min={0}
            suffix="°C"
            ariaLabel="Buse minimale"
            onChange={(v) => setDraft({ ...draft, nozzle_temp_range: [v, range[1]] })}
          />
          <ApexNumberField
            value={range[1]}
            nullable
            min={0}
            suffix="°C"
            ariaLabel="Buse maximale"
            onChange={(v) => setDraft({ ...draft, nozzle_temp_range: [range[0], v] })}
          />
        </span>
      </Row>
    </Rows>
  );
};

/** En-tête : bobine, nom, marque, crayon d'édition (hors édition) et fermeture. */
const SheetHead: React.FC<{
  profile: FilamentProfile;
  editing: boolean;
  onEdit: () => void;
  onClose: () => void;
}> = ({ profile, editing, onEdit, onClose }) => {
  const edited = profile.user === true;
  return (
    <div className={styles.sheetHead}>
      <div className={styles.sheetTitle}>
        <h2>{materialNameOf(profile)}</h2>
        <div className={styles.cardBrand}>
          {brandOf(profile)}
          {edited && (
            <span className={styles.userBadge}>
              <User size={12} /> Modifié par l'utilisateur
            </span>
          )}
        </div>
      </div>
      {!editing && (
        <button
          type="button"
          className={styles.iconButton}
          aria-label="Éditer le profil"
          onClick={onEdit}
          {...bottomTip('Éditer', SHEET_EDIT_TIP)}
        >
          <Pencil size={16} />
        </button>
      )}
      <button type="button" className={styles.iconButton} aria-label="Fermer" onClick={onClose} {...bottomTip('Fermer', CLOSE_TIP)}>
        <X size={16} />
      </button>
    </div>
  );
};

/** Pied : « revenir au profil d'usine » (profil modifié, hors édition) ou annuler / enregistrer une copie (édition). */
const SheetFoot: React.FC<{
  editing: boolean;
  canRevert: boolean;
  dirty: boolean;
  onRevert: () => void;
  onCancel: () => void;
  onSave: () => void;
}> = ({ editing, canRevert, dirty, onRevert, onCancel, onSave }) => (
  <div className={styles.sheetFoot}>
    {!editing && canRevert && (
      <button type="button" className={styles.textButton} onClick={onRevert} {...bottomTip("Profil d'usine", SHEET_REVERT_TIP)}>
        <RotateCcw size={14} /> Revenir au profil d'usine
      </button>
    )}
    {editing && (
      <>
        <span className={styles.footNote}>Le profil d'origine n'est jamais modifié : l'enregistrement crée une copie.</span>
        <button type="button" className={styles.textButton} onClick={onCancel} {...bottomTip('Annuler', SHEET_CANCEL_TIP)}>
          Annuler
        </button>
        <button
          type="button"
          className={styles.primaryButton}
          disabled={!dirty}
          onClick={onSave}
          {...bottomTip('Enregistrer', SHEET_SAVE_TIP)}
        >
          Enregistrer une copie
        </button>
      </>
    )}
  </div>
);

interface Flight {
  from: DOMRect;
  to: DOMRect;
}

/** Trajet de la bobine entre l'AMS et la fiche : mesure de l'arrivée, puis retour à la fermeture. */
function useSpoolTrip({ from, backRect, onClose }: Pick<SheetProps, 'from' | 'backRect' | 'onClose'>) {
  const spoolRef = useRef<HTMLDivElement>(null);
  const [to, setTo] = useState<DOMRect | null>(null);
  const [landed, setLanded] = useState(from === undefined);
  // La bobine de la fiche est mesurée (cachée) avant le premier affichage : c'est l'arrivée du vol.
  useLayoutEffect(() => {
    if (from && spoolRef.current) setTo(spoolRef.current.getBoundingClientRect());
  }, [from]);
  const [back, setBack] = useState<Flight | null>(null);
  // Fermer : la fiche s'estompe et la bobine revient à sa place dans l'AMS ; la fiche n'est retirée qu'à son arrivée.
  const requestClose = () => {
    if (back) return;
    const target = landed ? backRect?.() : null;
    const start = spoolRef.current?.getBoundingClientRect();
    if (target && start) setBack({ from: start, to: target });
    else onClose();
  };
  const arrival: Flight | null = from && to && !landed ? { from, to } : null;
  return { spoolRef, landed, arrival, back, land: () => setLanded(true), requestClose };
}

/** Cadre de la fiche : glisse et apparaît avec le vol de la bobine, s'efface à la fermeture. */
const SheetFrame: React.FC<{ open: boolean; slideIn: boolean; profile: FilamentProfile; children: React.ReactNode }> = ({
  open,
  slideIn,
  profile,
  children,
}) => (
  <motion.div
    className={styles.sheet}
    initial={{ opacity: slideIn ? 0 : 1, x: slideIn ? 48 : 0 }}
    animate={{ opacity: open ? 1 : 0, x: open ? 0 : 48 }}
    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    style={{ pointerEvents: open ? 'auto' : 'none' }}
    {...bottomTip(materialNameOf(profile), spoolTip(profile))}
  >
    {children}
  </motion.div>
);

/** Ce que la fiche affiche du profil et de son brouillon. */
const sheetState = (profile: FilamentProfile, draft: FilamentEdits | null) => ({
  finish: draft?.finish ?? profile.finish,
  label: profile.type ?? '',
  dirty: draft !== null && isDirty(draft, profile),
});

/**
 * Fiche technique complète d'un filament. Le crayon passe en édition ; l'enregistrement ne touche JAMAIS le profil
 * d'origine (usine ou utilisateur) : il crée « [profil] - Copie (n) » et la bobine passe dessus. Pour un profil modifié,
 * « revenir au profil d'usine » reprend le profil d'origine et conserve la copie.
 */
export const FilamentSheet: React.FC<SheetProps> = ({ profile, color, from, backRect, factory, onSave, onRevert, onClose }) => {
  const [draft, setDraft] = useState<FilamentEdits | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const { spoolRef, landed, arrival, back, land, requestClose } = useSpoolTrip({ from, backRect, onClose });
  // La fenêtre et le vol de la bobine partent ensemble et s'achèvent ensemble (0,5 s) ; seule la vraie bobine attend l'arrivée.
  const open = back === null;
  const { finish, label, dirty } = sheetState(profile, draft);
  // Annuler : sans modification, on quitte l'édition ; avec, on demande d'abord confirmation.
  const cancelEdit = () => (dirty ? setConfirmDiscard(true) : setDraft(null));
  return (
    <>
      <AmsBackdrop onClose={requestClose} level={2} fading={back !== null}>
        <div className={styles.sheetWrap}>
          <SheetFrame open={open} slideIn={from !== undefined} profile={profile}>
            <div className={styles.sheetBody}>
              <SheetHead profile={profile} editing={draft !== null} onEdit={() => setDraft(draftOf(profile))} onClose={requestClose} />
              {draft === null ? <SheetView profile={profile} shown={open} /> : <SheetEdit draft={draft} setDraft={setDraft} shown={open} />}
              <SheetFoot
                editing={draft !== null}
                canRevert={profile.user === true && factory !== undefined}
                dirty={dirty}
                onRevert={onRevert}
                onCancel={cancelEdit}
                onSave={() => {
                  if (draft) onSave(draft);
                  setDraft(null);
                }}
              />
            </div>
          </SheetFrame>
          <div
            ref={spoolRef}
            className={styles.sheetSpool}
            style={{ visibility: landed && open ? 'visible' : 'hidden', filter: SPOOL_SHADOW }}
          >
            <AmsSpool color={color} finish={finish} />
          </div>
        </div>
      </AmsBackdrop>
      {/* Hors du fond : celui-ci démonte son contenu au bout de 0,4 s, avant la fin du vol de retour (0,5 s), dont l'arrivée ferme la fiche. */}
      {arrival && (
        <SpoolFlight
          from={arrival.from}
          to={() => spoolRef.current?.getBoundingClientRect() ?? arrival.to}
          color={color}
          finish={finish}
          toAms={false}
          label={label}
          onDone={land}
        />
      )}
      <DiscardChangesDialog
        open={confirmDiscard}
        onConfirm={() => {
          setConfirmDiscard(false);
          setDraft(null);
        }}
        onCancel={() => setConfirmDiscard(false)}
      />
      {back && (
        <SpoolFlight
          from={back.from}
          to={() => backRect?.() ?? back.to}
          color={color}
          finish={finish}
          toAms
          label={label}
          onDone={onClose}
        />
      )}
    </>
  );
};
