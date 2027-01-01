# non-human-resources

Agent plugins from [rokasklive](https://github.com/rokasklive). This repository
is a plugin marketplace for Claude Code and Codex, and a package for the shared
[Agent Plugins](https://agent-plugins.org) format used by Codex, ChatGPT desktop
and Cursor.

## Plugins

| Plugin | What it does | Needs |
|---|---|---|
| [`opengrok`](plugins/opengrok) | Search, navigate and read source code in an OpenGrok server, with citable file and line URLs. | An OpenGrok server you can reach, and Go 1.26+ for `go run`. |

### Install `opengrok`

**Claude Code**

```bash
claude plugin marketplace add rokasklive/non-human-resources
claude plugin install opengrok@non-human-resources
```

Claude Code asks for the OpenGrok address and an optional API token when the
plugin is installed. The token is stored as a sensitive value in Claude Code's
credential store. Or pass the address up front:

```bash
claude plugin install opengrok@non-human-resources \
  --config opengrok_base_url=https://opengrok.example.com/source
```

**Codex**

```bash
codex plugin marketplace add rokasklive/non-human-resources
codex plugin add opengrok@non-human-resources
```

In the ChatGPT desktop app, open the Plugins Directory, choose the
`non-human-resources` marketplace and install `opengrok`.

**Cursor**

Cursor loads the shared Agent Plugins format. Individual Cursor users install
the plugin from Cursor's marketplace (listing in preparation); Cursor Teams and
Enterprise admins can import this repository as a custom marketplace.

An OpenGrok server is required in every client. The plugin does not include or
host one. Without a saved server, the plugin's skill tells the agent how to run
`setup` with your OpenGrok address.

## Repository layout

| Path | Used by |
|---|---|
| `.claude-plugin/marketplace.json` | Claude Code marketplace catalogue |
| `.agents/plugins/marketplace.json` | Codex marketplace catalogue |
| `plugins/opengrok/plugin.json`, `plugins/opengrok/mcp.json` | Shared Agent Plugins manifest and MCP servers (Codex, ChatGPT desktop, Cursor) |
| `plugins/opengrok/.claude-plugin/plugin.json`, `plugins/opengrok/.mcp.json` | Claude Code manifest, with questions for the OpenGrok address and token |
| `plugins/opengrok/skills/opengrok/SKILL.md` | The skill loaded by every client |
| `docs/directories.md` | Checklist and listing text for the Claude and Cursor directories |

The plugin starts one pinned version of
[`opengrok-go-mcp`](https://github.com/rokasklive/opengrok-go-mcp) with `go run`.
It has no credential in any file and no install script.

## Validate

```bash
node scripts/validate.mjs
claude plugin validate --strict --profile directory plugins/opengrok
claude plugin validate --strict .
```

`node scripts/validate.mjs` checks the manifests, skill, icon, licence and that
the pinned server version exists as a tag in `rokasklive/opengrok-go-mcp`. CI
runs it on every push and pull request. Set `SKIP_REMOTE_VERSION_CHECK=1` to run
it offline.

## Adding a plugin

Add a directory under `plugins/`, list it in both marketplace catalogues with a
relative source such as `./plugins/name`, and add it to the table above. Each
plugin needs its own `plugin.json`, any files it starts, and a README.

## Updating a pinned server version

Every release of [`opengrok-go-mcp`](https://github.com/rokasklive/opengrok-go-mcp)
should be followed by a small update here, so that new installs start the new
release:

1. Change the pinned version in
   `plugins/opengrok/mcp.json` and `plugins/opengrok/.mcp.json` (the same
   `go run ...@vX.Y.Z` argument in both), and leave the version of the plugin
   itself in `plugin.json` and `.claude-plugin/plugin.json` unchanged unless
   the plugin changes.
2. Wait for the tag to exist on GitHub; `node scripts/validate.mjs` checks it
   and fails otherwise.
3. Open a pull request. Clients pick the new version the next time they update
   the plugin from the marketplace.

The release checklist in the server repository's `CONTRIBUTING.md` should name
this step.

## License

MIT. See [LICENSE](LICENSE).
