import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const pointers = [
  'CLAUDE.md',
  'GEMINI.md',
  '.github/copilot-instructions.md',
  '.cursor/rules/modules.mdc',
];
const skills = ['new-module', 'db-migration'];
const read = (path: string) => readFileSync(path, 'utf8');

describe('contexto para agentes', () => {
  it.each(pointers)('%s apunta a AGENTS.md', (path) => {
    expect(read(path)).toContain('AGENTS.md');
  });

  const copies = ['.claude', '.grok', '.deepcode'].flatMap((dir) =>
    skills.map((name) => ({ dir, name })),
  );

  it.each(copies)('$dir/skills/$name apunta a la versión única', ({ dir, name }) => {
    const source = `.agents/skills/${name}/SKILL.md`;
    expect(existsSync(source)).toBe(true);
    expect(read(`${dir}/skills/${name}/SKILL.md`)).toContain(source);
  });
});
