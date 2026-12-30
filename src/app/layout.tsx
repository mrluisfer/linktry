import type { Metadata } from 'next';
import { fontVariables } from '@/fonts';
import './globals.css';

export const metadata: Metadata = { title: 'Luis Alvarez' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" data-sky="day" className={fontVariables}>
			<body>{children}</body>
		</html>
	);
}
