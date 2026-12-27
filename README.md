# Island Monkey mobile

Android and iOS app for Island Monkey customers, models and partner stores. Built with Expo SDK 58, React Native and TypeScript. It uses the same API as the web app.

## Run it

You need Node 22.13 or newer and the Island Monkey API.

```bash
npm install
cp .env.example .env.local
npm start
```

Then open the project in Expo Go on an Android phone on the same Wi-Fi. `npm run android` opens it on an emulator. With `EXPO_PUBLIC_API_URL` empty, the app calls port 3001 on the computer running Expo.

## Settings

| Variable | What it does |
| --- | --- |
| `EXPO_PUBLIC_API_URL` | API origin, without `/api`. Store builds need an `https://` address. |
| `EXPO_PUBLIC_R2_PUBLIC_URL` | Public address of the media bucket. Photo uploads are off when empty. |

These are built into the app and anyone can read them, so never put secrets here. For EAS builds, both are set in `eas.json`.

## Code layout

- `src/app`: screens, one folder per account type (`customer`, `partner`, `model`)
- `src/components`: shared interface pieces
- `src/lib`: API client, session, formatting and data hooks
- `src/theme.ts`: colors, gradients and corner sizes

Two time rules are easy to get wrong. Studio booking times are stored as the wall-clock time labelled UTC, so show them with `studioTime`. Model bookings and points are real UTC, so show them with `colomboTime`.

## Push notifications

The API decides who is told what, in `src/modules/notifications`. The app registers the phone, asks for permission and opens the right screen on a tap, in `src/lib/notifications.ts`. Expo Go can't receive push messages on Android, so the app hides these controls there and needs its own test build.

One-time setup:

1. Create an account at [expo.dev](https://expo.dev), then run `npx eas-cli@latest login` and `npx eas-cli@latest init`. This adds the project ID to `app.json`.
2. In the [Firebase console](https://console.firebase.google.com), create a project and add an Android app with the package name `com.islandmonkey.app`. Download `google-services.json` into this folder.
3. In `app.json`, add `"googleServicesFile": "./google-services.json"` inside `android`.
4. In Firebase, open Settings, then Service accounts, and generate a new private key. Keep this file out of the repository.
5. Run `npx eas-cli@latest credentials`, choose Android, then Google Service Account, then push notifications (FCM V1), and upload the key.
6. Build and install the test app: `npx eas-cli@latest build --platform android --profile development`
7. Start it with `npm run dev`.

The API needs its `add_push_notifications` migration. It has no required settings. If you turn on enhanced push security at expo.dev, set `EXPO_ACCESS_TOKEN` on the API server.

## Check and build

```bash
npm run typecheck
npm run lint
npx eas-cli@latest build --platform android --profile preview
npx eas-cli@latest build --platform android --profile production
```

`preview` makes an APK to install directly. `production` makes the bundle for Google Play.

`app.config.js` removes two developer-only permissions from every build except `development`.

## Password reset and account deletion

Both need email, which the API sends through [Resend](https://resend.com). Set these on the API server:

| Variable | What it does |
| --- | --- |
| `RESEND_API_KEY` | Secret key from Resend. Without it, codes can't be sent and the app says so. |
| `EMAIL_FROM` | Sender, such as `Island Monkey <hello@your-domain>`. The domain must be verified in Resend. |

Google Play asks for a web page where people can delete their account. It is `/delete-account` on the API's address.

## Before the first store release

- Confirm the package name `com.islandmonkey.app` in `app.json`. It can't change after the first upload.
- Replace the stand-in icons in `assets/` with the original artwork.
# ISLAND-MONKEY-MOBILE
# ISLAND-MONKEY-MOBILE
