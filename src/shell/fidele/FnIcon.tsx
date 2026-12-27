import React from 'react';
import * as icons from '@/lib/icons';
import { RIBBON_ART, type RibbonIconName } from '@/lib/icons/ribbonArt';
import { RibbonIcon } from '@/lib/icons/ribbonIcons';

const BY_NAME = new Map(Object.values(icons).map((icon) => [/\((.+)\)/.exec(icon.displayName ?? '')?.[1] ?? '', icon]));
const isRibbon = (name: string): name is RibbonIconName => name in RIBBON_ART;

export const iconOf = (name: string | undefined) => BY_NAME.get(name ?? '');

/** Icône nommée par le catalogue : `r:nom` pour les dessins du ruban, sinon un glyphe du jeu maison. */
export const FnIcon: React.FC<{ name: string | undefined; size?: number }> = ({ name, size = 16 }) => {
  if (name === 'logo') return <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width={size} height={size} data-apex-logo />;
  const ribbon = name?.startsWith('r:') ? name.slice(2) : '';
  // Les dessins du ruban ont une marge intérieure : à taille égale ils paraîtraient plus petits.
  if (isRibbon(ribbon)) return <RibbonIcon name={ribbon} size={Math.round(size * 1.25)} />;
  const Glyph = iconOf(name);
  return Glyph ? <Glyph size={size} aria-hidden /> : null;
};
