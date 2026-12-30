import { siteSchema, type Site } from '@content/schema.ts';
import { site } from '@content/site.ts';

/** The validated content. Server only: client components receive what they need as props. */
export const content: Site = siteSchema.parse(site);
