---
name: opengrok
description: Find, read and cite source code on an OpenGrok server. Use when the user mentions OpenGrok, asks about code in a repository that is not in the local checkout, wants to know which projects use something, or wants to set up, log in to or change an OpenGrok server.
---

# OpenGrok

Use the local checkout for its own files. Use OpenGrok for code that is not there, and for searches across repositories.

## Search

1. Find the project with `opengrok_projects` (`operation=list`) if the user did not name one. Do not guess it from the name of the local repository.
2. Search with `opengrok_search` (`operation=code`) for one distinctive identifier, not a sentence. Words must match completely: `timeout` does not find `WithTimeout`, but `*timeout*` does.
   - Where a symbol is defined: `opengrok_symbols` with `operation=definitions`.
   - Who uses it: `operation=references`, or `operation=find` for the definition and its uses in one call.
   - A file by name: `opengrok_search` with `operation=code` and `mode=path`.
3. Read around a hit with `opengrok_read` before you draw a conclusion.
4. Cite what you use as `[path:line](citation.url)`.

If a tool has a field `server`, the user has several OpenGrok servers. Use the one they named, and ask if it is unclear.

Read `warnings` in each response. `PROJECT_COPY_MAY_BE_OLD` and `NEWEST_COMMIT_UNKNOWN` mean that the real code can be newer: say so in the answer. Nothing found does not prove that something does not exist.

OpenGrok searches text and ctags symbols. It has no call graph, so check a relationship in the source before you state it.

## Set up

If no server is saved, or the user wants to add, change or remove one or log in, call `opengrok_servers`. It opens a page in their browser. When they say it is done, call the first tool again. No restart is needed.

If a tool answers with a link to log in, give it to the user.

Never ask for a password or token in the chat. The page asks for it and keeps it in the credential store of the system.
