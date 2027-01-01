import type { Site } from './schema.ts';

/**
 * Everything the site says. Edit this file to change it: a project here is one more can in the
 * vending machine, a link one more wagon, a photo one more in the pile. `npm run build` checks it.
 */
export const site: Site = {
	url: 'https://linktree-mrluisfer.vercel.app',
	name: 'Luis Alvarez',
	role: 'Full Stack Developer',
	kana: 'ルイス・アルバレス',
	welcome: { jp: 'いらっしゃいませ', en: 'Welcome' },
	description:
		'The building of Luis Alvarez, full stack developer in Mexico: projects, code, music and every link, one floor at a time.',
	country: 'MX',
	location: 'Mexico',
	email: 'mrluisfeer@gmail.com',
	websiteUrl: 'https://mrluisfer.vercel.app/',
	repositoryUrl: 'https://github.com/mrluisfer/linktry',
	githubUser: 'mrluisfer',
	quote: 'A ship in harbor is safe, but that is not what ships are built for.',
	portrait: { src: '/profile.webp', alt: 'Portrait of Luis Alvarez' },
	knowsAbout: [
		'Frontend Engineering',
		'React',
		'Next.js',
		'TypeScript',
		'JavaScript',
		'Node.js',
		'Web Performance',
		'UI Engineering',
		'Web Development'
	],

	links: [
		{
			id: 'instagram',
			label: 'Instagram',
			handle: '@mrluisfer_',
			url: 'https://www.instagram.com/mrluisfer_',
			count: '65',
			color: '#ff9ad0'
		},
		{
			id: 'x',
			label: 'X',
			handle: '@_mrluisfer',
			url: 'https://twitter.com/_mrluisfer',
			color: '#fff1d9'
		},
		{
			id: 'github',
			label: 'GitHub',
			handle: 'mrluisfer',
			url: 'https://github.com/mrluisfer',
			color: '#c6f135'
		},
		{
			id: 'linkedin',
			label: 'LinkedIn',
			handle: 'mrluisfer',
			url: 'https://linkedin.com/in/mrluisfer/',
			count: '469',
			color: '#7fc7ff'
		},
		{
			id: 'spotify',
			label: 'Spotify',
			handle: '1,580 songs',
			url: 'https://open.spotify.com/playlist/49spccWMHTuffh4NQiR4RN',
			color: '#1ed760'
		},
		{
			id: 'twitch',
			label: 'Twitch',
			handle: 'mrluisfer_',
			url: 'https://www.twitch.tv/mrluisfer_',
			color: '#b79bff'
		},
		{
			id: 'figma',
			label: 'Figma',
			handle: 'mrluisfeer',
			url: 'https://www.figma.com/@mrluisfeer',
			color: '#ff7a5c'
		},
		{
			id: 'leetcode',
			label: 'LeetCode',
			handle: 'mrluisfeer',
			url: 'https://leetcode.com/u/mrluisfeer/',
			color: '#ffc13d'
		}
	],

	projects: [
		{
			id: 'monfly',
			name: 'Monfly',
			short: 'Monfly',
			url: 'https://monfly.vercel.app',
			repository: 'https://github.com/mrluisfer/monfly',
			summary: 'Track transactions, set budgets, see where the money goes.',
			image: '/images/projects/monfly.webp',
			color: '#ff5c39',
			can: 'drip'
		},
		{
			id: 'cusana',
			name: 'Cusana',
			short: 'Cusana',
			url: 'https://cusana.vercel.app',
			repository: 'https://github.com/mrluisfer/cusana',
			summary: 'Every subscription in one calendar, in any currency.',
			image: '/images/projects/cusana.webp',
			color: '#7a5cff',
			can: 'pixel'
		},
		{
			id: 'seo-generator',
			name: 'SEO Generator',
			short: 'SEO Gen',
			url: 'https://seo-generator.vercel.app/',
			repository: 'https://github.com/mrluisfer/seo-generator',
			summary: 'Preview how your page looks on Google, X and Facebook.',
			image: '/images/projects/seo-generator.webp',
			color: '#ff9ad0',
			can: 'peach'
		},
		{
			id: 'la-reta',
			name: 'La Reta',
			short: 'La Reta',
			url: 'https://la-reta-credix.vercel.app/',
			repository: 'https://github.com/La-Reta/la-reta',
			summary: 'Player cards, live scoreboard and balanced teams for pickup football.',
			image: '/images/projects/la-reta.webp',
			color: '#1fb56e',
			can: 'striker'
		},
		{
			id: 'fm-challenges',
			name: 'JS Challenges Hub',
			short: 'JS Hub',
			url: 'https://jschallenges-hub.vercel.app/',
			repository: 'https://github.com/mrluisfer/frontend-mentor-challenges',
			summary: 'Many small builds to keep JavaScript sharp, one address.',
			image: '/images/projects/fm-challenges.webp',
			color: '#ffc13d',
			can: 'soda'
		},
		{
			id: 'nvim',
			name: 'nvim',
			short: 'nvim',
			url: 'https://github.com/mrluisfer/nvim',
			repository: 'https://github.com/mrluisfer/nvim',
			summary: 'My Neovim setup for frontend and backend, on LazyVim.',
			image: '/images/projects/nvim.webp',
			color: '#57a143',
			can: 'terminal'
		}
	],

	photos: [
		{
			src: '/images/instagram/instagram2.webp',
			title: 'Bizarrap en Mexico',
			alt: 'Blue lights sweeping over a stage and the crowd in front of it'
		},
		{
			src: '/images/instagram/instagram4.webp',
			title: 'Peso Pluma Zapopan Jalisco',
			alt: 'A giant Mexican flag on screen behind a band at an arena'
		},
		{
			src: '/images/instagram/instagram1.webp',
			title: 'Arctic Monkeys Mexico',
			alt: 'A band playing under a glowing ring of light'
		},
		{
			src: '/images/instagram/instagram3.webp',
			title: 'Dua Lipa MX 2025',
			alt: 'A singer leaning back beside a microphone stand in violet smoke'
		}
	],

	music: {
		title: 'Tonight',
		line: 'Deja que la música hable cuando las palabras no bastan.',
		url: 'https://open.spotify.com/playlist/49spccWMHTuffh4NQiR4RN',
		count: '1,580 songs',
		cover: '/images/spotify/playlist1.webp'
	},

	video: {
		id: 'rR4n-0KYeKQ',
		title: 'how we write/review code in big tech companies',
		author: 'Joma Tech'
	},

	floors: [
		{
			id: 'f4',
			sign: '4F',
			name: 'Studio',
			jp: '仕事場',
			rooms: ['desk', 'github', 'portfolio', 'figma', 'leetcode']
		},
		{
			id: 'f3',
			sign: '3F',
			name: 'Arcade',
			jp: 'ゲーセン',
			rooms: ['la-reta', 'twitch', 'video']
		},
		{
			id: 'f2',
			sign: '2F',
			name: 'Connect with me',
			jp: 'つながろう',
			rooms: ['tea', 'ship', 'card']
		},
		{
			id: 'f1',
			sign: '1F',
			name: 'Shop: my projects',
			jp: '売店',
			rooms: ['vending']
		},
		{
			id: 'b1',
			sign: 'B1',
			name: 'Live house',
			jp: 'ライブハウス',
			rooms: ['stage', 'photos']
		},
		{
			id: 'b2',
			sign: 'B2',
			name: 'Station: all my links',
			jp: '駅',
			rooms: ['train']
		}
	]
};
