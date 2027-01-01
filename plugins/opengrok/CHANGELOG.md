# Changelog

Changes of the OpenGrok plugin. Those of the server that it starts are in the
[changelog of opengrok-go-mcp](https://github.com/rokasklive/opengrok-go-mcp/blob/main/CHANGELOG.md).

## [0.2.1] - 2027-01-01

- Starts the server version v0.8.0. If a saved login cannot be read, it says so, and how to use it again.

## [0.2.0] - 2027-01-01

- Works in OpenCode 2, and in OpenCode 1 from a local copy. `/opengrok-servers` opens the page for the servers there.

## [0.1.6] - 2027-01-01

- If the OpenGrok tools are missing, the agent says so at the start of its answer, with the command that shows the reason. Before, it
  could answer from other sources without a word.

## [0.1.5] - 2027-01-01

- Starts the server version v0.8.0-beta.5.
- If the download of the server fails, the error names the next step, and the agent knows how to find the reason.

## [0.1.4] - 2027-01-01

- Starts the server version v0.8.0-beta.4. Its page for servers is easier to read and shows when it is working.

## [0.1.3] - 2027-01-01

- Starts the server version v0.8.0-beta.3. Its page for servers offers to connect despite a bad certificate or outdated TLS, after a warning.

## [0.1.2] - 2027-01-01

- The MCP server is called `opengrok-go-mcp`, so that an older setup with the name `opengrok` does not hide it.

## [0.1.1] - 2027-01-01

- First version, for Claude Code and Codex. It downloads the server version v0.8.0-beta.2, checks it and starts it.
- `/opengrok:servers` opens the page to add, change and remove OpenGrok servers.
