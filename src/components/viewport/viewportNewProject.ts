// Nouveau projet : le plateau et le tracé G-code de la scène sont vidés.
import { onApex } from '@/events/apexEvents';
import { clearPlate } from './viewportHistory';
import type { ViewportState } from './viewportState';

export function setupViewportNewProject(st: ViewportState) {
  st.offNewProject = onApex('apex-new-project', () => {
    clearPlate(st);
    st.gcodeLayer.unload();
    st.airCallout.setParsed(null);
    st.editController.refresh();
  });
}
