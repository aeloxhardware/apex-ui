import React from 'react';
import { useCommands } from './actions';
import { MULTI_AXIS_PAGE, settingOf, type Level } from './catalogue';
import { CloneDialog } from './CloneDialog';
import type { CommandContext } from './commands';
import { QuickAccess } from './QuickAccess';
import type { QuickEntry } from './quickSearch';
import { showSetting } from './settingsTarget';
import { useQuickKeys } from './useQuickKeys';

const LEVELS: readonly Level[] = ['simple', 'advanced', 'expert'];

/** Montre un réglage dans Traitement : portée globale, niveau qui le laisse voir, panneau ouvert. */
function revealSetting({ settings, layout, shell: { nav } }: CommandContext, { id, page }: Extract<QuickEntry, { kind: 'setting' }>) {
  const needed = settingOf(id)?.level ?? 'simple';
  settings.setScope('global');
  const multiAxis = page === MULTI_AXIS_PAGE;
  const level = multiAxis ? settings.axesLevel : settings.level;
  if (LEVELS.indexOf(needed) > LEVELS.indexOf(level)) (multiAxis ? settings.setAxesLevel : settings.setLevel)(needed);
  if (nav.current !== 'box' && nav.current !== 'layers') nav.goTo('box');
  layout.showSettings();
  showSetting({ id, page });
}

/** Boîtes ouvertes par une commande, et raccourcis des commandes ; communes aux thèmes. */
export const CommandDialogs: React.FC<{ context: CommandContext }> = ({ context }) => {
  const { actions } = useCommands();
  const { open, show } = context.dialogs;
  useQuickKeys(context.shell.nav.current, actions);
  const close = () => show(null);
  if (open === 'clone') return <CloneDialog onClose={close} />;
  if (open === null) return null;
  return (
    <QuickAccess
      scope={open === 'settings' ? 'settings' : 'all'}
      actions={actions}
      onSetting={(entry) => revealSetting(context, entry)}
      onClose={close}
    />
  );
};
