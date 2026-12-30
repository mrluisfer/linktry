/** Stops the build with a clear message when content/site.ts has a mistake. */
import { checkContent } from '../content/check.ts';
import { site } from '../content/site.ts';

const problems = checkContent(site, 'public');
if (problems.length > 0) {
	console.error(`content/site.ts has ${problems.length} problem(s):`);
	for (const problem of problems) console.error(`  ${problem}`);
	process.exit(1);
}
console.log('content/site.ts is valid');
