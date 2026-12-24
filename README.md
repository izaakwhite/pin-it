# Pin It

A shared map for you and your friends. Drop color-coded pins with a note or photo, and see theirs.

**Site:** https://izaakwhite.github.io/pin-it/ · **App in the browser:** https://izaakwhite.github.io/pin-it/app/

This is a prototype. The friends are demo data and your pins are stored only on your device.

## Run it

```bash
npm install
npm run app       # the phone app; scan the QR code with Expo Go
npm run app:web   # the app in a browser
npm run web       # the website
npm test
```

## Layout

| Folder | What's in it |
|---|---|
| `apps/mobile` | Expo app. Apple Maps on iOS, Google Maps on Android, MapLibre in the browser |
| `apps/web` | Landing page (Vite + MapLibre) |
| `packages/shared` | Types, categories, demo data, and the rules for who can see a pin |

`src/lib/store.tsx` in the app is the only file that knows where data is kept. The planned Supabase backend replaces it.

Pushes to `main` deploy to GitHub Pages. Map tiles in the browser come from [OpenFreeMap](https://openfreemap.org).

Release builds for Android need a Google Maps API key; Expo Go doesn't.
