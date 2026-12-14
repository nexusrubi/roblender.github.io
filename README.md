# Roblender

A mobile-first 3D creation studio for Roblox creators.

## Web version

Open the published site: https://syh4x0rx.github.io/

## Mobile app builds

Roblender now uses Capacitor to package the same editor as native Android and iOS apps. GitHub Actions builds both automatically when the mobile source changes, or manually from the Actions tab.

1. Open the repository on GitHub.
2. Open **Actions** → **Build Roblender mobile apps**.
3. Choose **Run workflow** if a build has not started automatically.
4. Wait for both jobs to finish.
5. Open the completed workflow run and download its artifacts:
   - **Roblender-Android-APK** — installable debug APK for Android testing.
   - **Roblender-iOS-unsigned-IPA** — unsigned iOS package for build/testing purposes.

**Important iPhone limitation:** the generated IPA is unsigned. iOS will not install it directly. A distributable/installable iPhone IPA must be signed with an Apple Developer signing certificate and a matching provisioning profile. Those private signing files are not included in this public repository. Once the owner configures Apple signing credentials as GitHub Actions secrets, the iOS workflow can be upgraded to produce an installable signed IPA. Do not commit certificates, private keys, or provisioning profiles to the repository.

## Editor features

- Three.js 3D viewport with orbit, zoom and pan
- Cube, sphere and cylinder primitives
- Object selection, transform gizmos, properties and colors
- Scene hierarchy, undo/redo and grid toggle
- OBJ and GLB/glTF import; GLB export
- Basic transform keyframe timeline
- Responsive mobile/tablet layout

## AI / MCP

Roblender uses a shared Cloudflare Worker MCP server. Each browser profile gets its own random scene-room code. Keep the room URL private because anyone with it can access that room.

## Technology

- Three.js
- Vite
- Capacitor for Android and iOS packaging
- Cloudflare Worker + Durable Objects for remote MCP

This is an early editor prototype, not a complete Blender replacement.
