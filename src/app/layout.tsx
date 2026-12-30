import type { Metadata, Viewport } from 'next';
import { fontVariables } from '@/fonts';
import { content } from '@/lib/content.ts';
import { pageTitle } from '@/lib/json-ld.ts';
import { getLink } from '@/lib/lookup.ts';
import './globals.css';

const [firstName, ...lastName] = content.name.split(' ');

export const metadata: Metadata = {
	metadataBase: new URL(content.url),
	title: pageTitle(content),
	description: content.description,
	authors: [{ name: content.name, url: content.websiteUrl }],
	creator: content.name,
	alternates: { canonical: '/' },
	openGraph: {
		type: 'profile',
		url: '/',
		siteName: content.name,
		title: pageTitle(content),
		description: content.description,
		locale: 'en_US',
		firstName,
		lastName: lastName.join(' '),
		username: getLink(content, 'github').handle
	},
	twitter: {
		card: 'summary_large_image',
		title: pageTitle(content),
		description: content.description,
		creator: getLink(content, 'x').handle
	}
};

export const viewport: Viewport = {
	width: 'device-width',
	initialScale: 1,
	viewportFit: 'cover',
	themeColor: '#ff5c39'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" data-sky="day" className={fontVariables}>
			<body>{children}</body>
		</html>
	);
}
