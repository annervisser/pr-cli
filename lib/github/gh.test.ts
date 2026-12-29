import { assertEquals } from '@std/assert';
import { getCreatePullRequestArgs } from './gh.ts';

Deno.test('web pull requests preserve the GitHub pull request template', () => {
	assertEquals(
		getCreatePullRequestArgs({
			baseBranch: 'main',
			title: 'Add web mode',
			body: 'Generated body should not be sent in web mode',
			web: true,
		}),
		['--assignee', '@me', '--base', 'main', '--web', '--title', 'Add web mode'],
	);
});

Deno.test('regular pull requests still pass their body to GitHub CLI', () => {
	assertEquals(
		getCreatePullRequestArgs({
			baseBranch: 'main',
			title: 'Add regular mode',
			body: 'Generated body',
			draftPR: true,
		}),
		[
			'--assignee',
			'@me',
			'--base',
			'main',
			'--draft',
			'--title',
			'Add regular mode',
			'--body',
			'Generated body',
		],
	);
});
