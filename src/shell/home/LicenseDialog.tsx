import React, { useEffect, useState } from 'react';
import { HomeDialog } from './HomeDialog';
import styles from './LicenseDialog.module.scss';
import { TextLink } from './TextLink';

const LICENSE_URL = 'https://www.gnu.org/licenses/agpl-3.0.html';

/** Texte de la licence, lu à la première ouverture. */
function useLicenseText(wanted: boolean): string {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    if (!wanted || text !== null) return undefined;
    let cancelled = false;
    fetch(`${import.meta.env.BASE_URL}agpl-3.0.txt`)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .catch(() => 'Texte indisponible hors ligne. Consultez gnu.org/licenses/agpl-3.0')
      .then((found) => !cancelled && setText(found));
    return () => {
      cancelled = true;
    };
  }, [wanted, text]);
  return text ?? 'Chargement du texte de la licence…';
}

export const LicenseDialog: React.FC<{ open: boolean; onClose: () => void; touch: boolean }> = ({ open, onClose, touch }) => {
  const text = useLicenseText(open);
  return (
    <HomeDialog title="GNU Affero General Public License v3" open={open} onClose={onClose} touch={touch}>
      <p className={styles.note}>
        Apex Studio et son code source sont publiés sous cette licence. Version officielle :{' '}
        <TextLink touch={touch} href={LICENSE_URL} tip={['Version officielle', 'Ouvre le texte de la licence sur gnu.org.']}>
          gnu.org/licenses/agpl-3.0
        </TextLink>
      </p>
      <pre className={styles.text} tabIndex={0}>
        {text}
      </pre>
    </HomeDialog>
  );
};
