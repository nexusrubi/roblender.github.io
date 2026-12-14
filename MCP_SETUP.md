# Roblender MCP plugin setup

Roblender now includes a remote MCP server in `mcp-worker/`. GitHub Pages hosts the editor; Cloudflare Workers hosts the MCP server. The two communicate through a per-room Durable Object.

## 1. Deploy the MCP server once

Follow [mcp-worker/README.md](./mcp-worker/README.md). In short:

```sh
npm install -g wrangler
cd mcp-worker
wrangler login
wrangler deploy
```

Cloudflare prints a Worker URL similar to `https://roblender-mcp.your-subdomain.workers.dev`.

## 2. Enable the scene bridge

1. Open [Roblender](https://syh4x0rx.github.io/).
2. Open **AI / MCP**.
3. Paste the deployed Worker URL into **Your deployed Cloudflare Worker URL**.
4. Tap **Enable scene bridge**.
5. Copy the generated **MCP plugin URL**.

Keep the editor open. It polls the Worker for remote changes and synchronizes them into the 3D scene.

## 3. Add Roblender as an AI plugin / connector

- **ChatGPT:** open Plugins, choose Add custom MCP server, and paste the generated MCP plugin URL. Complete any connection flow shown by ChatGPT.
- **Claude:** open Customize → Connectors → Add custom connector, choose remote MCP, and paste the generated URL. Complete any required authorization flow.
- **Gemini:** connect from a Gemini product/surface that explicitly supports remote MCP. Gemini app and developer-tool support is not uniform, so use the MCP integration flow provided by the specific Gemini product.

The plugin endpoint is `https://YOUR-WORKER/mcp/YOUR-ROOM-CODE`.

## Tools exposed to the AI

- `roblender_get_scene` — inspect the current scene.
- `roblender_add_object` — create a cube, sphere, or cylinder.
- `roblender_update_object` — edit name, position, rotation, scale, or color.
- `roblender_delete_object` — remove one object.
- `roblender_clear_scene` — clear the scene.

Changes made by those tools are synchronized into the open Roblender editor.

## Security

The room code is a long random capability secret. Anyone who obtains the full MCP URL can read and modify that scene. Treat it like a password, do not post it publicly, and regenerate it if exposed. This first version does not implement OAuth or multi-user permissions. Do not put OpenAI, Anthropic, or Google API keys in the editor; those credentials are not needed for an AI client to connect to this MCP server.

## Important deployment boundary

The MCP server is implemented in this repository, but it is not live until you deploy the Worker to your Cloudflare account. I cannot deploy it to your Cloudflare account without access/authorization to that account. GitHub Pages alone cannot execute this backend.
