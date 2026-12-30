import React from 'react';
import clsx from 'clsx';
import { ApexButton } from '@/components/apex-ui';
import { bottomTip } from '@/components/edit-node/bottomTooltip';
import styles from './TextLink.module.scss';

interface TextLinkProps {
  children: React.ReactNode;
  /** Page à ouvrir ; sans elle, `onClick` agit dans Apex. */
  href?: string;
  onClick?: () => void;
  /** Nom et rôle du lien, dans la barre d'aide. */
  tip: [title: string, help: string];
  touch: boolean;
}

/** Lien au fil d'un texte de l'Accueil. */
export const TextLink: React.FC<TextLinkProps> = ({ children, href, onClick, tip, touch }) => {
  const className = clsx(styles.link, touch && styles.touch);
  if (href === undefined) {
    return (
      <ApexButton className={className} {...bottomTip(...tip)} onClick={onClick}>
        {children}
      </ApexButton>
    );
  }
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer" {...bottomTip(...tip)}>
      {children}
    </a>
  );
};
