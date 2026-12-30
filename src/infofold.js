// "Credits and information", closed at the very bottom of a panel (Connor, 2026-12-30): credits, sources and how a number
// was made never stand between one piece of information and the next. A panel marks such a line where it writes it, with
// data-info="<what it is about>" (one word, the same for lines that belong together); foldInfo moves them all down.
// Warnings about safety are not marked: they stay where they are.
import { t } from './i18n.js';

/** Move the marked lines in `body` into the section at its end, made when needed. Lines drawn again replace the earlier ones. */
export function foldInfo(body, open = false) {
  let fold = body.querySelector(':scope > .info-fold');
  const lines = [...body.querySelectorAll('[data-info]')].filter((el) => !fold?.contains(el));
  if (!lines.length) return;
  if (!fold) {
    fold = document.createElement('details');
    fold.className = 'info-fold';
    fold.open = open;
    fold.append(document.createElement('summary'));
    fold.firstChild.textContent = t('Credits and information');
    body.append(fold);
  }
  const kinds = new Set(lines.map((el) => el.dataset.info));
  for (const el of fold.querySelectorAll('[data-info]')) if (kinds.has(el.dataset.info)) el.remove();
  fold.append(...lines);
}
