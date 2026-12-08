#!/usr/bin/env node
import { homedir } from 'node:os';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { parseArgs } from './args.ts';
import { createServer } from './server.ts';
import { installSkill } from './skill.ts';

const usage = `Usage:
  sonimate mcp                         Start the Sonimate MCP server on stdio
  sonimate skill [options]             Install the Sonimate agent skill

Skill options:
  --global          Install to ~/.claude/skills instead of ./.claude/skills
  --dir <path>      Install to a custom skills folder
  --overwrite       Replace an installed skill`;

const command = parseArgs(process.argv.slice(2));

if (command.command === 'mcp') {
  await createServer().connect(new StdioServerTransport());
} else if (command.command === 'skill') {
  const result = await installSkill({ ...command, cwd: process.cwd(), home: homedir() });
  const messages = {
    installed: `Installed the Sonimate skill at ${result.path}`,
    updated: `Updated the Sonimate skill at ${result.path}`,
    exists: `The Sonimate skill is already at ${result.path}. Pass --overwrite to replace it.`,
  };
  console.log(messages[result.status]);
} else {
  if (command.unknown !== undefined) console.error(`Unknown option: ${command.unknown}\n`);
  console.log(usage);
  process.exitCode = command.unknown === undefined ? 0 : 1;
}
