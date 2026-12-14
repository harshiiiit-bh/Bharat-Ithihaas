// Application entry point.
// 1. Boots the migrated legacy runtime in its original order so every existing
//    feature (timeline, search, dossiers, quizzes, trees, story mode, etc.)
//    stays fully operational.
// 2. Loads the new Bharat Systems layer (historical atlas, archives, quality
//    dashboard, etc.) once the legacy runtime has initialized.
import '../styles/studio.css';
import '../features/studio/commandPalette.css';
import '../features/studio/researchDesk.css';
import '../features/studio/chronosphere.css';
import '../legacy/index.mjs';
import { initHistorian } from '../features/historian/index';

function start(): void {
  initHistorian();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start, { once: true });
} else {
  start();
}
