# UNO ARENA Android

Native Android UNO-style multiplayer MVP built with Kotlin and Jetpack Compose.

## Current app features

- Local practice game against a bot
- 2–4 player online room create/join flow
- Firebase Realtime Database room state and room chat
- LiveKit voice chat client
- Dark/light theme switch
- Core UNO rules and unit tests

## Android build

GitHub Actions builds the Android debug APK and runs `testDebugUnitTest` on pushes to `main` and manual workflow dispatches.

1. Open [GitHub Actions](https://github.com/nicolateslain-blip/UNO-ARENA-ANDROID/actions).
2. Open the latest successful **UNO ARENA Android APK** run.
3. Download the `uno-arena-debug-apk` artifact and extract `app-debug.apk`.

The debug APK is for testing. A production release needs a signing key and a release build.

## Firebase setup

1. Create a Firebase project in [Firebase Console](https://console.firebase.google.com/).
2. Add an Android app with package name `com.unoarena.app`.
3. Download `google-services.json` and place it in `UNO_ARENA_Android/app/`.
4. In Firebase Authentication, enable **Anonymous** sign-in.
5. Create a Realtime Database in a nearby region (Singapore / `asia-southeast1` is a sensible latency choice for Bangladesh).
6. Deploy the rules from the repository root:

   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use YOUR_FIREBASE_PROJECT_ID
   firebase deploy --only database
   ```

The room chat is stored separately at `roomChats/{roomCode}` so membership and sender checks can be applied to chat writes.

## LiveKit voice chat

1. Create a LiveKit Cloud project at [LiveKit Cloud](https://cloud.livekit.io/).
2. Connect this GitHub repository to a Netlify site. The root `netlify.toml`, `package.json`, and `netlify/functions/createVoiceToken.js` are ready for deployment.
3. Set these environment variables in Netlify:
   - `LIVEKIT_URL` — LiveKit server URL (`wss://...`)
   - `LIVEKIT_API_KEY`
   - `LIVEKIT_API_SECRET`
   - `FIREBASE_DATABASE_URL`
   - `FIREBASE_SERVICE_ACCOUNT_JSON` — service-account JSON as one-line JSON
4. Deploy the Netlify site. The token endpoint is:
   `https://YOUR-SITE.netlify.app/.netlify/functions/createVoiceToken`
5. Add this property to the Android project's `gradle.properties` before building:
   `VOICE_TOKEN_ENDPOINT=https://YOUR-SITE.netlify.app/.netlify/functions/createVoiceToken`

Never put LiveKit API secrets or Firebase service-account JSON in the Android app, GitHub repository, or chat. Keep them in Netlify's encrypted environment variables.

## Security and launch status

This is an MVP. The game state is currently client-authoritative: a room member can submit room-state changes, so the app is not protected against cheating. Room reads also rely on the six-character invite code. Before a public launch, move game actions to a trusted server, hide each player's hand from other clients, add server-side turn/rule validation, and implement rate limits, moderation, reconnect handling, and reporting/blocking.

Firebase and LiveKit are not live until the project-specific configuration and service credentials above are added. The APK can still be used for local practice without those services.
