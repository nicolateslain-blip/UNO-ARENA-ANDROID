# UNO ARENA Android

Native Android UNO-style multiplayer starter.

## Project package
See `UNO_ARENA_Android_Starter.zip` for the full Android Studio project, Firebase Realtime Database rules, Netlify LiveKit voice-token function, tests, and GitHub Actions workflow.

## Build
The workflow in `.github/workflows/android.yml` unpacks the source archive, runs unit tests, builds a debug APK, and uploads the APK as a GitHub Actions artifact.

## Services still requiring owner setup
- Firebase project: add `google-services.json`, enable Anonymous Authentication, create Realtime Database, and deploy `database.rules.json`.
- LiveKit: create a LiveKit project and set Netlify environment variables described in the project README.
- Set `VOICE_TOKEN_ENDPOINT` in the local Gradle properties before building for voice chat.

This repository contains an MVP starter. Client-side game state is not production anti-cheat; move game actions to a trusted server before public launch.
