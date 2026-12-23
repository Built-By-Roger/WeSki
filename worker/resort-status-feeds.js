export const MTNPOWDER_IDS = {
  stratton: 1,
  snowshoe: 2,
  steamboat: 6,
  'winter-park': 5,
  'deer-valley': 49,
  mammoth: 60,
  'palisades-tahoe': 61,
  solitude: 65,
  sugarbush: 70,
  'crystal-mountain': 80,
  // found by trying the feed's numbers 1 to 120 (2026-12-23, #674); the other names it lists have no lifts or runs
  'blue-mountain-ontario': 3,
  'mont-tremblant-mont-tremblant': 4,
  'bear-mountain': 57,
  'snow-summit': 58,
  'june-mountain': 59,
  'arapahoe-basin': 93,
};

// 'liftradar': live lift and run status only (European mountains, worker/liftradar-ids.json), switched on by the owner
// on 2026-12-23 knowing that LiftRadar's own data is CC BY 4.0 but the providers it reads may have rights of their own
// (docs/FORECAST_SOURCES.md). Remove it here to switch it off: those mountains then say there is no live status.
export const LIVE_SOURCES = ['mtnpowder', 'liftradar'];
