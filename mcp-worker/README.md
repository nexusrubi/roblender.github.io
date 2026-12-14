# Roblender MCP plugin server

This is the public source for Roblender's remote MCP server. The public Roblender site uses one centrally hosted Worker and assigns each browser a separate random Durable Object room. Self-hosting remains available for users who want their own service.

## Optional: deploy your own instance

Open the [Roblender website](https://syh4x0rx.github.io/), choose **AI / MCP**, and tap **Deploy your free MCP server**. Or open the [Cloudflare deploy button](https://deploy.workers.cloudflare.com/?url=https%3A%2F%2Fgithub.com%2Fsyh4x0rx%2Froblender.github.io%2Ftree%2Fmain%2Fmcp-worker).

Cloudflare asks you to sign in, authorize deployment, and choose your Workers subdomain. This deploys a separate copy into your own Cloudflare account. No maintainer API token, GitHub secret, or access to the Roblender owner's Cloudflare account is required.

After deployment, copy your Worker `workers.dev` URL. In Roblender → AI / MCP, paste it into **Your deployed Cloudflare Worker URL**, tap **Enable scene bridge**, and copy the generated MCP plugin URL.

Command-line deployment is also supported:

```sh
npm install -g wrangler
cd mcp-worker
wrangler login
wrangler deploy
```

## Add the MCP plugin to an AI client

Use the generated URL as a remote MCP server / custom connector in a client that supports remote MCP:
- ChatGPT: use its custom MCP connector / developer-mode connection flow, if enabled for your workspace or plan.
- Claude: use Customize → Connectors → Add custom connector and follow the remote MCP setup.
- Gemini: only Gemini products and surfaces that explicitly offer remote MCP support can connect; support differs by product.

The room code is a bearer secret. Anyone with the full URL can control that scene. Keep it private.

## Tools

- `roblender_get_scene` — inspect the current scene.
- `roblender_add_object` — create a cube, sphere, or cylinder.
- `roblender_update_object` — update an object's name, position, rotation, scale, or color.
- `roblender_delete_object` — delete one object.
- `roblender_clear_scene` — clear the scene.

Changes are stored in a Durable Object and synchronized into the open Roblender editor. Keep the editor open in the same browser profile and use the same room URL.

## Security and limits

This first version uses a long random room URL as a bearer capability instead of OAuth. Anyone who obtains it can access that room. Do not publish the URL or put AI-provider API keys in the editor. For the shared public Roblender site, users do not need to deploy a Worker. The maintainer operates the shared service. Self-host only if you want your own independent endpoint. GitHub Pages alone cannot run server-side MCP code.
