/**
 * Mountain names follow the app's language (owner, 2026-12-14). public/data/index.json gives each mountain its English
 * (or Latin-letter) name as "name", its own name in its own script as "local" when that differs, and OpenStreetMap's
 * name:<lang> as "names" (tools/place_names.py). In English the English name comes first and the local name underneath;
 * in another language the name in that language comes first (the English one when there is none) and the local name
 * underneath when it is different.
 */

/** The name to show first and the one underneath ('' for none). r: an index entry (name, local, names). */
export function nameFor(r, lang) {
  const shown = (lang !== 'en' && r.names?.[lang]) || r.name;
  const own = r.local || r.name;
  return { name: shown, under: own !== shown ? own : '' };
}

/** Set every mountain's shown name (name) and the line underneath (under) for a language; its English name stays in en. */
export function localizePlaces(list, lang) {
  for (const r of list) {
    r.en ??= r.name;
    const n = nameFor({ name: r.en, local: r.local, names: r.names }, lang);
    r.name = n.name;
    r.under = n.under;
  }
}

/** Every name a mountain is known by, for the search box. */
export const allNames = (r) => [r.name, r.en, r.local, ...Object.values(r.names || {})].filter(Boolean);
