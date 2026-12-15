// How far a skier or snowboarder on the snow tilts to follow the ground (issue #479): their skis or board lie along the
// slope in the direction they face, nose down going downhill and up going uphill.

export const MAX_TILT = 0.7;      // about 40°: steeper ground than this is rock or a cliff band, not something skied

/** Forward tilt in radians (positive = nose down) from the ground height `ahead` and `behind` the rider, `span` apart
 *  along the way they face. Capped at MAX_TILT either way; 0 when a height is missing. */
export function slopeTilt(ahead, behind, span) {
  if (!Number.isFinite(ahead) || !Number.isFinite(behind) || !(span > 0)) return 0;
  const a = Math.atan2(behind - ahead, span);
  return Math.max(-MAX_TILT, Math.min(MAX_TILT, a));
}

/** Half the stretch of ground the tilt is measured over, for a figure drawn `scale` times life size: about the length
 *  of the skis as drawn, never under 3 m, so the bumps of single map facets do not rock the rider. */
export const tiltReach = (scale) => Math.max(3, 0.8 * (scale || 1));
