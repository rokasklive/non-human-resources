---
name: servers
description: Open the page to add, change, test or remove OpenGrok servers, or to log in to one or out of it. Use when the user wants to set up or manage their OpenGrok servers.
allowed-tools: mcp__plugin_opengrok_opengrok-go-mcp__opengrok_servers
---

Call the tool `opengrok_servers` of the MCP server `opengrok-go-mcp`. It opens the page in the user's browser. Then tell the user in one sentence that the page is open. Do not search for anything.

If there is no such tool, do not guess why. Find the reason and tell the user:

1. Look in the settings of the client for another MCP server with the name `opengrok-go-mcp`. It takes the place of the one in this plugin, also when it is disabled.
2. If there is none, run `bin/opengrok-go-mcp --version` in the folder of this plugin, two folders above this file, and show the error that it prints, with the next step that it names. On Windows, run `bin\opengrok-go-mcp.cmd --version`.
   If your own commands run in a sandbox, without network access or with a read-only file system, an error about that is not the reason. Do not give it as the reason: ask the user to run the command in a terminal, and give it with its full path.
3. If it prints a version, the server works now. Tell the user to start a new chat, because the client starts it only then.

Never ask for a password or token in the chat. The page asks for it.
