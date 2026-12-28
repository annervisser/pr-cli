import { assertEquals } from '@std/assert';
import { convertToValidBranchName } from './branch.ts';
import { Config } from './config.ts';

function testConvertToValidBranchName(name: string, input: string, expected: string) {
	Deno.test(name, () => assertEquals(convertToValidBranchName(input), expected));
}

testConvertToValidBranchName(
	'Conventional commit with scope',
	'feature(pick): support conventional commits',
	'feature/pick-support-conventional-commits',
);
testConvertToValidBranchName(
	'Conventional commit without scope',
	'feat: add foo',
	'feat/add-foo',
);
testConvertToValidBranchName(
	'Conventional commit with scope and breaking change marker',
	'fix(scope)!: breaking fix',
	'fix/scope-breaking-fix',
);
testConvertToValidBranchName(
	'Conventional commit without scope and with breaking change marker',
	'chore!: drop node 16',
	'chore/drop-node-16',
);
testConvertToValidBranchName(
	'Conventional commit with custom type',
	'hotfix(auth): revoke expired tokens',
	'hotfix/auth-revoke-expired-tokens',
);
testConvertToValidBranchName(
	'Conventional commit normalizes uppercase characters',
	'FEAT(PICK): Support Conventional Commits',
	'feat/pick-support-conventional-commits',
);
testConvertToValidBranchName(
	'Conventional commit preserves dashes in scope and description',
	'refactor(pr-cli): simplify branch-name conversion',
	'refactor/pr-cli-simplify-branch-name-conversion',
);
testConvertToValidBranchName(
	'Conventional commit handles multiple scopes separated by commas',
	'feat(cli, api): support multiple scopes',
	'feat/cli-api-support-multiple-scopes',
);
testConvertToValidBranchName(
	'Conventional commit trims surrounding and extra whitespace',
	'  feat(pick):   support conventional commits  ',
	'feat/pick-support-conventional-commits',
);
testConvertToValidBranchName(
	'Conventional commit keeps only one slash when description contains colons or slashes',
	'feat(scope/sub): add foo/bar: baz',
	'feat/scopesub-add-foobar-baz',
);
testConvertToValidBranchName(
	'Conventional commit does not produce duplicate slashes from leading slashes in description',
	'feat: / leading-slash',
	'feat/leading-slash',
);
testConvertToValidBranchName(
	'Conventional commit trims leading and trailing hyphens from special characters',
	'feat: ✨ add dark mode ✨',
	'feat/add-dark-mode',
);
testConvertToValidBranchName(
	'Conventional commit ignores punctuation-only scope without leading hyphen',
	'feat(!!!): add foo',
	'feat/add-foo',
);
testConvertToValidBranchName(
	'Conventional commit avoids trailing slash when description has only special characters',
	'feat: !!!',
	'feat',
);
testConvertToValidBranchName(
	'Conventional commit avoids trailing hyphen when description has only special characters',
	'feat(pick): !!!',
	'feat/pick',
);
testConvertToValidBranchName(
	'Conventional commit handles parentheses in description',
	'feat(pick): support (optional) parens',
	'feat/pick-support-optional-parens',
);
testConvertToValidBranchName(
	'Conventional commit handles multiline messages',
	'feat: first line\nsecond line',
	'feat/first-line-second-line',
);

testConvertToValidBranchName(
	'Normal title without colon',
	'Just a normal title',
	'just-a-normal-title',
);
testConvertToValidBranchName(
	'Non-conventional title with multi-word prefix before colon',
	'Update README: add badges',
	'update-readme-add-badges',
);
testConvertToValidBranchName(
	'Non-conventional title without space after colon',
	'foo:bar',
	'foobar',
);
testConvertToValidBranchName(
	'URL is not treated as conventional commit',
	'https://example.com',
	'httpsexamplecom',
);
testConvertToValidBranchName(
	'Numeric prefix before colon is not treated as conventional commit',
	'123: numeric prefix',
	'123-numeric-prefix',
);
testConvertToValidBranchName(
	'Ticket prefix before colon is not treated as conventional commit',
	'JIRA-123: fix login bug',
	'jira-123-fix-login-bug',
);
testConvertToValidBranchName(
	'Revert commit quoting a conventional commit is not prefixed with slash',
	'Revert "feat: add foo"',
	'revert-feat-add-foo',
);
testConvertToValidBranchName(
	'Empty scope is not treated as conventional commit',
	'fix(): empty scope',
	'fix-empty-scope',
);
testConvertToValidBranchName(
	'Whitespace-only scope is not treated as conventional commit',
	'fix(   ): whitespace scope',
	'fix-whitespace-scope',
);
testConvertToValidBranchName(
	'Space before colon is not treated as conventional commit',
	'feat : space before colon',
	'feat-space-before-colon',
);
testConvertToValidBranchName(
	'Space before scope is not treated as conventional commit',
	'feat (pick): space before scope',
	'feat-pick-space-before-scope',
);
testConvertToValidBranchName(
	'Double exclamation mark is not treated as conventional commit',
	'feat!!: invalid breaking marker',
	'feat-invalid-breaking-marker',
);
testConvertToValidBranchName(
	'Trailing colon with no description avoids trailing slash',
	'feat: ',
	'feat',
);
testConvertToValidBranchName(
	'Non-conventional title trims leading and trailing hyphens from special characters',
	'✨ add dark mode ✨',
	'add-dark-mode',
);

testConvertToValidBranchName(
	'Truncates conventional commit branch name to max length',
	`feat: ${'a'.repeat(300)}`,
	`feat/${'a'.repeat(Config.maxBranchNameLength - 5)}`,
);
testConvertToValidBranchName(
	'Truncation at slash boundary does not leave a trailing slash',
	`${'a'.repeat(Config.maxBranchNameLength - 1)}: bar`,
	'a'.repeat(Config.maxBranchNameLength - 1),
);
testConvertToValidBranchName(
	'Truncation at hyphen boundary does not leave a trailing hyphen',
	`chore: ${'a-'.repeat(150)}`,
	`chore/${'a-'.repeat(118)}a`,
);
testConvertToValidBranchName(
	'Truncates non-conventional branch name to max length',
	'a'.repeat(300),
	'a'.repeat(Config.maxBranchNameLength),
);
