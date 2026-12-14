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