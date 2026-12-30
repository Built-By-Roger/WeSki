// Which app this copy was built as. `vite build --mode ios` or `--mode android` makes a phone app (npm run build:ios,
// build:android); every other build is the website. The build works these out, so each app holds only its own code.
/** 'ios', 'android' or 'web'. */
export const TARGET = import.meta.env.MODE === 'ios' ? 'ios' : import.meta.env.MODE === 'android' ? 'android' : 'web';
export const PHONE = TARGET !== 'web';
/** The app's web address, for links others open. The phone apps run from files inside the app, so theirs is the live
 *  site's, which the build reads from wrangler.assets.jsonc (tools/phone_build.mjs). */
export const site = () => (PHONE ? import.meta.env.VITE_SITE : location.origin);
// Whether this copy runs inside the iPhone or Android app (Capacitor) rather than in a browser.
// The web-only help, such as how to add SkiWithMe to the home screen, is left out in the apps (#475).
// The store pictures (tools/store/) show the website as the app, so it is also asked while running.
export const inPhoneApp = (g = globalThis) => PHONE || !!g.Capacitor?.isNativePlatform?.();
