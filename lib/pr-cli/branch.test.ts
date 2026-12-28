import { assertEquals } from '@std/assert';
import { applyBranchPrefix } from './branch.ts';
import { Config } from './config.ts';

Deno.test('Empty or whitespace prefix leaves branch name unchanged', () => {
	assertEquals(applyBranchPrefix('my-branch', ''), 'my-branch');
	assertEquals(applyBranchPrefix('my-branch', '   '), 'my-branch');
	assertEquals(applyBranchPrefix('my-branch', '\t\n'), 'my-branch');
	assertEquals(applyBranchPrefix('my-branch', '/'), 'my-branch');
	assertEquals(applyBranchPrefix('my-branch', '///'), 'my-branch');
});

Deno.test('Normalizes leading and trailing slashes on prefix', () => {
	assertEquals(applyBranchPrefix('my-branch', 'feature'), 'feature/my-branch');
	assertEquals(applyBranchPrefix('my-branch', 'feature/'), 'feature/my-branch');
	assertEquals(applyBranchPrefix('my-branch', '/feature/'), 'feature/my-branch');
	assertEquals(applyBranchPrefix('my-branch', '///feature///'), 'feature/my-branch');
	assertEquals(applyBranchPrefix('my-branch', '  /feature/  '), 'feature/my-branch');
});

Deno.test('Supports nested prefixes', () => {
	assertEquals(applyBranchPrefix('my-branch', 'feature/team'), 'feature/team/my-branch');
	assertEquals(applyBranchPrefix('my-branch', 'feature/team/'), 'feature/team/my-branch');
	assertEquals(applyBranchPrefix('my-branch', '/feature/team/'), 'feature/team/my-branch');
});

Deno.test('Does not double-prefix when branch already starts with prefix', () => {
	assertEquals(applyBranchPrefix('feature/my-branch', 'feature'), 'feature/my-branch');
	assertEquals(applyBranchPrefix('feature/my-branch', 'feature/'), 'feature/my-branch');
	assertEquals(applyBranchPrefix('feature/my-branch', '/feature/'), 'feature/my-branch');
	assertEquals(
		applyBranchPrefix('feature/team/my-branch', 'feature/team'),
		'feature/team/my-branch',
	);
	assertEquals(applyBranchPrefix('feature-my-branch', 'feature'), 'feature/feature-my-branch');
});

Deno.test('Preserves prefix characters without slugifying', () => {
	assertEquals(
		applyBranchPrefix('my-branch', 'Team_A/PROJ-123'),
		'Team_A/PROJ-123/my-branch',
	);
	assertEquals(applyBranchPrefix('my-branch', 'bad prefix'), 'bad prefix/my-branch');
	assertEquals(applyBranchPrefix('', 'feature'), 'feature/');
});

Deno.test('Truncates prefixed branch name to max length without trailing slash or dash', () => {
	const longBranch = 'a'.repeat(Config.maxBranchNameLength);
	const truncated = applyBranchPrefix(longBranch, 'feature/');
	assertEquals(truncated.length, Config.maxBranchNameLength);
	assertEquals(
		truncated,
		`feature/${'a'.repeat(Config.maxBranchNameLength - 'feature/'.length)}`,
	);

	const dashAtBoundary = `${'a'.repeat(Config.maxBranchNameLength - 'feature/'.length - 1)}-rest`;
	const trimmedDash = applyBranchPrefix(dashAtBoundary, 'feature/');
	assertEquals(
		trimmedDash,
		`feature/${'a'.repeat(Config.maxBranchNameLength - 'feature/'.length - 1)}`,
	);
	assertEquals(trimmedDash.length <= Config.maxBranchNameLength, true);
	assertEquals(trimmedDash.endsWith('-'), false);

	const multiDashAtBoundary = `${
		'a'.repeat(Config.maxBranchNameLength - 'feature/'.length - 3)
	}---rest`;
	const trimmedMultiDash = applyBranchPrefix(multiDashAtBoundary, 'feature/');
	assertEquals(
		trimmedMultiDash,
		`feature/${'a'.repeat(Config.maxBranchNameLength - 'feature/'.length - 3)}`,
	);

	const slashAtBoundaryPrefix = 'a'.repeat(Config.maxBranchNameLength - 1);
	const trimmedSlash = applyBranchPrefix('fix', slashAtBoundaryPrefix);
	assertEquals(trimmedSlash, slashAtBoundaryPrefix);
	assertEquals(trimmedSlash.length <= Config.maxBranchNameLength, true);
	assertEquals(trimmedSlash.endsWith('/'), false);
});
