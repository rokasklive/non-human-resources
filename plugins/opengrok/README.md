# OpenGrok

Lets a coding agent search, read and cite source code on your OpenGrok server. It starts
[opengrok-go-mcp](https://github.com/rokasklive/opengrok-go-mcp) and adds a skill that explains how to search well.

## Set up

1. Install the plugin and start a new chat.
2. Use the command `/opengrok:servers` in Claude Code or `/opengrok-servers` in OpenCode, or ask "Open my OpenGrok servers" in any client. A page opens in your browser.
3. Add the address of your OpenGrok there, and log in if it asks.

Then ask for something, for example: "Use OpenGrok to find which projects use `RetryPolicy`."

Use the same command to add, change or remove servers later. Your login is kept in the credential store of your system and never goes through the AI.

The first start downloads the server, about 7 MB, from its [GitHub release](https://github.com/rokasklive/opengrok-go-mcp/releases), and only
runs it if its checksum is the one in this plugin. It works on macOS, Linux and Windows 10 or later.

## OpenCode

OpenCode 2 installs it from this repository and keeps it up to date:

```bash
opencode plugin add 'github:rokasklive/non-human-resources#main::path:plugins/opengrok'
```

OpenCode 1 cannot install from a folder of a repository. Clone this repository and name the folder in `~/.config/opencode/opencode.json`.
This needs version 1.18.29 or later:

```json
{ "plugin": ["/path/to/non-human-resources/plugins/opengrok"] }
```

An MCP server with the name `opengrok-go-mcp` in your own settings is used instead of the one in this plugin.

## Release a new server version

`scripts/set-server-version.sh v0.8.1` in the root of this repository sets the version and its checksums. Then raise `version`
in both `plugin.json` files and in `package.json`, because clients update only if it changes, and add an entry for it to the [changelog](CHANGELOG.md).
`scripts/check.py` fails without one.

## License

This plugin is under the [MIT License](LICENSE). The server that it downloads,
[opengrok-go-mcp](https://github.com/rokasklive/opengrok-go-mcp), is under the
[Apache License 2.0](https://github.com/rokasklive/opengrok-go-mcp/blob/main/LICENSE). It is not part of this repository.

This is an independent project. It is not affiliated with OpenGrok or Oracle.
