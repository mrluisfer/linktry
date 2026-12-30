import type { Site } from '@content/schema.ts';
import { getLink } from './lookup.ts';

export const pageTitle = (site: Site) => `${site.name} — ${site.role}`;

/** Tells search engines who Luis is, where else he lives online and what he has built. */
export function buildJsonLd(site: Site): object {
	const id = (name: string) => `${site.url}#${name}`;
	const image = new URL(site.portrait.src, site.url).href;

	return {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'WebSite',
				'@id': id('website'),
				url: `${site.url}/`,
				name: site.name,
				inLanguage: 'en',
				publisher: { '@id': id('person') }
			},
			{
				'@type': 'ProfilePage',
				'@id': id('profilepage'),
				url: `${site.url}/`,
				name: pageTitle(site),
				description: site.description,
				inLanguage: 'en',
				isPartOf: { '@id': id('website') },
				about: { '@id': id('person') },
				mainEntity: { '@id': id('person') },
				primaryImageOfPage: { '@type': 'ImageObject', url: image }
			},
			{
				'@type': 'Person',
				'@id': id('person'),
				name: site.name,
				alternateName: getLink(site, 'x').handle.replace('@', ''),
				url: site.websiteUrl,
				image: { '@type': 'ImageObject', url: image, caption: site.portrait.alt },
				jobTitle: site.role,
				description: site.description,
				knowsAbout: site.knowsAbout,
				sameAs: [...site.links.map((link) => link.url), site.websiteUrl],
				address: { '@type': 'PostalAddress', addressCountry: site.country },
				email: `mailto:${site.email}`
			},
			...site.projects.map((project) => ({
				'@type': 'CreativeWork',
				name: project.name,
				url: project.url,
				description: project.summary,
				author: { '@id': id('person') }
			}))
		]
	};
}
