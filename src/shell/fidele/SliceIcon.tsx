import React, { useSyncExternalStore } from 'react';
import { StateIcon } from '@/lib/icons/StateIcon';
import { sliceController } from '@/utils/sliceController';

const STATE_OF = { idle: 0, cancelled: 0, running: 1, done: 2, failed: 3 } as const;

/** Icône de « Découper » : la lame descend pendant le tranchage, puis une coche ou une croix. */
export const SliceIcon: React.FC<{ size: number }> = ({ size }) => {
  const phase = useSyncExternalStore(sliceController.subscribe, () => sliceController.getState().phase);
  return <StateIcon name="decouper" state={STATE_OF[phase]} size={size} />;
};
