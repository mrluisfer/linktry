import type { NextConfig } from 'next';

const config: NextConfig = {
	poweredByHeader: false,
	// AGENTS.md is written by hand: `next dev` would add its own blocks on every start.
	agentRules: false,
	experimental: { agentUpgrade: false }
};

export default config;
