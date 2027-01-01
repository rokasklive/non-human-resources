---
name: opengrok
description: Search, navigate and read code in an OpenGrok server, with citations for files and lines. Use when the code lives in an OpenGrok instance, is too large to read locally, or the user names an OpenGrok project or server.
---

# OpenGrok

Use the OpenGrok MCP tools before a local shell search when the code is indexed
in OpenGrok. An OpenGrok server is required; the plugin starts the
`opengrok-go-mcp` server and this skill tells you how to use it.

## When to use it

- The user asks about code in an OpenGrok project, or names an OpenGrok server.
- The repository is large and already indexed in OpenGrok, or is not checked
  out locally.
- You need file contents, symbol definitions or references with citable URLs.

Prefer local files and tools when the code is in the current workspace and no
OpenGrok server applies.

## How to search

1. If `opengrok://capabilities` is available, read it to see which tools and
   operations work. When several servers are saved, tools have a `server`
   field: use the name the user means and ask when it is unclear.
2. Find the project first: `opengrok_projects` with `operation: "list"`, and
   `"overview"` for a summary. Pass `project` on later calls; without it only
   the default project is searched.
3. Search with `opengrok_search` (`operation: "code"` for text, `"read"` for a
   file). Narrow with `path_prefix`, `path_exclude` and `file_type`; page with
   `page_size` and `next_cursor` instead of `max_results`.
4. Follow symbols with `opengrok_symbols`: `definitions`, `references`, `find`
   or `list`.
5. Read with `opengrok_read`: `file`, `context`, `outline` or `history`. Cite
   the `citation.url` and the line numbers the server returns.
6. Read `warnings[]` and errors. They name the scope that was searched, say
   when results may be truncated or stale, and tell you what to change. Do not
   treat `NO_RESULTS` as proof that code does not exist when only the default
   project or one path was searched.

## When no OpenGrok server is configured

If a tool says that no server is configured, or gives a link to a local page,
tell the user to open that link and add the server there.

Without a link, ask the user for the OpenGrok address they use in the browser
(such as `https://opengrok.example.com/source`), then run the setup command in
a shell:

```bash
go run github.com/rokasklive/opengrok-go-mcp/cmd/opengrok-go-mcp@latest setup <address>
```

It tests the connection, saves the address for the next calls and opens a page
if the server needs a login. Never ask the user to paste a password or token
into the chat, and never write one into a file.
