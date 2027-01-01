# Directory listings

The marketplace in this repository serves Claude Code and Codex directly. To
reach people who do not know the repository, the plugin also goes into the
Claude and Cursor directories. Both submissions need a maintainer account; this
file records what to submit and what is ready.

## What the listings must say

Every listing states that **an OpenGrok server is required**. The plugin does
not include or host one.

Suggested short description:

> Search, navigate and read source code in an OpenGrok server, with citable
> file and line links. Requires an OpenGrok server you can reach.

For Claude's directory, add that local MCP servers run in Claude Code and in
Cowork on the user's computer, and are not used in regular Claude chat.

## Claude's directory

Docs: <https://claude.com/docs/directory/publish.md>

Checks before submitting:

- [x] `claude plugin validate --strict --profile directory plugins/opengrok`
      passes, including the licence and icon checks.
- [x] `plugins/opengrok/README.md` exists and says that an OpenGrok server is
      required.
- [x] `plugin.json` has `license`, `icon`, `documentationUrl` and `supportUrl`.
- [ ] The maintainer submits the plugin from the Claude directory form.
- [ ] The maintainer confirms which OpenGrok server reviewers can use, or gives
      them a public example and a test project. Do not publish a private
      address.

The submission is made by the maintainer; the checklist above is what the
directory asks for.

## Cursor's marketplace

Docs: <https://cursor.com/docs/reference/plugins>

Cursor reviews each plugin by hand and accepts root `plugin.json` (the shared
Agent Plugins manifest). Individual users cannot add custom marketplaces, so
this listing is the way they get the plugin; Teams and Enterprise admins can
also import this repository directly.

Checks before submitting:

- [x] `plugins/opengrok/plugin.json` is a valid Agent Plugins 1.0.0 manifest (the
      schema Codex 0.180 accepts; 1.1.0-only fields live in the Claude
      manifest).
- [x] `plugins/opengrok/mcp.json` does not use `${PLUGIN_ROOT}` or
      `${PLUGIN_DATA}`, which Cursor does not expand.
- [x] `plugins/opengrok/README.md` documents the OpenGrok requirement and
      configuration.
- [x] `plugins/opengrok/assets/icon.png` is a square 512×512 PNG.
- [ ] The maintainer submits the repository link at Cursor's marketplace
      publish page.
- [ ] The listing text says that an OpenGrok server is required.

Not included: OpenAI's plugin directory. Local MCP servers are accepted there
only from approved partners.
