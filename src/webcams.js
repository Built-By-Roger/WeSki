// The link to a resort's own webcam page (issue #1055), opened outside the app: no pictures are taken into the app. The
// addresses are in src/webcams.json; how each was checked: docs/APP_SCREENS.md, "Webcams".
import { t } from './i18n.js';
import { esc } from './safetext.js';
import WEBCAMS from './webcams.json';

export function webcamLink(id) {
  const url = Object.hasOwn(WEBCAMS, id ?? '') ? WEBCAMS[id] : null;
  return url ? `<p class="webcams"><a class="btn alt" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${t('Webcams on the resort’s website')} ↗</a></p>` : '';
}
