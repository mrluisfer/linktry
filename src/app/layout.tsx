import type { Metadata, Viewport } from 'next';
import { ScrollBar } from '@/building/ScrollBar.tsx';
import { fontVariables } from '@/fonts';
import { BOOT_SCRIPT } from '@/lib/boot-script.ts';
import { content } from '@/lib/content.ts';
import { pageTitle } from '@/lib/json-ld.ts';
import './globals.css';

const [firstName, ...lastName] = content.name.split(' ');

export const metadata: Metadata = {
	metadataBase: new URL(content.url),
	title: pageTitle(content),
	description: content.description,
	authors: [{ name: content.name, url: content.websiteUrl }],
	creator: content.name,
	alternates: { canonical: '/' },
	// Two files, not one that adapts inside: only a change of link makes Chrome paint the tab again.
	icons: {
		icon: [
			{ url: '/icon-night.svg', type: 'image/svg+xml', media: '(prefers-color-scheme: dark)' },
			{ url: '/icon.svg', type: 'image/svg+xml', media: '(prefers-color-scheme: light)' }
		]
	},
	openGraph: {
		type: 'profile',
		url: '/',
		siteName: content.name,
		title: pageTitle(content),
		description: content.description,
		locale: 'en_US',
		firstName,
		lastName: lastName.join(' '),
		username: content.githubUser
	},
	twitter: {
		card: 'summary_large_image',
		title: pageTitle(content),
		description: content.description,
		creator: content.links.find((link) => link.id === 'x')?.handle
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
		<html
			lang="en"
			data-theme="auto"
			data-sky="day"
			data-motion="running"
			data-sound="on"
			data-volume="100"
			className={fontVariables}
			suppressHydrationWarning // the boot script corrects these attributes before React arrives
		>
			<head>
				<script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
			</head>
			<body>
				<ScrollBar />
				{children}
			</body>
		</html>
	);
}
