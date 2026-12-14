# Roblender

A mobile-first, browser-based 3D creation studio prototype for Roblox creators.

## Run it

This is a static web app. Enable **GitHub Pages** in the repository settings (Deploy from branch: `main`, folder: `/ (root)`). Then open the published Pages URL.

## Current prototype

- Three.js 3D viewport with orbit, zoom and pan controls
- Add cube, sphere and cylinder primitives
- Select objects and edit position, rotation, scale, name and material color
- Move, rotate and scale gizmos
- Scene hierarchy, basic undo/redo, and grid toggle
- Import OBJ and GLB/ glTF files
- Export the scene as GLB
- Basic timeline with transform keyframes and playback
- Responsive mobile/tablet layout

## Mobile / iPhone

- Responsive touch-first layout with a slide-up Scene / Properties panel
- iOS standalone web-app metadata, home-screen icon, and service-worker shell cache
- Local scene autosave and restore on the same browser/device

To install on iPhone: open the Pages site in Safari, tap Share, choose **Add to Home Screen**, enable **Open as Web App** if shown, then tap Add. Reopen it from the new home-screen icon. The editor adapts to standalone mode and safe areas. The Three.js engine and pixel font still need an internet connection on first load.

## AI / MCP connections

The top-bar **AI / MCP** button opens the connector panel. Paste an HTTPS MCP Streamable HTTP endpoint, connect, inspect the server's tools, enter JSON arguments, and run tools. The endpoint is saved locally in this browser.

**Important:** GitHub Pages only hosts static files; it cannot run an MCP server. ChatGPT, Claude and Gemini are AI clients/providers, not MCP endpoint URLs. To connect them, you must deploy or use an MCP server/bridge that exposes the tools you want, supports the MCP Streamable HTTP transport, and allows this site's origin through CORS. Keep provider API keys and credentials on that server—never in this website. See `MCP_SETUP.md`.

## Planned next

- R6/R15 rig creation and bone animation
- Mesh editing (vertex/edge/face), sculpting and UV tools
- Roblox-specific mesh validation and export presets
- Project save/load and asset library
- Secure AI/MCP connector service for ChatGPT, Claude, Gemini and custom providers

## Important security note

GitHub Pages is static hosting. Never put provider API keys, MCP credentials, or private tokens in frontend code. AI/MCP integrations need a separate authenticated backend that stores secrets server-side.

## Tech

- Three.js via CDN import map
- Vanilla JavaScript, HTML and CSS
- GLTFExporter / GLTFLoader / OBJLoader

This is an initial working editor prototype, not a complete Blender replacement.