// Second forecast models (1.10.0, issue #555): they move a day's confidence, never its score. docs/FORECAST_SCORING.md, "Second models".
import { dayConfidence, windowConfidence } from './explain.js';

export const AGREE_POINTS = 8;
export const DISAGREE_POINTS = 15;
export const MODEL_MAX_DAYS_AHEAD = 6;
const DOWN = { High: 'Medium', Medium: 'Low', Low: 'Low' };

/**
 * Compares the main day scores with each model's and adjusts confidence. `scoreModel(weather)` scores one model's weather
 * with the main options; `confInputs(day)` gives the inputs dayConfidence had for that day (kept on the day by scoreDay).
 */
export function applyModels(out, models, scoreModel, confInputs = (day) => day.confInputs) {
  const scored = (models ?? []).filter((m) => m?.summit?.hourly && m?.base?.hourly).map((m) => {
    try {
      return { m, days: new Map(scoreModel({ summit: m.summit, base: m.base }).days.map((d) => [d.date, d])) };
    } catch {
      return null;
    }
  }).filter(Boolean);
  if (!scored.length) return out;
  const days = out.days.map((day) => {
    const ahead = confInputs(day)?.daysAhead;
    if (day.status !== 'ok' || !(ahead >= 0 && ahead <= MODEL_MAX_DAYS_AHEAD)) return day;
    const others = scored.map(({ m, days: ds }) => ({ m, d: ds.get(day.date) })).filter(({ d }) => d?.status === 'ok' && Number.isFinite(d.score));
    if (!others.length) return day;
    const spread = Math.max(...others.map(({ d }) => Math.abs(d.score - day.score)));
    const next = { ...day, models: others.map(({ m, d }) => ({ id: m.id, score: d.score, independent: !!m.independent })), agreement: { n: others.length, spread } };
    let confidence = day.confidence;
    if (spread >= DISAGREE_POINTS) {
      if (confidence.level !== 'Low') confidence = { level: DOWN[confidence.level], reason: { code: 'CR_MODELS_DISAGREE', params: [Math.round(spread), others.length] } };
    } else if (spread <= AGREE_POINTS && others.some(({ m }) => m.independent) && confidence.reason.code === 'CR_COARSE_GRID') {
      const fine = dayConfidence({ ...confInputs(day), resolutionKm: null });
      if (fine.level === 'High') confidence = { level: 'High', reason: { code: 'CR_MODELS_AGREE', params: [others.length] } };
    }
    if (confidence === day.confidence) return next;
    const { daysAhead, stale, ageHours, fetchAgeHours } = confInputs(day);
    return { ...next, confidence, windowConfidence: windowConfidence({ window: day.window, assumed: day.skiHours?.assumed, daysAhead, stale, ageHours, fetchAgeHours, dayLevel: confidence.level }) };
  });
  return { ...out, days };
}
