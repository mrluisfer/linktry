import type { MetadataRoute } from 'next';
import { content } from '@/lib/content.ts';

export default function robots(): MetadataRoute.Robots {
	return { rules: { userAgent: '*', allow: '/' }, sitemap: `${content.url}/sitemap.xml` };
}
