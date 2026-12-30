// The days after the scored forecast, up to day 15 (issue #1014): a small table of ranges under a mountain's day. It is a
// rough guide from two weather models; their estimated scores are farscore.js (docs/FORECAST_SOURCES.md, "Days 8 to 15").
import { t } from '../i18n.js';
import { esc } from '../safetext.js';
import { outlookDays, rangeText } from './outlook.js';

/** HTML of the card, '' when there is nothing after the date `after`. fmt: { snow, rain, temp, day } turn a metric value or date into text. */
export function outlookCard(outlook, after, fmt) {
  const days = outlookDays(outlook).filter((d) => d.date > after && (d.summit.snow || d.summit.tMin));
  if (!days.length) return '';
  const row = ({ date, summit: s, models }) => {
    const temp = s.tMin && s.tMax ? [s.tMin[0], s.tMax[1]] : null;
    return `<tr><th scope="row">${esc(fmt.day(date))}${models === 1 ? `<small>${t('one model')}</small>` : ''}</th><td><b>${esc(rangeText(s.snow, fmt.snow))}</b></td><td>${esc(rangeText(s.rain, fmt.rain))}</td><td>${esc(rangeText(temp, fmt.temp))}</td></tr>`;
  };
  return `<div class="card fc-outlook"><h3>${t('Further ahead: rough outlook')}</h3><p class="sub">${t('At the summit, from two weather models: the lowest and the highest. Far apart means unsure. Ski scores this far ahead are estimates.')}</p>
    <table><thead><tr><th scope="col">${t('Day')}</th><th scope="col">${t('New snow')}</th><th scope="col">${t('Rain')}</th><th scope="col">${t('Temperature')}</th></tr></thead><tbody>${days.map(row).join('')}</tbody></table></div>`;
}
