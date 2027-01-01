# OpenGrok

An Agent Plugins package for [OpenGrok](https://github.com/oracle/opengrok), the
source code search and cross-reference server. It starts the
[opengrok-go-mcp](https://github.com/rokasklive/opengrok-go-mcp) MCP server,
pinned to one release, and adds a short skill for searching and reading code
through it.

**Requires an OpenGrok server.** The plugin does not include, host or index a
server. It connects to one you can reach, such as `https://opengrok.example.com/source`.
Go is needed to build and start the server with `go run` (npm is planned).

## What it installs

- The `opengrok-go-mcp` stdio MCP server, with the compact surface:
  `opengrok_projects`, `opengrok_search`, `opengrok_symbols`, `opengrok_read`.
- The `opengrok` skill: when to use OpenGrok, how to search, and how to run
  `setup` when no server is configured yet.
- In Claude Code, two configuration questions: the **OpenGrok address**
  (required) and an **optional OpenGrok API token** (stored as a sensitive
  value in Claude Code's credential store).

The plugin works in Claude Code, Codex, ChatGPT desktop and Cursor, the clients
that load the shared [Agent Plugins](https://agent-plugins.org) format. For
clients without plugin support, configure the server directly as described in
the [server README](https://github.com/rokasklive/opengrok-go-mcp#readme).

## Install

Claude Code:

```bash
claude plugin marketplace add rokasklive/non-human-resources
claude plugin install opengrok@non-human-resources
```

Codex:

```bash
codex plugin marketplace add rokasklive/non-human-resources
codex plugin add opengrok@non-human-resources
```

Cursor imports custom marketplaces only on Teams and Enterprise plans; other
users install the plugin from Cursor's marketplace listing. See the
[marketplace README](../..) for details.

With several OpenGrok servers, use `opengrok-go-mcp servers` to manage them, or
`setup <address> --name <name>`; the plugin then uses your saved servers. The
Claude plugin sets the address and token from its configuration instead.

## Security

- No credential is in this plugin. The optional token in Claude Code goes to
  Claude Code's credential store, not to files in this repository.
- The plugin starts a local stdio process only; it opens no port.
- The server sends the token only to the configured OpenGrok address and never
  prints it. Logins that need a browser use a local page on the user's computer.

## Links

- [Server documentation](https://github.com/rokasklive/opengrok-go-mcp#readme)
- [Configuration](https://github.com/rokasklive/opengrok-go-mcp/blob/main/docs/configuration.md)
- [Issues](https://github.com/rokasklive/opengrok-go-mcp/issues)

MIT.
