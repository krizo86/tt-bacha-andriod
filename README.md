# T T Bacha Android project

This is an Android Studio project wrapping the current offline-capable T T Bacha web app in an Android WebView using AndroidX WebKit's local asset loader.

## Build APK without a Mac or local Android SDK
1. Upload the contents of this project to a GitHub repository (or add these files to your existing `tt-bacha` repository).
2. In GitHub, open Actions.
3. Select **Build T T Bacha APK** and run workflow (or push to `main`).
4. When it finishes, open the workflow run and download the `T-T-Bacha-Android-APK` artifact.
5. Extract the downloaded artifact ZIP; it contains `app-debug.apk`.
6. Transfer the APK to Android, open it, and allow installation from that source if prompted.

## Current feature status
The bundled app provides microphone-driven geometric artwork, circular/freeform modes, palettes and PNG export. The offline bird species classifier is NOT included yet. The current artwork is a cymatic-inspired sound-reactive visual, not a validated physical cymatics simulation.

## Notes
- This is a debug APK, suitable for personal testing. A release APK should be signed with a private release key before public distribution.
- Android microphone permission is requested at runtime.
