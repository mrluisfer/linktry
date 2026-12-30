import { checkContent } from '@content/check.ts';
import type { Project } from '@content/schema.ts';
import { site } from '@content/site.ts';

test('the published content is valid', () => {
	expect(checkContent(site, 'public')).toEqual([]);
});

test('names the field when something is missing', () => {
	const broken = structuredClone(site);
	delete (broken.projects[0] as Partial<Project>).url;
	expect(checkContent(broken, 'public')[0]).toMatch(/projects\.0\.url/);
});

test('names the image that does not exist', () => {
	const broken = structuredClone(site);
	broken.projects[0]!.image = '/images/projects/nope.webp';
	expect(checkContent(broken, 'public')).toEqual([
		'projects.0.image: public/images/projects/nope.webp not found'
	]);
});

test('accepts nine cans and rejects the tenth', () => {
	const cans = (count: number) => [
		...site.projects,
		...Array.from({ length: count - site.projects.length }, (_, i) => ({
			...site.projects[0]!,
			id: `extra-${i}`
		}))
	];
	expect(checkContent({ ...site, projects: cans(9) }, 'public')).toEqual([]);
	expect(checkContent({ ...site, projects: cans(10) }, 'public')[0]).toMatch(/^projects: /);
});

test('rejects a room that appears twice', () => {
	const floors = structuredClone(site.floors);
	floors[1]!.rooms.push('desk');
	expect(checkContent({ ...site, floors }, 'public')).toEqual([
		'floors.1.rooms: "desk" is repeated'
	]);
});

test('rejects content without a link or project that a room needs', () => {
	const links = site.links.filter((link) => link.id !== 'twitch');
	expect(checkContent({ ...site, links }, 'public')).toEqual([
		'links: "twitch" is required by the room "twitch"'
	]);
	const projects = site.projects.filter((project) => project.id !== 'nvim');
	expect(checkContent({ ...site, projects }, 'public')).toEqual([
		'projects: "nvim" is required by the room "desk"'
	]);
});

test('a link or project can go away together with its room', () => {
	for (const id of site.links.map((link) => link.id)) {
		const links = site.links.filter((link) => link.id !== id);
		const room = { instagram: 'photos', linkedin: 'card' }[id] ?? id;
		const floors = site.floors.map((floor) => ({
			...floor,
			rooms: floor.rooms.filter((candidate) => candidate !== room)
		}));
		expect(checkContent({ ...site, links, floors }, 'public')).toEqual([]);
	}
	const projects = site.projects.filter((project) => project.id !== 'nvim');
	const floors = structuredClone(site.floors);
	floors[0]!.rooms = floors[0]!.rooms.filter((room) => room !== 'desk');
	expect(checkContent({ ...site, projects, floors }, 'public')).toEqual([]);
});

test('rejects a repeated id', () => {
	const links = [...site.links, site.links[0]!];
	expect(checkContent({ ...site, links }, 'public')).toEqual(['links: "instagram" is repeated']);
});
