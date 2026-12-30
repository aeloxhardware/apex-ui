import { useEffect, useState } from 'react';

const windowSize = () => ({ width: window.innerWidth, height: window.innerHeight });

/** Taille de la fenêtre, suivie pendant qu'on la redimensionne. */
export function useWindowSize() {
  const [size, setSize] = useState(windowSize);
  useEffect(() => {
    const onResize = () => setSize(windowSize());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return size;
}
