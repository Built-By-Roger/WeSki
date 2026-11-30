// Keyboard moves in the Forecast calendar grid (issue #218, spec section 0.9.2 "Keys"): the grid is one Tab stop
// (roving tabindex); arrow keys move between cells, Home / End go to the row's ends, Ctrl+Home / Ctrl+End to the
// grid's corners, PageUp / PageDown seven days left or right. Tab leaves the grid.

/** Where a key moves in a grid of rows, each a list of stops with the column they sit in.
 *  rows: [[{ col }, ...], ...]; at: { r, i } (row, index in that row). Returns the new { r, i } or null. */
export function gridMove(rows, at, key, ctrl = false) {
  const row = rows[at.r];
  if (!row) return null;
  const col = row[at.i]?.col ?? 0;
  const near = (r, c) => {           // the stop in row r at column c, else the closest one before it, else the first
    const list = rows[r];
    if (!list?.length) return null;
    let best = 0;
    list.forEach((s, i) => { if (s.col <= c) best = i; });
    return { r, i: best };
  };
  const step = (dr) => { for (let r = at.r + dr; r >= 0 && r < rows.length; r += dr) if (rows[r].length) return near(r, col); return null; };
  switch (key) {
    case 'ArrowRight': return at.i + 1 < row.length ? { r: at.r, i: at.i + 1 } : null;
    case 'ArrowLeft': return at.i > 0 ? { r: at.r, i: at.i - 1 } : null;
    case 'ArrowDown': return step(1);
    case 'ArrowUp': return step(-1);
    case 'Home': {
      if (!ctrl) return { r: at.r, i: 0 };
      const r = rows.findIndex((x) => x.length);
      return r < 0 ? null : { r, i: 0 };
    }
    case 'End': {
      if (!ctrl) return { r: at.r, i: row.length - 1 };
      for (let r = rows.length - 1; r >= 0; r--) if (rows[r].length) return { r, i: rows[r].length - 1 };
      return null;
    }
    case 'PageDown': return near(at.r, col + 7);
    case 'PageUp': {
      const c = Math.max(0, col - 7);
      const i = row.findIndex((s) => s.col >= c);
      return { r: at.r, i: i < 0 ? 0 : i };
    }
    default: return null;
  }
}

/** The stops of a calendar table: date header buttons, row headers, cell buttons and any button inside a row
 *  header or a failed row. Each stop records the column of the table cell it sits in. */
export function gridStops(table) {
  return [...table.rows].map((tr) => {
    const stops = [];
    let col = 0;
    for (const cell of tr.cells) {
      if (cell.matches('th[data-row]')) stops.push({ el: cell, col });
      for (const b of cell.querySelectorAll('button')) stops.push({ el: b, col });
      col += cell.colSpan || 1;
    }
    return stops;
  });
}

/** Make the table a roving grid. `current` picks the stop that holds the Tab stop (a matching selector), else the
 *  first cell of the first mountain. `onMove` hears about every stop that takes the focus. */
export function setupGrid(table, { current, onMove } = {}) {
  if (!table) return;
  const rows = gridStops(table);
  const all = rows.flat();
  if (!all.length) return;
  const matches = (el) => { try { return el.matches(current); } catch { return false; } };
  const pick = (current && all.find((s) => matches(s.el))) || all.find((s) => s.el.classList?.contains('fc-cell')) || all[0];
  for (const s of all) s.el.tabIndex = s === pick ? 0 : -1;
  const take = (el) => { for (const s of all) s.el.tabIndex = s.el === el ? 0 : -1; onMove?.(el); };
  table.onfocusin = (e) => { const s = all.find((x) => x.el === e.target); if (s) take(s.el); };
  table.onkeydown = (e) => {
    if (e.altKey || e.metaKey) return;
    let at = null;
    rows.forEach((list, r) => list.forEach((s, i) => { if (s.el === e.target) at = { r, i }; }));
    if (!at) return;
    const to = gridMove(rows, at, e.key, e.ctrlKey);
    if (!to && !['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(e.key)) return;
    e.preventDefault();
    if (!to) return;
    const el = rows[to.r][to.i].el;
    take(el);
    el.focus();
    el.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  };
}
