export const Config = {
	maxBranchNameLength: 244, // The max GitHub allows, ext4 starts complaining above 250
} as const;

export const BRANCH_PREFIX_ENV_VAR = 'PR_CLI_BRANCH_PREFIX';

export function resolveBranchPrefix(
	cliPrefix?: string | false,
	envPrefix?: string,
): string {
	if (cliPrefix === false) {
		return '';
	}

	const rawPrefix = cliPrefix !== undefined ? cliPrefix : envPrefix ?? '';
	return rawPrefix.trim();
}

export function getBranchPrefix(cliPrefix?: string | false): string {
	return resolveBranchPrefix(cliPrefix, Deno.env.get(BRANCH_PREFIX_ENV_VAR));
}
