# Roblender MCP setup

## What the AI / MCP button does

Roblender's AI / MCP panel is an MCP Streamable HTTP client. It sends the MCP initialize handshake, requests `tools/list`, and lets you submit JSON arguments to `tools/call`. It does not contain or host a private MCP server.

## Why you need a server URL

GitHub Pages serves static HTML, CSS and JavaScript. It cannot run a persistent MCP server or safely store provider secrets. ChatGPT, Claude and Gemini are clients or AI providers; they are not interchangeable MCP server URLs.

You need an HTTPS MCP endpoint from one of these sources:
- An MCP server you already host.
- A hosted MCP gateway/provider that exposes the exact tools you want.
- Your own small backend/worker that bridges Roblender tools to model providers.

The endpoint must support the MCP **Streamable HTTP** transport and allow browser requests from `https://syh4x0rx.github.io` via CORS. It should return the standard MCP JSON-RPC initialize and tools/list responses. Authentication/OAuth requirements depend on the server; this basic browser panel does not implement OAuth login.

## Connect

1. Deploy or obtain an MCP Streamable HTTP server endpoint over HTTPS.
2. Configure its CORS allow-origin to `https://syh4x0rx.github.io` (and allow POST, OPTIONS, Content-Type, Accept, and MCP session headers as required by your server).
3. Open Roblender and tap **AI / MCP** in the top bar.
4. Paste the endpoint ending in the path your server documents (often `/mcp`).
5. Tap **Connect server**. The panel should show the discovered tools.
6. Expand a tool, enter its arguments as JSON, and tap **Run tool**.

If it fails, check that the endpoint is public HTTPS, the MCP transport is Streamable HTTP, CORS is enabled, and the server accepts the initialize handshake. A normal REST API URL, an AI chat website URL, or a local-only `localhost` address will not work from the public Pages site.

## Security

- Do not put OpenAI, Anthropic, Google, or other provider API keys in `app.js`, HTML, query strings, or browser storage.
- Store secrets on the MCP backend using its secret manager/environment variables.
- Only connect to endpoints you trust. A tool call can perform actions on the server's behalf.
- The endpoint URL is stored in this browser's local storage so it can be reused; disconnect removes it.

## Current boundary

This repository provides the static editor and MCP client panel. It does **not** provision a hosted MCP backend, authenticate to ChatGPT/Claude/Gemini accounts, or automatically make model providers available as tools. Those require a separately deployed and configured MCP server/bridge.
