import { test, expect } from '@playwright/test';
import { runCommand } from '../src/lib/terminal';
import { resolveModules } from '../src/data/modules';
import { kilnToml } from '../src/lib/toml';

test.describe('terminal parser', () => {
  test('known commands return output', () => {
    expect(runCommand('help').out.join('\n')).toContain('kilnctl');
    expect(runCommand('  kilnctl   module list ').out.length).toBeGreaterThan(5);
    expect(runCommand('pwd').out).toEqual(['/home/visitor']);
  });
  test('clear clears, unknown input is never executed', () => {
    expect(runCommand('clear').clear).toBe(true);
    const r = runCommand('rm -rf / ; alert(1)');
    expect(r.out[0]).toContain('command not found: rm');
  });
});

test.describe('modules and config', () => {
  test('dependencies resolve transitively and are marked implied', () => {
    const { all, implied } = resolveModules(['gaming', 'development']);
    expect([...all].sort()).toEqual(['containers', 'development', 'gaming', 'multimedia']);
    expect(implied.get('multimedia')).toBe('gaming');
    expect(implied.has('gaming')).toBe(false);
  });
  test('a module picked directly is not implied', () => {
    const { implied } = resolveModules(['gaming', 'multimedia']);
    expect(implied.has('multimedia')).toBe(false);
  });
  test('kiln.toml reflects selection and is labelled as a preview', () => {
    const toml = kilnToml(new Set(['gaming']), 'gaming');
    expect(toml).toContain('PREVIEW FORMAT');
    expect(toml).toMatch(/gaming\s+= true/);
    expect(toml).toMatch(/printing\s+= false/);
    expect(toml).toContain('profile = "gaming"');
  });
});
