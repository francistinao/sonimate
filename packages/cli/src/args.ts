export type Command =
  | { command: 'mcp' }
  | { command: 'skill'; global?: true; overwrite?: true; dir?: string }
  | { command: 'help'; unknown?: string };

const help = (unknown?: string): Command =>
  unknown === undefined ? { command: 'help' } : { command: 'help', unknown };

export function parseArgs(argv: readonly string[]): Command {
  const [name, ...rest] = argv;
  if (name === 'mcp') return { command: 'mcp' };
  if (name !== 'skill')
    return help(name === undefined || name === '--help' || name === '-h' ? undefined : name);

  const skill: Command & { command: 'skill' } = { command: 'skill' };
  for (let index = 0; index < rest.length; index += 1) {
    const flag = rest[index];
    if (flag === '--global') skill.global = true;
    else if (flag === '--overwrite') skill.overwrite = true;
    else if (flag === '--dir') {
      const dir = rest[index + 1];
      if (dir === undefined || dir.startsWith('--')) return help(flag);
      skill.dir = dir;
      index += 1;
    } else return help(flag);
  }
  return skill;
}
