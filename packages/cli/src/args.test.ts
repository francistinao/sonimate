import { describe, expect, it } from 'vitest';
import { parseArgs } from './args.ts';

describe('parseArgs', () => {
  it('reads the mcp command', () => {
    expect(parseArgs(['mcp'])).toEqual({ command: 'mcp' });
  });

  it('reads skill flags', () => {
    expect(parseArgs(['skill', '--global', '--overwrite'])).toEqual({
      command: 'skill',
      global: true,
      overwrite: true,
    });
    expect(parseArgs(['skill', '--dir', 'agents/skills'])).toEqual({
      command: 'skill',
      dir: 'agents/skills',
    });
  });

  it('falls back to help for nothing, unknown commands and --help', () => {
    expect(parseArgs([])).toEqual({ command: 'help' });
    expect(parseArgs(['deploy'])).toEqual({ command: 'help', unknown: 'deploy' });
    expect(parseArgs(['--help'])).toEqual({ command: 'help' });
  });

  it('rejects --dir without a value and unknown flags', () => {
    expect(parseArgs(['skill', '--dir'])).toEqual({ command: 'help', unknown: '--dir' });
    expect(parseArgs(['skill', '--force'])).toEqual({ command: 'help', unknown: '--force' });
  });
});
