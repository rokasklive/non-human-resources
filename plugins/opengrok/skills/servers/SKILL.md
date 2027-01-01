---
name: servers
description: Open the page to add, change, test or remove OpenGrok servers, or to log in to one or out of it. Use when the user wants to set up or manage their OpenGrok servers.
allowed-tools: mcp__plugin_opengrok_opengrok__opengrok_servers
---

Call the tool `opengrok_servers` of the OpenGrok MCP server. It opens the page in the user's browser. Then tell the user in one sentence that the page is open. Do not search for anything.

If there is no such tool, the server did not start. The first start downloads it from GitHub, so ask the user to check their internet connection and restart the client.

Never ask for a password or token in the chat. The page asks for it.
