// The finished store picture around a screen of the app: caption, phone frame with a status bar, navy background with
// snowy peaks. Nothing is drawn over the app's own screen. Used by tools/store/shots.mjs (pictures) and video.mjs.
import { readFileSync } from 'node:fs';

const font = 'data:font/woff2;base64,' + readFileSync('public/fonts/bowlby-one.woff2').toString('base64');

/** The room the phone keeps for its status bar and home bar (CSS pixels), as the app sees it in env(safe-area-inset-*). */
export const INSETS = { iphone: { top: 62, bottom: 34 }, android: { top: 36, bottom: 20 }, tablet: { top: 28, bottom: 16 } };

/** Picture sizes: the store's size in pixels and where the phone sits. */
export const LAYOUTS = {
  iphone: { W: 1320, H: 2868, phone: 'iphone' },
  google: { W: 1242, H: 2208, phone: 'android' },
  tablet7: { W: 1200, H: 1920, phone: 'tablet' },
  tablet10: { W: 1600, H: 2560, phone: 'tablet' },
  ipad: { W: 2064, H: 2752, phone: 'tablet' },
};

const peaks = (W, H) => {
  // two rows of low-poly ridges, the far one lighter, with snow on the tips (as in the feature graphic)
  const far = `M0 ${H * 0.68} L${W * 0.12} ${H * 0.61} L${W * 0.22} ${H * 0.65} L${W * 0.36} ${H * 0.57} L${W * 0.5} ${H * 0.64} L${W * 0.63} ${H * 0.58} L${W * 0.78} ${H * 0.645} L${W * 0.9} ${H * 0.6} L${W} ${H * 0.64} L${W} ${H} L0 ${H} Z`;
  const near = `M0 ${H * 0.74} L${W * 0.18} ${H * 0.69} L${W * 0.3} ${H * 0.73} L${W * 0.46} ${H * 0.67} L${W * 0.6} ${H * 0.725} L${W * 0.76} ${H * 0.68} L${W * 0.88} ${H * 0.72} L${W} ${H * 0.695} L${W} ${H} L0 ${H} Z`;
  const cap = (x, y, s) => `M${x - s} ${y + s * 0.8} L${x} ${y} L${x + s} ${y + s * 0.8} L${x + s * 0.4} ${y + s * 0.6} L${x} ${y + s * 0.9} L${x - s * 0.4} ${y + s * 0.6} Z`;
  const s = W * 0.035;
  return `<svg class="peaks" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
    <path d="${far}" fill="#0b2a4a"/>
    <path d="${cap(W * 0.36, H * 0.57, s)} ${cap(W * 0.63, H * 0.58, s * 0.85)} ${cap(W * 0.12, H * 0.61, s * 0.7)} ${cap(W * 0.9, H * 0.6, s * 0.75)}" fill="#c9dcef" opacity=".55"/>
    <path d="${near}" fill="#081d36"/>
    <path d="${cap(W * 0.46, H * 0.67, s * 0.8)} ${cap(W * 0.76, H * 0.68, s * 0.7)} ${cap(W * 0.18, H * 0.69, s * 0.6)}" fill="#c9dcef" opacity=".35"/>
  </svg>`;
};

const statusBar = (h, time, dark) => {
  const c = dark ? '#0b1220' : '#fff', s = h / 54;
  return `<div class="sb" style="height:${h}px;color:${c}">
    <span class="tm">${time}</span>
    <svg viewBox="0 0 96 22" style="height:${16 * s}px">
      <g fill="${c}"><rect x="0" y="14" width="4" height="7" rx="1"/><rect x="6" y="10" width="4" height="11" rx="1"/><rect x="12" y="6" width="4" height="15" rx="1"/><rect x="18" y="2" width="4" height="19" rx="1"/>
      <path d="M40 8.5a13 13 0 0 1 17 0l-2 2.2a10 10 0 0 0-13 0zM43.5 12.4a8 8 0 0 1 10 0l-2.1 2.3a5 5 0 0 0-5.8 0zM48.5 20l-2.6-2.9a3.6 3.6 0 0 1 5.2 0z"/>
      <rect x="66" y="3" width="25" height="15" rx="4" fill="none" stroke="${c}" stroke-width="1.6" opacity=".5"/><rect x="68.5" y="5.5" width="17" height="10" rx="2"/><rect x="92.5" y="8" width="2.2" height="5" rx="1" opacity=".5"/></g>
    </svg></div>`;
};

/**
 * HTML for one picture. shot: data URL of the app's screen (CSS size cw x ch); caption with *word* in teal; sub: the
 * small line. Returns {html, W, H}.
 */
export function pictureHtml({ layout, shot, cw, ch, caption, sub, time = '10:24', darkStatus = false }) {
  const { W, H, phone } = LAYOUTS[layout];
  const tablet = phone === 'tablet';
  const capH = H * (tablet ? 0.15 : 0.175);
  const statusCss = INSETS[phone].top;                                 // status bar height in the screen's own CSS pixels
  const screenAspect = cw / ch;
  const bezel = W * (tablet ? 0.018 : 0.022);
  const sw = Math.min(W * (tablet ? 0.84 : 0.8) - bezel * 2, (H - capH - H * 0.035 - bezel * 2) * screenAspect), k = sw / cw;   // screen width in picture pixels, and its scale
  const pw = sw + bezel * 2, ph = ch * k + bezel * 2;                  // the whole screen shows, down to the home bar's room
  const radius = tablet ? sw * 0.035 : phone === 'android' ? sw * 0.09 : sw * 0.13;
  const cap = caption.replace(/\*([^*]+)\*/g, '<b>$1</b>');
  const html = `<!doctype html><meta charset="utf-8"><style>
    @font-face { font-family: Bowlby; src: url(${font}); }
    html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; }
    body { background: radial-gradient(ellipse at 50% 38%, #0e3a66 0%, #06223f 38%, #010c1b 78%); position: relative; }
    .peaks { position: absolute; inset: 0; width: 100%; height: 100%; }
    .cap { position: absolute; left: 5%; right: 5%; top: 0; height: ${capH}px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
    h1 { margin: 0; font: ${Math.round(W * (tablet ? 0.058 : 0.068))}px/1.1 Bowlby, sans-serif; color: #fff; letter-spacing: .005em; text-shadow: 0 ${W * 0.004}px 0 #0b3c5d; }
    h1 b { color: #2ee6c5; font-weight: 400; }
    p { margin: ${H * 0.008}px 0 0; font: 500 ${Math.round(W * (tablet ? 0.026 : 0.032))}px/1.3 Inter, 'Inter Display', system-ui, sans-serif; color: #b9cde3; letter-spacing: .01em; }
    .phone { position: absolute; left: ${(W - pw) / 2}px; top: ${capH}px; width: ${pw}px; height: ${ph}px; box-sizing: border-box; padding: ${bezel}px;
      border-radius: ${radius + bezel}px; background: linear-gradient(145deg, #3a4a5e, #121a26 40%, #0a0f17 70%, #2a3646);
      box-shadow: 0 0 0 ${W * 0.002}px #5c6f86, 0 ${H * 0.012}px ${H * 0.04}px #000c, 0 0 ${W * 0.12}px #2ee6c522; }
    .screen { width: ${sw}px; height: ${ph - bezel * 2}px; border-radius: ${radius}px; overflow: hidden; position: relative; background: #0b1626; }
    .sb { position: absolute; left: 0; right: 0; top: 0; display: flex; align-items: center; justify-content: space-between; padding: 0 ${sw * 0.085}px 0 ${sw * 0.1}px; box-sizing: border-box; z-index: 2;
      font: 600 ${Math.round(statusCss * k * 0.33)}px Inter, system-ui, sans-serif; }
    .sb .tm { letter-spacing: .01em; }
    .notch { position: absolute; top: ${statusCss * k * 0.22}px; left: 50%; transform: translateX(-50%); width: ${sw * 0.28}px; height: ${statusCss * k * 0.56}px; border-radius: 99px; background: #000; z-index: 3; }
    .cam { position: absolute; top: ${statusCss * k * 0.3}px; left: 50%; transform: translateX(-50%); width: ${statusCss * k * 0.4}px; height: ${statusCss * k * 0.4}px; border-radius: 50%; background: #000; z-index: 3; }
    .app { position: absolute; left: 0; top: 0; width: ${sw}px; height: ${ch * k}px; display: block; }
    .home { position: absolute; bottom: ${INSETS[phone].bottom * k * 0.3}px; left: 50%; transform: translateX(-50%); width: ${sw * 0.36}px; height: ${Math.max(4, 5 * k)}px; border-radius: 9px; background: #fffc; z-index: 3; }
  </style>
  ${peaks(W, H)}
  <div class="cap"><h1>${cap}</h1>${sub ? `<p>${sub}</p>` : ''}</div>
  <div class="phone"><div class="screen"><img class="app" src="${shot}">${phone === 'tablet' ? '' : '<i class="home"></i>'}${statusBar(statusCss * k, time, darkStatus)}${tablet ? '' : phone === 'android' ? '<i class="cam"></i>' : '<i class="notch"></i>'}</div></div>`;
  return { html, W, H };
}
