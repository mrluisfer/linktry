import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

export default (phase: string): NextConfig => ({
	poweredByHeader: false,
	// AGENTS.md is written by hand: `next dev` would add its own blocks on every start.
	agentRules: false,
	experimental: { agentUpgrade: false },
	images: {
		// The covers of the songs. They go through this site, so nobody's browser talks to Spotify.
		remotePatterns: [{ protocol: 'https', hostname: 'i.scdn.co', pathname: '/image/**' }]
	},
	// The workshop is for whoever works on the building. Its pages end in .dev.tsx, so no build has them.
	pageExtensions: phase === PHASE_DEVELOPMENT_SERVER ? ['tsx', 'ts', 'dev.tsx'] : ['tsx', 'ts']
});
