// Nouveau projet : le plateau et le tracé G-code de la scène sont vidés.
import { onApex } from '@/events/apexEvents';
import { resetPlates } from '@/utils/plates';
import { clearPlate } from './viewportHistory';
import type { ViewportState } from './viewportState';

export function setupViewportNewProject(st: ViewportState) {
  st.offNewProject = onApex('apex-new-project', () => {
    clearPlate(st);
    resetPlates();
    st.gcodeLayer.unload();
    st.airCallout.setParsed(null);
    st.editController.refresh();
  });
}
