import { assertEquals } from '@std/assert';
import { resolveBranchPrefix } from './config.ts';

Deno.test('Returns empty string when neither CLI nor env prefix is provided', () => {
	assertEquals(resolveBranchPrefix(), '');
	assertEquals(resolveBranchPrefix(undefined, undefined), '');
	assertEquals(resolveBranchPrefix(undefined, ''), '');
	assertEquals(resolveBranchPrefix(undefined, '   '), '');
});

Deno.test('Uses env prefix when CLI prefix is not provided', () => {
	assertEquals(resolveBranchPrefix(undefined, 'feature/'), 'feature/');
	assertEquals(resolveBranchPrefix(undefined, '  feature/  '), 'feature/');
});

Deno.test('CLI prefix overrides env prefix', () => {
	assertEquals(resolveBranchPrefix('fix/', 'feature/'), 'fix/');
	assertEquals(resolveBranchPrefix('  fix/  ', 'feature/'), 'fix/');
	assertEquals(resolveBranchPrefix('fix/', undefined), 'fix/');
});

Deno.test('Disabling via CLI overrides env prefix', () => {
	assertEquals(resolveBranchPrefix(false, 'feature/'), '');
	assertEquals(resolveBranchPrefix('', 'feature/'), '');
	assertEquals(resolveBranchPrefix('   ', 'feature/'), '');
});
