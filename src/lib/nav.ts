import {
	LayoutDashboard,
	Route,
	KeyRound,
	ScrollText,
	Settings,
	BookOpen,
	type LucideIcon,
} from 'lucide-react';

export interface NavChild {
	title: string;
	key: string;
	href: string;
}

export interface NavItem {
	title: string;
	key: string;
	href?: string;
	icon: LucideIcon;
	children?: NavChild[];
}

export const NAV_ITEMS: NavItem[] = [
	{ title: 'Dashboard', key: 'nav.dashboard', href: '/', icon: LayoutDashboard },
	{ title: 'Channels', key: 'nav.channels', href: '/channels', icon: Route },
	{ title: 'Tokens', key: 'nav.tokens', href: '/tokens', icon: KeyRound },
	{ title: 'Logs', key: 'nav.logs', href: '/logs', icon: ScrollText },
	{ title: 'System', key: 'nav.system', href: '/system', icon: Settings },
	{
		title: 'Documentation',
		key: 'nav.documentation',
		icon: BookOpen,
		children: [
			{ title: 'Introduction', key: 'nav.introduction', href: '/docs/introduction' },
			{ title: 'Get Started', key: 'nav.getStarted', href: '/docs/get-started' },
			{ title: 'Tutorials', key: 'nav.tutorials', href: '/docs/tutorials' },
			{ title: 'Changelog', key: 'nav.changelog', href: '/docs/changelog' },
		],
	},
];
