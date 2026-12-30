import { readFileSync } from 'node:fs';
import process from 'node:process';

// Powder alerts as notifications (#1057, docs/POWDER_ALERTS.md): only when an owner has switched PHONE_PUSH on. The plugin is
// an optional dependency, which Capacitor leaves out of the app unless it is named here with the others.
const push = process.env.PHONE_PUSH === 'on';
const { dependencies } = JSON.parse(readFileSync(new URL('package.json', import.meta.url), 'utf8'));

export default {
  appId: 'app.builtbyroger.skiwithme',
  appName: 'SkiWithMe',
  webDir: 'www',
  ios: { contentInset: 'never' },
  server: { iosScheme: 'capacitor' },
  android: { useLegacyBridge: true },
  ...(push && { includePlugins: [...Object.keys(dependencies), '@capacitor/push-notifications'] }),
  plugins: {
    SocialLogin: { providers: { google: true, apple: true, facebook: false, twitter: false }, logLevel: 1 },
    // a message that arrives while the app is open shows as well
    ...(push && { PushNotifications: { presentationOptions: ['banner', 'list', 'sound'] } }),
  },
};
