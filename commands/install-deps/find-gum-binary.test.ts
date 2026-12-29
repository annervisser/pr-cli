import { assertEquals, assertRejects } from '@std/assert';
import * as path from '@std/path';
import { findGumBinary } from './find-gum-binary.ts';

const archiveName = 'gum_0.15.0_Linux_x86_64.tar.gz';
const directory = 'extracted';
const flat = path.join(directory, 'gum');
const nested = path.join(directory, 'gum_0.15.0_Linux_x86_64', 'gum');

Deno.test('findGumBinary supports legacy flat archives', async () => {
	assertEquals(
		await findGumBinary(directory, archiveName, (p) => Promise.resolve(p === flat)),
		flat,
	);
});

Deno.test('findGumBinary recognizes the release directory in a nested archive', async () => {
	assertEquals(
		await findGumBinary(directory, archiveName, (p) => Promise.resolve(p === nested)),
		nested,
	);
});

Deno.test('findGumBinary names the archive when there is no executable', async () => {
	await assertRejects(
		() => findGumBinary(directory, archiveName, () => Promise.resolve(false)),
		Error,
		archiveName,
	);
});

Deno.test('findGumBinary propagates filesystem errors', async () => {
	await assertRejects(
		() =>
			findGumBinary(
				directory,
				archiveName,
				() =>
					Promise.reject(
						new Deno.errors.PermissionDenied('cannot inspect release directory'),
					),
			),
		Deno.errors.PermissionDenied,
		'cannot inspect release directory',
	);
});
