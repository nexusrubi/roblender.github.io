# RuCreator

RuCreator is a mobile-first 3D creation and animation studio for Roblox creators, built with Three.js, Vite and Capacitor.

## Open the web app

GitHub Pages: https://syh4x0rx.github.io/

## Mobile builds (Android + iOS)

GitHub Actions builds both mobile packages whenever app source changes, or on demand:

1. Open this repository on GitHub.
2. Open **Actions** → **Build RuCreator mobile apps**.
3. Choose **Run workflow**.
4. Wait for the Android and iOS jobs to finish.
5. Open the workflow run and download its artifacts:
   - **RuCreator-Android-APK** — Android debug APK for testing.
   - **RuCreator-iOS-unsigned-IPA** — unsigned iOS package for build/testing only.

**iPhone installation note:** the IPA is unsigned and cannot be installed directly on a normal iPhone. A distributable iOS app requires Apple signing credentials and a matching provisioning profile. Configure those securely as GitHub Actions secrets before adding a signed release workflow. Never commit signing certificates or private keys.

## Editor features

- Touch-friendly Three.js 3D viewport with orbit, pinch zoom and pan
- Cube, sphere and cylinder primitives
- Selection, move, rotate and scale gizmos
- Scene hierarchy, object properties, colors, undo/redo and grid
- OBJ and GLB/glTF import; GLB export
- Animation timeline with transform keyframes, playback and frame scrubbing
- Local scene autosave and responsive mobile/tablet layout

This is an early 3D editor prototype, not a full desktop Blender replacement. Advanced sculpting, UV editing, materials, rigging and professional animation tools are not yet implemented.

## AI connectors and MCP

RuCreator includes a hosted scene bridge and an MCP endpoint for AI clients that support remote MCP. Open **AI / MCP** in the editor and copy the private room-specific endpoint into a supported connector.

- **ChatGPT** — connect through a ChatGPT custom remote MCP connector where available.
- **Claude** — add the endpoint as a custom connector.
- **Gemini** — use a Gemini product/surface that explicitly supports remote MCP; support varies.

The app exposes scene tools such as reading the scene, adding/updating/deleting objects and clearing a scene. This is an MCP bridge, not an embedded copy of those AI models; provider accounts and permissions are managed by each provider. Never put provider API keys in the browser app.

Each browser profile receives a random scene-room code. Treat the full room URL as a password: anyone who has it may access that room. The shared Worker is maintained separately and its availability depends on its host.

## Native packaging

Capacitor wraps the same web editor for Android and iOS. Android APKs can be installed for testing after download. iOS distribution requires signing and Apple provisioning; this repository's unsigned IPA is not a consumer-installable iPhone app.
