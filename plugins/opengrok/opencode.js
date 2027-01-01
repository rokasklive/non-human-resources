// The OpenCode part of this plugin: starts the same server and adds the same skill as in the other clients.
// OpenCode 2 calls setup(), OpenCode 1 (1.18.29 or later) calls server().
import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"

const file = (path) => fileURLToPath(new URL(path, import.meta.url))
const name = "opengrok-go-mcp"
const program = process.platform === "win32" ? [file("bin/opengrok-go-mcp.cmd")] : ["sh", file("bin/opengrok-go-mcp")]
const startup = 150_000 // the first start downloads the server, for at most 120 seconds

async function skill(folder) {
  const path = file(`skills/${folder}/SKILL.md`)
  const [, head, content] = (await readFile(path, "utf8")).match(/^---\r?\n(.*?)\r?\n---\r?\n(.*)$/s)
  return { path, content: `${content.trim()}\n\nThis file is ${path}`, description: head.match(/^description: (.*)$/m)[1].trim() }
}

export default {
  id: "opengrok",

  async setup(ctx) {
    const [search, servers] = await Promise.all([skill("opengrok"), skill("servers")])
    await ctx.mcp.transform((editor) => {
      // An entry that the user made wins. Without Code Mode, the agent sees the few tools directly, as the skill describes them.
      if (!editor.get(name)) editor.set(name, { type: "local", command: program, codemode: false, timeout: { startup } })
    })
    await ctx.skill.transform((editor) => {
      if (!editor.get("opengrok")) editor.add({ id: "opengrok", name: "opengrok", ...search })
    })
    await ctx.command.transform((editor) => {
      editor.add({
        name: "opengrok-servers",
        description: servers.description,
        execute: ({ sessionID, prompt, delivery }) =>
          ctx.session.prompt({ ...prompt, sessionID, delivery, text: `${servers.content}\n\n${prompt.text}`.trim() }),
      })
    })
  },

  async server() {
    const servers = await skill("servers")
    return {
      async config(config) {
        config.mcp = { [name]: { type: "local", command: program, timeout: startup }, ...config.mcp }
        config.skills = { ...config.skills, paths: [...(config.skills?.paths ?? []), file("skills/opengrok")] }
        config.command = {
          "opengrok-servers": { description: servers.description, template: servers.content },
          ...config.command,
        }
      },
    }
  },
}
