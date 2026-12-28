import { slugify, unslugify } from '../slug/slug.ts';
import { Git } from '../git/git.ts';
import { Config } from './config.ts';

/**
 * Matches a Conventional Commits header: `<type>[optional (scope)][optional !]: <description>`
 * @see https://www.conventionalcommits.org/en/v1.0.0/
 */
const conventionalCommitRegex =
	/^(?<type>[a-zA-Z]+)(?:\((?<scope>[^()\r\n]*\S[^()\r\n]*)\))?!?:[ \t]+(?<description>[\s\S]+)$/;

export function convertBranchNameToTitle(branchName: string): string {
	let title = unslugify(branchName);
	title = title.charAt(0).toUpperCase() + title.slice(1);

	return title;
}

export function convertToValidBranchName(message: string): string {
	const match = message.trim().match(conventionalCommitRegex);
	const type = match?.groups?.type;

	let branchName: string;
	if (type) {
		const normalizedType = type.toLowerCase();
		const remainder = [match.groups?.scope, match.groups?.description]
			.filter((part): part is string => Boolean(part))
			.map(slugifySegment)
			.filter(Boolean)
			.join('-');

		branchName = remainder ? `${normalizedType}/${remainder}` : normalizedType;
	} else {
		branchName = slugifySegment(message);
	}

	return branchName.slice(0, Config.maxBranchNameLength).replace(/[/-]+$/, '');
}

function slugifySegment(value: string): string {
	return slugify(value).replace(/^-+|-+$/g, '');
}

export async function assertValidBranchName(branchName: string) {
	if (!await Git.isValidBranchName(branchName)) {
		throw new InvalidBranchNameError(`Branch name "${branchName}" is invalid`);
	}
	if (branchName.length > Config.maxBranchNameLength) {
		throw new InvalidBranchNameError(
			`Branch name "${branchName}" exceeds maximum length of ${Config.maxBranchNameLength}`,
		);
	}
}

export async function getDefaultBranch(...remotesToTry: string[]): Promise<string> {
	for (const remote of remotesToTry) {
		const head = await Git.getHeadOfRemote(remote);
		if (head) {
			return head;
		}
	}

	throw new Error('Unable to determine default branch, please specify it yourself');
}

class InvalidBranchNameError extends Error {}
