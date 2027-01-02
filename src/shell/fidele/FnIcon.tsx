import React from 'react';
import * as icons from '@/lib/icons';
import { RIBBON_ART, type RibbonIconName } from '@/lib/icons/ribbonArt';
import { RibbonIcon } from '@/lib/icons/ribbonIcons';
import { StateIcon } from '@/lib/icons/StateIcon';
import { OrcaIcon } from '@/lib/icons/orca/OrcaIcon';

const BY_NAME = new Map(Object.values(icons).map((icon) => [/\((.+)\)/.exec(icon.displayName ?? '')?.[1] ?? '', icon]));
const isRibbon = (name: string): name is RibbonIconName => name in RIBBON_ART;

export const iconOf = (name: string | undefined) => BY_NAME.get(name ?? '');

/** Icône par son nom : `o:fichier` pour un dessin en fichier, `e:nom` pour une icône à états, `r:nom` pour les dessins du ruban, sinon un glyphe du jeu maison. */
export const FnIcon: React.FC<{ name: string | undefined; size?: number; state?: number }> = ({ name = '', size = 16, state = 0 }) => {
  if (name === 'logo') return <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width={size} height={size} data-apex-logo />;
  if (name.startsWith('o:')) return <OrcaIcon file={name.slice(2)} size={size} />;
  if (name.startsWith('e:')) return <StateIcon name={name.slice(2)} state={state} size={size} />;
  const ribbon = name.startsWith('r:') ? name.slice(2) : '';
  // Les dessins du ruban ont une marge intérieure : à taille égale ils paraîtraient plus petits.
  if (isRibbon(ribbon)) return <RibbonIcon name={ribbon} size={Math.round(size * 1.25)} />;
  const Glyph = iconOf(name);
  return Glyph ? <Glyph size={size} aria-hidden /> : null;
};
