import React, { useEffect, useRef, useState } from 'react';
import { Download, Play, Square } from '@/lib/icons';
import { SOUND_LIBRARY, type LibrarySound } from '@/utils/soundLibrary';
import { HomeButton } from './HomeButton';
import { HomeDialog } from './HomeDialog';
import styles from './SoundLibrary.module.scss';

/** Télécharge le fichier sous son nom d'origine (blob : fonctionne aussi pour une URL de ressource empaquetée). */
async function downloadSound(sound: LibrarySound) {
  try {
    const blob = await (await fetch(sound.src)).blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = sound.filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  } catch (error) {
    console.error(`Téléchargement impossible : ${sound.filename}`, error);
  }
}

/** Un seul son à la fois ; fermer la bibliothèque l'arrête. */
function usePlayer(open: boolean) {
  const [playing, setPlaying] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const stop = () => {
    audio.current?.pause();
    audio.current = null;
    setPlaying(null);
  };
  const toggle = (sound: LibrarySound) => {
    stop();
    if (playing === sound.id) return;
    const next = new Audio(sound.src);
    const over = () => setPlaying((id) => (id === sound.id ? null : id));
    next.onended = over;
    audio.current = next;
    setPlaying(sound.id);
    void next.play().catch(over);
  };
  useEffect(() => (open ? stop : undefined), [open]);
  return { playing, toggle };
}

interface SoundRowProps {
  sound: LibrarySound;
  playing: boolean;
  onToggle: () => void;
  touch: boolean;
}

const SoundRow: React.FC<SoundRowProps> = ({ sound, playing, onToggle, touch }) => (
  <article className={styles.sound}>
    <div className={styles.text}>
      <h4 className={styles.name}>{sound.title}</h4>
      <p className={styles.description}>{sound.description}</p>
    </div>
    <HomeButton
      name={playing ? 'Arrêter' : 'Écouter'}
      help={playing ? 'Arrête la lecture.' : `Joue le son « ${sound.title} ».`}
      label={null}
      icon={playing ? <Square size={14} /> : <Play size={14} />}
      touch={touch}
      onClick={onToggle}
    />
    <HomeButton
      name="Télécharger"
      help={`Enregistre le son « ${sound.title} » sur votre ordinateur.`}
      icon={<Download size={14} />}
      touch={touch}
      onClick={() => void downloadSound(sound)}
    />
  </article>
);

/** Bibliothèque de sons : chaque son d'Apex, l'endroit où il est joué, de quoi l'écouter et le télécharger. */
export const SoundLibrary: React.FC<{ open: boolean; onClose: () => void; touch: boolean }> = ({ open, onClose, touch }) => {
  const { playing, toggle } = usePlayer(open);
  return (
    <HomeDialog title="Bibliothèque de sons" open={open} onClose={onClose} touch={touch}>
      <div className={styles.list}>
        {SOUND_LIBRARY.map((section) => (
          <section key={section.title}>
            <h3 className={styles.group}>{section.title}</h3>
            {section.sounds.map((sound) => (
              <SoundRow key={sound.id} sound={sound} playing={playing === sound.id} onToggle={() => toggle(sound)} touch={touch} />
            ))}
          </section>
        ))}
      </div>
    </HomeDialog>
  );
};
