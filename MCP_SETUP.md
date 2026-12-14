# Roblender MCP plugin setup

## For regular Roblender users

The public Roblender site is configured to use one shared Cloudflare Worker MCP server:

`https://312ab967-roblender-mcpz.roblenderstudio.workers.dev`

1. Open [Roblender](https://syh4x0rx.github.io/).
2. Open **AI / MCP**.
3. Tap **Enable scene bridge**. The shared server URL is preconfigured.
4. Copy the generated **MCP plugin URL**.
5. Add that room-specific URL as a remote MCP connector in an AI client that supports remote MCP.
6. Keep Roblender open in the same browser profile while using the connector.

Each browser profile gets a separate random room code. All users share the Worker service, not the same scene. The room code is a bearer secret: anyone with the full URL can access and modify that room. Do not post it publicly.

## Connect an AI client

- **ChatGPT:** use the custom remote MCP connector flow available in your ChatGPT workspace/account.
- **Claude:** use Customize → Connectors → Add custom connector and follow its remote MCP setup.
- **Gemini:** only use a Gemini product/surface that explicitly supports remote MCP; support varies by product.

## Available tools

- `roblender_get_scene` — inspect the current scene.
- `roblender_add_object` — create a cube, sphere, or cylinder.
- `roblender_update_object` — edit name, position, rotation, scale, or color.
- `roblender_delete_object` — remove one object.
- `roblender_clear_scene` — clear the room.

## Self-hosting (optional)

If you want to run your own isolated service instead of the shared Roblender server:

```sh
npm install -g wrangler
cd mcp-worker
wrangler login
wrangler deploy
```

Then use your own Worker URL in a self-hosted copy of the editor.

## Hosting and security notes

The shared Worker runs under the Roblender maintainer's Cloudflare account. The maintainer controls availability and may be subject to Cloudflare account limits or usage charges. The current room-code model is not account authentication: each browser profile gets a private random room, but it is not yet an authenticated user account and does not automatically sync the same scene across different devices. Never put AI-provider API keys in the frontend.
