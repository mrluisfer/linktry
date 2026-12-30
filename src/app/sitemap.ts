import type { MetadataRoute } from 'next';
import { content } from '@/lib/content.ts';

export default function sitemap(): MetadataRoute.Sitemap {
	return [{ url: `${content.url}/`, changeFrequency: 'monthly', priority: 1 }];
}
