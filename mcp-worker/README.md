# Roblender MCP plugin server

This folder contains the actual remote MCP server. It runs as a Cloudflare Worker with one Durable Object per private room code. It is separate from GitHub Pages because Pages cannot execute server-side MCP requests.

## Deploy once

1. Create/sign in to a Cloudflare account.
2. Install Wrangler locally: `npm install -g wrangler`.
3. From this folder run `wrangler login`.
4. Run `wrangler deploy`.
5. Copy the deployed Worker URL, for example `https://roblender-mcp.<your-subdomain>.workers.dev`.

The Worker exposes:
- `POST /mcp/{room-code}` — remote MCP Streamable HTTP endpoint for ChatGPT/Claude-compatible custom connectors.
- `GET /bridge/state?room={room-code}` and `POST /bridge/snapshot?room={room-code}` — private editor bridge endpoints.

## Connect AI plugins

Open Roblender → AI / MCP → copy the room's MCP URL. Add that URL as a custom MCP server / connector in the AI client that supports remote MCP:
- ChatGPT: Plugins → Add custom MCP server.
- Claude: Customize → Connectors → Add custom connector (remote MCP).
- Gemini: use a Gemini surface that explicitly supports remote MCP; Gemini app availability varies by product and account.

The room code is a bearer secret: anyone with the full MCP URL can read and modify that room. Keep it private and regenerate it if shared accidentally. Do not put model-provider API keys in Roblender. The AI provider connects to this MCP server using its own connector flow; this Worker does not proxy model APIs or collect provider credentials.

## Available tools

- `roblender_get_scene`
- `roblender_add_object`
- `roblender_update_object`
- `roblender_delete_object`
- `roblender_clear_scene`

Tool changes are stored in the Durable Object and synchronized into the open Roblender editor. Keep the editor open in the same browser profile and use the same room URL.

## Security and limitations

The room code is intentionally a long random capability URL instead of a shared API key. Treat it like a password. This initial bridge does not implement OAuth or multi-user collaboration. The AI provider's own connector authentication is separate from the room capability. Use only trusted clients and rotate the room URL if exposed.

## Optional: automatic deploy from GitHub

This repository includes a GitHub Actions workflow at `.github/workflows/deploy-mcp.yml`. To enable automatic deployment whenever the Worker changes:

1. In Cloudflare, create an API token with Workers Scripts edit and Durable Objects permissions for the account.
2. In the GitHub repository, open Settings → Secrets and variables → Actions.
3. Add repository secrets named `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
4. Run the **Deploy Roblender MCP server** workflow once from Actions, or push a change under `mcp-worker/`.

The Worker deploys to the `workers.dev` hostname associated with your Cloudflare account. Then paste that Worker base URL into Roblender's AI / MCP panel.
