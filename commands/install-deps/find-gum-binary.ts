import * as path from '@std/path';

async function isRegularFile(filename: string): Promise<boolean> {
	try {
		return (await Deno.lstat(filename)).isFile;
	} catch (error) {
		if (error instanceof Deno.errors.NotFound) return false;
		throw error;
	}
}

export async function findGumBinary(
	directory: string,
	archiveName: string,
	isFile = isRegularFile,
): Promise<string> {
	const releaseDir = archiveName.replace(/\.tar\.gz$/, '');
	const candidates = [
		path.join(directory, 'gum'),
		path.join(directory, releaseDir, 'gum'),
	];
	for (const candidate of candidates) {
		if (await isFile(candidate)) return candidate;
	}
	throw new Error(`Could not find the gum executable in ${archiveName}`);
}
