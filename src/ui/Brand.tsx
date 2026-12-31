import Image, { type StaticImageData } from 'next/image';
import figma from './brands/figma.svg';
import github from './brands/github.svg';
import gmail from './brands/gmail.svg';
import instagram from './brands/instagram.svg';
import leetcode from './brands/leetcode.svg';
import linkedin from './brands/linkedin.svg';
import neovim from './brands/neovim.svg';
import spotifyWhite from './brands/spotify-white.svg';
import spotify from './brands/spotify.svg';
import twitch from './brands/twitch.svg';
import x from './brands/x.svg';
import youtube from './brands/youtube.svg';
import styles from './Brand.module.css';

/** To add one, save its drawing in `brands/` and name it here, as its link is in content/site.ts. */
const BRANDS = {
	figma,
	github,
	gmail,
	instagram,
	leetcode,
	linkedin,
	neovim,
	spotify,
	/** For a wall of its own green. */
	'spotify-white': spotifyWhite,
	twitch,
	x,
	youtube
} satisfies Record<string, StaticImageData>;

export type BrandId = keyof typeof BRANDS;

export const BRAND_IDS = Object.keys(BRANDS) as BrandId[];

export const isBrand = (id: string): id is BrandId => Object.hasOwn(BRANDS, id);

/**
 * The logo of a platform, as tall as the text beside it. For the eyes only: that text already names it.
 * With `badge` it goes on a thick key, so any logo reads on a wall of any color. An `eager` one does not
 * wait to be on screen: inside something that scrolls sideways, it would arrive late.
 */
export function Brand({ id, badge, eager }: { id: BrandId; badge?: boolean; eager?: boolean }) {
	const logo = (
		<Image
			src={BRANDS[id]}
			alt=""
			unoptimized
			loading={eager ? 'eager' : 'lazy'}
			data-brand={id}
			className={badge ? styles.face : styles.brand}
		/>
	);
	return badge ? <span className={styles.badge}>{logo}</span> : logo;
}
