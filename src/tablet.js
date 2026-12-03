export function isUprightTablet(win) {
  const { screen } = win;
  const touchOnly = win.matchMedia('(pointer: coarse) and (hover: none)').matches;
  const wideEnough = Math.min(screen.width, screen.height) >= 600;
  const type = screen.orientation?.type;
  const upright = type ? type.startsWith('portrait') : screen.height >= screen.width;
  return touchOnly && wideEnough && upright;
}
