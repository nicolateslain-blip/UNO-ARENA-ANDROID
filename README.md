# UNO ARENA Android

Native Android UNO-style multiplayer starter.

## Add the Android project source
Upload the file `UNO_ARENA_Android_Starter.zip` to the repository root (same level as this README), then commit it to `main`.

The ZIP contains the Android Studio project, Firebase Realtime Database rules, Netlify LiveKit voice-token function, unit tests, and local setup guide.

## Automatic APK build
The workflow at `.github/workflows/android.yml` runs on pushes to `main` and can also be started manually from **Actions → UNO ARENA Android APK → Run workflow**. It:
1. Checks out this repository.
2. Extracts `UNO_ARENA_Android_Starter.zip`.
3. Runs unit tests.
4. Builds a debug APK.
5. Uploads `uno-arena-debug-apk` as a workflow artifact.

The workflow cannot build until the ZIP has been uploaded to the repository root.

## Live services that still need your own configuration
- Firebase: create a project, add Android package `com.unoarena.app`, place your own `google-services.json` in the extracted project's `app/` folder, enable Anonymous Authentication, create Realtime Database, and deploy `database.rules.json`.
- LiveKit + Netlify: create a LiveKit project, deploy the included Netlify function, and set the environment variables documented in the project README.
- Voice: set `VOICE_TOKEN_ENDPOINT` in your local Gradle properties before building an installable app with voice chat enabled.

Never commit Firebase service-account JSON, LiveKit API secrets, passwords, or private tokens.

## MVP safety note
The initial game state is client-authoritative for MVP testing. Do not launch publicly with the included MVP database rules: move game actions to a trusted server, restrict reads/writes to room members, and add rate limits and moderation before public release.
