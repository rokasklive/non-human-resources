# Non-Human Resources

Plugins that help coding agents do their job.

| Plugin | What it does |
|---|---|
| [opengrok](plugins/opengrok/README.md) | Search, read and cite source code that is indexed in OpenGrok |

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

OpenCode 2:

```bash
opencode plugin add 'github:rokasklive/non-human-resources#main::path:plugins/opengrok'
```

For OpenCode 1, see the README of the plugin.

## Update

```bash
claude plugin marketplace update non-human-resources
claude plugin update opengrok@non-human-resources
```

```bash
codex plugin marketplace upgrade non-human-resources
```

OpenCode updates the plugin by itself.

Start a new chat after an install or update.

## License

[MIT](LICENSE), unless the folder of a plugin has another license. Programs that a plugin downloads have their own.
