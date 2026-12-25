# Island Monkey mobile

Android and iOS app for Island Monkey customers, models and partner stores. Built with Expo SDK 58, React Native and TypeScript. It uses the same API as the web app.

## Run it

You need Node 22.13 or newer and the Island Monkey API.

```bash
npm install
cp .env.example .env.local
npm start
```

Then open the project in Expo Go on an Android phone on the same Wi-Fi. With `EXPO_PUBLIC_API_URL` empty, the app calls port 3001 on the computer running Expo.

## Settings

| Variable | What it does |
| --- | --- |
| `EXPO_PUBLIC_API_URL` | API origin, without `/api`. Store builds need an `https://` address. |
| `EXPO_PUBLIC_WEB_URL` | Web app origin, which signs photo uploads. Uploads are off when empty. |
| `EXPO_PUBLIC_R2_PUBLIC_URL` | Public address of the media bucket. |

These are built into the app and anyone can read them, so never put secrets here. For EAS builds, set them in the matching EAS environment (`preview` or `production`).

## Code layout

- `src/app`: screens, one folder per account type (`customer`, `partner`, `model`)
- `src/components`: shared interface pieces
- `src/lib`: API client, session, formatting and data hooks
- `src/theme.ts`: colors, gradients and corner sizes

Two time rules are easy to get wrong. Studio booking times are stored as the wall-clock time labelled UTC, so show them with `studioTime`. Model bookings and points are real UTC, so show them with `colomboTime`.

## Check and build

```bash
npm run typecheck
npm run lint
npx eas-cli@latest build --platform android --profile preview
npx eas-cli@latest build --platform android --profile production
```

`preview` makes an APK to install directly. `production` makes the bundle for Google Play.

## Before the first store release

- Confirm the package name `com.islandmonkey.app` in `app.json`. It can't change after the first upload.
- Replace the stand-in icons in `assets/` with the original artwork.
# ISLAND-MONKEY-MOBILE
# ISLAND-MONKEY-MOBILE
