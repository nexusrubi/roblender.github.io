# Roblender

A mobile-first, browser-based 3D creation studio for Roblox creators.

## Run it

This is a static web app. Enable **GitHub Pages** in the repository settings (Deploy from branch: `main`, folder: `/ (root)`). Then open the published Pages URL.

## Current prototype

- Three.js 3D viewport with orbit, zoom and pan controls
- Add cube, sphere and cylinder primitives
- Select objects and edit position, rotation, scale, name and material color
- Move, rotate and scale gizmos
- Scene hierarchy, basic undo/redo, and grid toggle
- Import OBJ and GLB/glTF files
- Export the scene as GLB
- Basic timeline with transform keyframes and playback
- Responsive mobile/tablet layout

## Mobile / iPhone

- Responsive touch-first layout with a slide-up Scene / Properties panel
- iOS standalone web-app metadata, home-screen icon, and service-worker shell cache
- Local scene autosave and restore on the same browser/device

To install on iPhone: open the Pages site in Safari, tap Share, choose **Add to Home Screen**, enable **Open as Web App** if shown, then tap Add.

## AI / MCP plugin connections

Roblender uses one shared Cloudflare Worker MCP server for all visitors. The editor automatically creates a long random room code in each browser profile, so users share the server but their scenes are stored in separate Durable Object rooms.

1. Open Roblender → AI / MCP.
2. Tap **Enable scene bridge** (the shared server URL is already configured).
3. Copy your generated MCP plugin URL.
4. Add that URL as a custom remote MCP connector in ChatGPT or Claude. Gemini support depends on the specific Gemini product/surface.
5. Keep Roblender open in the same browser profile while using the connector.

Available tools: read scene, add cube/sphere/cylinder, update object transforms/name/color, delete object, and clear scene.

**Important:** The room URL is a bearer secret. Anyone with it can read and modify that room, so do not share it publicly. The shared Worker is hosted under the Roblender maintainer's Cloudflare account; its availability and usage limits depend on that account. Users who prefer not to rely on the shared service can deploy their own Worker using [mcp-worker/README.md](./mcp-worker/README.md).

## Planned next

- R6/R15 rig creation and bone animation
- Mesh editing (vertex/edge/face), sculpting and UV tools
- Roblox-specific mesh validation and export presets
- Project save/load and asset library
- OAuth and multi-user permissions for MCP rooms

## Security

Never put provider API keys, MCP credentials, or private tokens in frontend code. Treat the generated room URL as a secret.

## Tech

- Three.js via CDN import map
- Vanilla JavaScript, HTML and CSS
- Cloudflare Worker + Durable Objects for remote MCP

This is an initial working editor prototype, not a complete Blender replacement.
