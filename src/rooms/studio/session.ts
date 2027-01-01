/** What Luis types all day, and what the terminal answers. A group always runs in this order. */
export type Command = { type: string; says?: string; done?: true };

export const SESSION: Command[][] = [
	[
		{ type: 'git commit -m "feat: say hi"', says: '[main 4f2b1c0] feat: say hi' },
		{ type: 'git push origin main', says: 'shipped', done: true }
	],
	[{ type: 'nvim ~/ideas/next.md', says: '"next.md" 12L written' }],
	[{ type: 'npm test', says: 'all green', done: true }],
	[{ type: 'ls ~/building', says: 'arcade  connect  live  shop' }],
	[{ type: 'cat ~/mood.txt', says: 'needs coffee' }],
	[{ type: ':wq', says: 'zsh: command not found: :wq' }],
	[{ type: 'echo $CAT', says: 'asleep on the folder' }],
	[{ type: 'uptime', says: 'up 3 coffees' }],
	[{ type: 'rm -rf node_modules', says: '1.2 GB lighter', done: true }],
	[
		{ type: 'git checkout -b crazy-idea', says: "Switched to 'crazy-idea'" },
		{ type: 'npm run dev', says: 'ready on localhost:3000', done: true }
	],
	[{ type: 'git stash pop', says: 'oh, so here it was' }],
	[{ type: 'sudo make me a sandwich', says: 'okay.' }],
	[{ type: 'git blame bug.ts', says: 'it was me, in March' }],
	[{ type: 'ping coffee', says: '64 bytes: still hot' }],
	[{ type: 'ssh b1', says: 'denied: no wristband' }],
	[{ type: 'exit', says: 'nice try. this is home.' }]
];
