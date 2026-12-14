// Whether this copy runs inside the iPhone or Android app (Capacitor) rather than in a browser.
// The web-only help, such as how to add SkiWithMe to the home screen, is left out in the apps (#475).
export const inPhoneApp = (g = globalThis) => !!g.Capacitor?.isNativePlatform?.();
