// Puts the browser version of the app inside the website build, at /pin-it/app/.
import { cpSync, copyFileSync } from 'node:fs';

const site = new URL('../apps/web/dist/', import.meta.url);
const app = new URL('app/', site);
cpSync(new URL('../apps/mobile/dist/', import.meta.url), app, { recursive: true });
// GitHub Pages has no rewrites, so give the Friends route its own file.
copyFileSync(new URL('index.html', app), new URL('friends.html', app));
