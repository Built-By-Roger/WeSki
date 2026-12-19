// The measuring sources in the order the Worker prefers them, best first (mountain snow networks before valley and
// airport stations, daily networks last). Kept apart from index.js so tools/build_obs_stations.mjs can load the station
// sources in Node without the Worker's other modules.
import { snotel } from './snotel.js';
import { ghcn } from './ghcn.js';
import { inca } from './inca.js';
import { tawes } from './tawes.js';
import { snowgrid } from './snowgrid.js';
import { imis } from './imis.js';
import { smn } from './smn.js';
import { swob } from './swob.js';
import { amedas } from './amedas.js';
import { meteofrance } from './meteofrance.js';
import { frost } from './frost.js';

export const ORDER = ['snotel', 'nws-obs', 'imis', 'smn', 'tawes', 'inca', 'swob', 'amedas', 'meteofrance', 'frost', 'ghcn', 'snowgrid'];
export const STATION_ADAPTERS = [snotel, imis, smn, tawes, swob, amedas, meteofrance, frost, ghcn];
export const GRIDDED_ADAPTERS = { inca, snowgrid };
