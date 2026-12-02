import { createRoot } from 'react-dom/client';
import '@/index.css';
import AssistantPillLab from './AssistantPillLab';

const root = document.getElementById('root');
if (root) createRoot(root).render(<AssistantPillLab />);
