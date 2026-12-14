// Inline-handler bridge: several legacy modules render HTML with inline
// `onclick="fn(...)"` attributes, but ES modules do not expose their
// module-scoped functions as globals. This module (imported last) re-exposes
// exactly the functions referenced from inline handlers onto `window`.
import { openRelationGraph, closeGraphView } from './features/result/graph-view.mjs';
import { exportResultAsPdf } from './features/result/pdf-export.mjs';
import { openStoryMode } from './features/story/story-mode.mjs';
import { openTopicHub } from './features/topic-hub.mjs';
import { relClick } from './features/search/run-query.mjs';
import { renderResult, shareResult } from './features/result/render.mjs';
import { selectMode } from './features/search/gateway.mjs';
import { setReadingDepth } from './features/reading-depth.mjs';
import { toggleFavorite, switchToTopicAndSearch } from './features/journey.mjs';
import { escH } from './features/gate/gate-shell.mjs';

const handlers = {
  openRelationGraph, closeGraphView, exportResultAsPdf, openStoryMode, openTopicHub,
  relClick, renderResult, shareResult, selectMode, setReadingDepth,
  toggleFavorite, switchToTopicAndSearch, escH,
};

for (const [name, fn] of Object.entries(handlers)) {
  if (typeof fn === 'function') window[name] = fn;
}
