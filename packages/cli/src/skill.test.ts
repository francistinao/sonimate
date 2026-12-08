import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { installSkill } from './skill.ts';

let root: string;
let cwd: string;
let home: string;

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'sonimate-skill-'));
  cwd = join(root, 'project');
  home = join(root, 'home');
  await mkdir(cwd, { recursive: true });
  await mkdir(home, { recursive: true });
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

const skillFile = (base: string) => join(base, 'sonimate', 'SKILL.md');

describe('installSkill', () => {
  it('installs into the project .claude/skills folder', async () => {
    const result = await installSkill({ cwd, home });
    const target = skillFile(join(cwd, '.claude', 'skills'));
    expect(result).toEqual({ path: target, status: 'installed' });
    expect(await readFile(target, 'utf8')).toContain('name: sonimate');
  });

  it('installs into the home folder with global', async () => {
    const result = await installSkill({ cwd, home, global: true });
    expect(result.path).toBe(skillFile(join(home, '.claude', 'skills')));
  });

  it('installs into a custom folder relative to cwd', async () => {
    const result = await installSkill({ cwd, home, dir: 'agents/skills' });
    expect(result.path).toBe(skillFile(join(cwd, 'agents', 'skills')));
  });

  it('keeps an existing skill unless overwrite is set', async () => {
    const target = skillFile(join(cwd, '.claude', 'skills'));
    await mkdir(join(target, '..'), { recursive: true });
    await writeFile(target, 'mine');
    expect(await installSkill({ cwd, home })).toEqual({ path: target, status: 'exists' });
    expect(await readFile(target, 'utf8')).toBe('mine');
    expect(await installSkill({ cwd, home, overwrite: true })).toEqual({
      path: target,
      status: 'updated',
    });
    expect(await readFile(target, 'utf8')).toContain('name: sonimate');
  });
});
