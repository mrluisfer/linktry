import type { MetadataRoute } from 'next';
import { content } from '@/lib/content.ts';

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: content.name,
		short_name: content.name,
		description: content.description,
		start_url: '/',
		display: 'browser',
		background_color: '#120c2e',
		theme_color: '#ff5c39',
		icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }]
	};
}
