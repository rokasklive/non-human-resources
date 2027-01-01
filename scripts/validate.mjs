#!/usr/bin/env node
// SPDX-License-Identifier: MIT
//
// Checks the marketplace catalogues, the plugin manifests and the skill
// without network access, except for one check that the pinned server
// version exists as a tag in rokasklive/opengrok-go-mcp.
// Set SKIP_REMOTE_VERSION_CHECK=1 to skip that check.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const notes = [];

function fail(message) {
  errors.push(message);
}

function readJson(relative) {
  const file = path.join(ROOT, relative);
  if (!fs.existsSync(file)) {
    fail(`${relative} is missing`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    fail(`${relative} is not valid JSON: ${err.message}`);
    return null;
  }
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function isHttpsUrl(value) {
  return isNonEmptyString(value) && value.startsWith('https://');
}

const NAME_RE = /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/;
const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const SERVER_ARG_RE = /^github\.com\/rokasklive\/opengrok-go-mcp\/cmd\/opengrok-go-mcp@(v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/;

function validPluginName(name, where) {
  if (!isNonEmptyString(name) || !NAME_RE.test(name) || name.includes('--') || name.includes('..')) {
    fail(`${where}: name ${JSON.stringify(name)} must be lowercase letters, digits, dots and hyphens, without -- or ..`);
    return false;
  }
  return true;
}

function checkPngIcon(relative) {
  const file = path.join(ROOT, relative);
  if (!fs.existsSync(file)) {
    fail(`${relative} is missing`);
    return;
  }
  const bytes = fs.readFileSync(file);
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (bytes.length < 24 || !bytes.subarray(0, 8).equals(signature)) {
    fail(`${relative} is not a PNG file`);
    return;
  }
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width !== height) {
    fail(`${relative} must be square, got ${width}x${height}`);
  }
  if (width < 512) {
    notes.push(`${relative} is ${width}x${height}; 512x512 is recommended for directory listings`);
  }
}

function checkSkill(relativeDir, pluginName) {
  const file = path.join(ROOT, relativeDir, 'SKILL.md');
  if (!fs.existsSync(file)) {
    fail(`${relativeDir}/SKILL.md is missing`);
    return;
  }
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  if (!text.startsWith('---\n')) {
    fail(`${relativeDir}/SKILL.md must start with YAML frontmatter`);
    return;
  }
  const end = text.indexOf('\n---\n', 4);
  if (end < 0) {
    fail(`${relativeDir}/SKILL.md frontmatter is not closed`);
    return;
  }
  const frontmatter = text.slice(4, end);
  const body = text.slice(end + 5).trim();
  const fields = {};
  for (const line of frontmatter.split('\n')) {
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (match) {
      fields[match[1]] = match[2].trim().replace(/^"(.*)"$/, '$1');
    }
  }
  const dirName = path.basename(relativeDir);
  if (fields.name !== dirName) {
    fail(`${relativeDir}/SKILL.md: name ${JSON.stringify(fields.name)} must match the folder ${dirName}`);
  }
  if (!isNonEmptyString(fields.description)) {
    fail(`${relativeDir}/SKILL.md: description is required`);
  } else if (fields.description.length > 1024) {
    fail(`${relativeDir}/SKILL.md: description is ${fields.description.length} characters, the limit is 1024`);
  }
  if (!body) {
    fail(`${relativeDir}/SKILL.md has no instructions after the frontmatter`);
  }
  if (pluginName && fields.name && !fields.name.startsWith('---')) {
    notes.push(`${relativeDir}/SKILL.md adds skill ${fields.name} to ${pluginName}`);
  }
}

function checkNoCredentials(relativeDir) {
  const patterns = [
    [/ghp_[A-Za-z0-9]{20,}/, 'a GitHub personal access token'],
    [/github_pat_[A-Za-z0-9_]{20,}/, 'a GitHub fine-grained token'],
    [/sk-[A-Za-z0-9]{20,}/, 'an API secret key'],
    [/AKIA[0-9A-Z]{16}/, 'an AWS access key'],
    [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'a private key'],
  ];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile()) {
        const relative = path.relative(ROOT, full);
        if (entry.name === '.env' || /\.(pem|key|p12|pfx)$/i.test(entry.name)) {
          fail(`${relative}: a credential file must not be in the repository`);
          continue;
        }
        if (!/\.(json|md|mjs|js|ya?ml|txt)$/i.test(entry.name)) {
          continue;
        }
        const text = fs.readFileSync(full, 'utf8');
        for (const [pattern, what] of patterns) {
          if (pattern.test(text)) {
            fail(`${relative} contains what looks like ${what}`);
          }
        }
      }
    }
  };
  walk(path.join(ROOT, relativeDir));
}

function checkServerConfig(relative, { allowPluginRoot }) {
  const config = readJson(relative);
  if (!config) return null;
  if (path.basename(relative) === 'mcp.json' &&
      config.$schema !== 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json') {
    fail(`${relative}: $schema must be https://agent-plugins.org/schemas/1.0.0/mcp.schema.json`);
  }
  const servers = config.mcpServers;
  if (!servers || typeof servers !== 'object' || Array.isArray(servers)) {
    fail(`${relative}: mcpServers must be an object`);
    return null;
  }
  const server = servers.opengrok;
  if (!server) {
    fail(`${relative}: mcpServers.opengrok is missing`);
    return null;
  }
  if (server.type !== 'stdio') fail(`${relative}: mcpServers.opengrok.type must be stdio`);
  if (server.command !== 'go') fail(`${relative}: mcpServers.opengrok.command must be go`);
  const args = Array.isArray(server.args) ? server.args : [];
  if (args[0] !== 'run') fail(`${relative}: args must start with run`);
  const pinned = args.map((arg) => String(arg).match(SERVER_ARG_RE)).find(Boolean);
  if (!pinned) {
    fail(`${relative}: args must pin github.com/rokasklive/opengrok-go-mcp/cmd/opengrok-go-mcp@vX.Y.Z`);
  }
  const serialized = JSON.stringify(config);
  if (!allowPluginRoot && (serialized.includes('${PLUGIN_ROOT}') || serialized.includes('${PLUGIN_DATA}'))) {
    fail(`${relative}: must not use PLUGIN_ROOT or PLUGIN_DATA, Cursor does not expand them`);
  }
  const env = server.env || {};
  for (const key of Object.keys(env)) {
    if (/TOKEN|PASSWORD|SECRET|KEY/i.test(key) && !/^\$\{user_config\.[A-Za-z0-9_]+\}$/.test(String(env[key]))) {
      fail(`${relative}: env.${key} must not contain a literal credential`);
    }
  }
  return { version: pinned ? pinned[1] : null, env, server };
}

// Catalogues
const claudeMarket = readJson('.claude-plugin/marketplace.json');
const codexMarket = readJson('.agents/plugins/marketplace.json');

const listed = new Set();

if (claudeMarket) {
  validPluginName(claudeMarket.name, '.claude-plugin/marketplace.json');
  if (!claudeMarket.owner || !isNonEmptyString(claudeMarket.owner.name)) {
    fail('.claude-plugin/marketplace.json: owner.name is required');
  }
  if (!isNonEmptyString(claudeMarket.description)) {
    notes.push('.claude-plugin/marketplace.json: description is recommended');
  }
  if (!Array.isArray(claudeMarket.plugins) || claudeMarket.plugins.length === 0) {
    fail('.claude-plugin/marketplace.json: plugins must list the plugins');
  } else {
    for (const [index, entry] of claudeMarket.plugins.entries()) {
      const where = `.claude-plugin/marketplace.json plugins[${index}]`;
      if (!entry || typeof entry !== 'object') {
        fail(`${where} must be an object`);
        continue;
      }
      validPluginName(entry.name, where);
      if (!isNonEmptyString(entry.description)) fail(`${where}: description is required`);
      if (typeof entry.source !== 'string' || !entry.source.startsWith('./')) {
        fail(`${where}: source must be a relative path starting with ./`);
        continue;
      }
      const dir = path.join(ROOT, entry.source);
      if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
        fail(`${where}: source ${entry.source} is not a directory`);
        continue;
      }
      const manifest = readJson(path.join(entry.source.replace(/^\.\//, ''), '.claude-plugin', 'plugin.json'));
      if (manifest) {
        if (manifest.name !== entry.name) {
          fail(`${where}: name ${entry.name} does not match the plugin manifest name ${manifest.name}`);
        }
        if (entry.version !== undefined && entry.version !== manifest.version) {
          fail(`${where}: version ${entry.version} differs from plugin.json ${manifest.version}`);
        }
      }
      listed.add(entry.name);
    }
  }
}

if (codexMarket) {
  if (claudeMarket && codexMarket.name !== claudeMarket.name) {
    fail(`.agents/plugins/marketplace.json: name ${codexMarket.name} must match the Claude marketplace name`);
  }
  if (!claudeMarket) validPluginName(codexMarket.name, '.agents/plugins/marketplace.json');
  if (!codexMarket.interface || !isNonEmptyString(codexMarket.interface.displayName)) {
    fail('.agents/plugins/marketplace.json: interface.displayName is required');
  }
  if (!Array.isArray(codexMarket.plugins) || codexMarket.plugins.length === 0) {
    fail('.agents/plugins/marketplace.json: plugins must list the plugins');
  } else {
    const codexListed = new Set();
    for (const [index, entry] of codexMarket.plugins.entries()) {
      const where = `.agents/plugins/marketplace.json plugins[${index}]`;
      if (!entry || typeof entry !== 'object') {
        fail(`${where} must be an object`);
        continue;
      }
      validPluginName(entry.name, where);
      const source = entry.source;
      if (!source || typeof source !== 'object' || source.source !== 'local' ||
          typeof source.path !== 'string' || !source.path.startsWith('./')) {
        fail(`${where}: source must be { "source": "local", "path": "./plugins/<name>" }`);
      } else {
        if (!fs.existsSync(path.join(ROOT, source.path))) {
          fail(`${where}: source.path ${source.path} does not exist`);
        }
        const claudeEntry = claudeMarket?.plugins?.find((p) => p.name === entry.name);
        if (claudeEntry && claudeEntry.source !== source.path) {
          fail(`${where}: source.path ${source.path} differs from the Claude catalogue ${claudeEntry.source}`);
        }
      }
      if (!entry.policy || !isNonEmptyString(entry.policy.installation) || !isNonEmptyString(entry.policy.authentication)) {
        fail(`${where}: policy.installation and policy.authentication are required`);
      }
      if (!isNonEmptyString(entry.category)) fail(`${where}: category is required`);
      codexListed.add(entry.name);
    }
    if (claudeMarket?.plugins) {
      for (const entry of claudeMarket.plugins) {
        if (!codexListed.has(entry.name)) fail(`.agents/plugins/marketplace.json: plugin ${entry.name} is missing`);
      }
    }
  }
}

// Plugins
const pluginRoots = fs.existsSync(path.join(ROOT, 'plugins'))
  ? fs.readdirSync(path.join(ROOT, 'plugins'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)
  : [];

for (const plugin of pluginRoots) {
  if (!listed.has(plugin)) {
    fail(`plugins/${plugin} is not listed in .claude-plugin/marketplace.json`);
  }
}

const pinnedVersions = new Set();

for (const plugin of pluginRoots) {
  const base = `plugins/${plugin}`;
  const rootManifest = readJson(`${base}/plugin.json`);
  if (rootManifest) {
    if (rootManifest.$schema !== 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json') {
      fail(`${base}/plugin.json: $schema must be https://agent-plugins.org/schemas/1.0.0/plugin.schema.json`);
    }
    validPluginName(rootManifest.name, `${base}/plugin.json`);
    if (rootManifest.name !== plugin) fail(`${base}/plugin.json: name must match the folder ${plugin}`);
    if (!isNonEmptyString(rootManifest.version) || !SEMVER_RE.test(rootManifest.version)) {
      fail(`${base}/plugin.json: version must be a semver string`);
    }
    if (!isNonEmptyString(rootManifest.description)) fail(`${base}/plugin.json: description is required`);
    if (!rootManifest.author || !isNonEmptyString(rootManifest.author.name)) {
      fail(`${base}/plugin.json: author.name is required`);
    }
    if (!isNonEmptyString(rootManifest.license)) fail(`${base}/plugin.json: license is required`);
    if (!isHttpsUrl(rootManifest.repository)) fail(`${base}/plugin.json: repository must be an https URL`);
  }

  const shared = checkServerConfig(`${base}/mcp.json`, { allowPluginRoot: false });
  if (shared && shared.version) pinnedVersions.add(shared.version);

  const claude = readJson(`${base}/.claude-plugin/plugin.json`);
  if (claude) {
    if (rootManifest) {
      if (claude.name !== rootManifest.name) fail(`${base}/.claude-plugin/plugin.json: name differs from plugin.json`);
      if (claude.version !== rootManifest.version) {
        fail(`${base}/.claude-plugin/plugin.json: version differs from plugin.json`);
      }
    }
    validPluginName(claude.name, `${base}/.claude-plugin/plugin.json`);
    if (!isNonEmptyString(claude.description)) fail(`${base}/.claude-plugin/plugin.json: description is required`);
    if (!claude.author || !isNonEmptyString(claude.author.name)) {
      fail(`${base}/.claude-plugin/plugin.json: author.name is required`);
    }
    if (!isNonEmptyString(claude.license)) fail(`${base}/.claude-plugin/plugin.json: license is required`);
    if (!isNonEmptyString(claude.icon)) {
      fail(`${base}/.claude-plugin/plugin.json: icon is required for the directory listing`);
    } else {
      checkPngIcon(path.join(base, claude.icon.replace(/^\.\//, '')));
    }
    for (const field of ['homepage', 'documentationUrl', 'supportUrl']) {
      if (claude[field] !== undefined && !isHttpsUrl(claude[field])) {
        fail(`${base}/.claude-plugin/plugin.json: ${field} must be an https URL`);
      }
    }
    if (!isHttpsUrl(claude.documentationUrl)) fail(`${base}/.claude-plugin/plugin.json: documentationUrl is required`);
    if (!isHttpsUrl(claude.supportUrl)) fail(`${base}/.claude-plugin/plugin.json: supportUrl is required`);
    const config = claude.userConfig || {};
    if (config.opengrok_base_url) {
      if (config.opengrok_base_url.type !== 'string') fail(`${base}/.claude-plugin/plugin.json: opengrok_base_url must be a string`);
      if (config.opengrok_base_url.required !== true) fail(`${base}/.claude-plugin/plugin.json: opengrok_base_url must be required`);
    } else {
      fail(`${base}/.claude-plugin/plugin.json: userConfig.opengrok_base_url is required`);
    }
    if (config.opengrok_api_token) {
      if (config.opengrok_api_token.type !== 'string') fail(`${base}/.claude-plugin/plugin.json: opengrok_api_token must be a string`);
      if (config.opengrok_api_token.sensitive !== true) fail(`${base}/.claude-plugin/plugin.json: opengrok_api_token must be sensitive`);
    }
  }

  const claudeConfigPath = `${base}/.mcp.json`;
  if (fs.existsSync(path.join(ROOT, claudeConfigPath))) {
    const claudeConfig = readJson(claudeConfigPath);
    if (claudeConfig) {
      const server = claudeConfig.mcpServers?.opengrok;
      if (!server) {
        fail(`${claudeConfigPath}: mcpServers.opengrok is missing`);
      } else {
        const args = Array.isArray(server.args) ? server.args : [];
        const pinned = args.map((arg) => String(arg).match(SERVER_ARG_RE)).find(Boolean);
        if (!pinned) {
          fail(`${claudeConfigPath}: args must pin the server version`);
        } else {
          pinnedVersions.add(pinned[1]);
        }
        const declared = Object.keys(claude?.userConfig || {});
        const serialized = JSON.stringify(server);
        for (const match of serialized.matchAll(/\$\{user_config\.([A-Za-z0-9_]+)\}/g)) {
          if (!declared.includes(match[1])) {
            fail(`${claudeConfigPath}: \${user_config.${match[1]}} is not declared in userConfig`);
          }
        }
      }
    }
  } else {
    fail(`${claudeConfigPath} is missing`);
  }

  if (pinnedVersions.size > 1) {
    fail(`plugins/${plugin}: pinned server versions differ: ${[...pinnedVersions].join(', ')}`);
  }

  if (!fs.existsSync(path.join(ROOT, base, 'README.md'))) {
    fail(`${base}/README.md is required`);
  } else {
    const readme = fs.readFileSync(path.join(ROOT, base, 'README.md'), 'utf8');
    if (!/open.?grok server/i.test(readme)) {
      notes.push(`${base}/README.md should state that an OpenGrok server is required`);
    }
  }

  const skillsDir = path.join(ROOT, base, 'skills');
  if (!fs.existsSync(skillsDir)) {
    fail(`${base}/skills/ is missing; clients need a skill for answering questions about the plugin`);
  } else {
    const skills = fs.readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory());
    if (skills.length === 0) fail(`${base}/skills/ has no skill`);
    for (const skill of skills) {
      checkSkill(`${base}/skills/${skill.name}`, plugin);
    }
  }

  checkNoCredentials(base);
}

for (const version of pinnedVersions) {
  if (process.env.SKIP_REMOTE_VERSION_CHECK === '1') {
    notes.push(`skipped remote check that tag ${version} exists`);
    continue;
  }
  const tag = version.startsWith('v') ? version : `v${version}`;
  let out = '';
  try {
    out = execFileSync(
      'git',
      ['ls-remote', '--tags', 'https://github.com/rokasklive/opengrok-go-mcp.git', `refs/tags/${tag}`],
      { encoding: 'utf8', timeout: 30000, stdio: ['ignore', 'pipe', 'pipe'] }
    ).trim();
  } catch (err) {
    fail(`could not check that ${tag} exists in rokasklive/opengrok-go-mcp: ${err.message.split('\n')[0]}`);
    continue;
  }
  if (!out) {
    fail(`pinned server version ${tag} does not exist as a tag in rokasklive/opengrok-go-mcp`);
  } else {
    notes.push(`pinned server version ${tag} exists`);
  }
}

for (const note of notes) process.stdout.write(`note: ${note}\n`);
if (errors.length > 0) {
  for (const error of errors) process.stderr.write(`error: ${error}\n`);
  process.stderr.write(`\n${errors.length} problem(s) found\n`);
  process.exit(1);
}
process.stdout.write(`OK: ${pluginRoots.length} plugin(s), ${listed.size} marketplace entries\n`);
