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

Roblender includes a remote MCP server implementation in `mcp-worker/` and a live scene bridge in the editor.

1. Deploy the Worker by following [mcp-worker/README.md](./mcp-worker/README.md).
2. Open Roblender → AI / MCP.
3. Paste your deployed Worker URL and select **Enable scene bridge**.
4. Copy the generated MCP plugin URL.
5. Add that URL as a custom remote MCP connector/plugin in ChatGPT or Claude. Use a Gemini product/surface that explicitly supports remote MCP; support differs across Gemini products.
6. Keep the Roblender editor open in the same browser profile. AI tool changes sync into that scene.

Available AI tools: read scene, add cube/sphere/cylinder, update object transforms/name/color, delete object, and clear scene. The room code is a private bearer secret: anyone with the full endpoint can control that room. Keep it private. This initial version does not implement OAuth; the provider's connector authentication is separate.

GitHub Pages remains the static frontend host. The Worker is the server-side MCP plugin endpoint and must be deployed separately once. See `MCP_SETUP.md` and `mcp-worker/README.md`.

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
