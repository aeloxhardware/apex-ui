import React, { useEffect, useState } from 'react';
import { DEFAULT_UI_THEME, reportThemeFailure, useUiTheme } from '@/utils/uiThemePrefs';
import { BUILTIN_THEME, loadTheme, type LoadedTheme } from './themes';
import type { ShellProps } from './shellTypes';

/** Affiche le thème choisi. Pendant qu'un autre se charge, celui en place reste affiché. */
export const ShellHost: React.FC<ShellProps> = (props) => {
  const { chosen } = useUiTheme();
  const [theme, setTheme] = useState<LoadedTheme | null>(chosen === DEFAULT_UI_THEME ? BUILTIN_THEME : null);
  useEffect(() => {
    let cancelled = false;
    void loadTheme(chosen).then((loaded) => {
      if (cancelled) return;
      if (loaded.failed) reportThemeFailure(chosen);
      setTheme(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [chosen]);
  if (!theme) return null;
  const { Shell } = theme;
  return <Shell {...props} />;
};
