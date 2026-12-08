import { access, copyFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export interface InstallSkillOptions {
  cwd: string;
  home: string;
  global?: boolean;
  dir?: string;
  overwrite?: boolean;
}

export interface InstallSkillResult {
  path: string;
  status: 'installed' | 'updated' | 'exists';
}

const source = fileURLToPath(new URL('../skill/sonimate/SKILL.md', import.meta.url));

const exists = (path: string) =>
  access(path).then(
    () => true,
    () => false,
  );

export async function installSkill(options: InstallSkillOptions): Promise<InstallSkillResult> {
  const base =
    options.dir === undefined
      ? resolve(options.global ? options.home : options.cwd, '.claude', 'skills')
      : resolve(options.cwd, options.dir);
  const path = resolve(base, 'sonimate', 'SKILL.md');
  const present = await exists(path);
  if (present && !options.overwrite) return { path, status: 'exists' };
  await mkdir(dirname(path), { recursive: true });
  await copyFile(source, path);
  return { path, status: present ? 'updated' : 'installed' };
}
