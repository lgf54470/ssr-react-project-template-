import { Activity, BookOpen, Coins, KeyRound, LayoutDashboard, Route, ScrollText, Settings, Timer } from 'lucide-react';

/** 页面级 Lucide 图标映射(供 PagePlaceholder 按名取用) */
export const icons = {
	activity: Activity,
	coins: Coins,
	route: Route,
	timer: Timer,
	'layout-dashboard': LayoutDashboard,
	'key-round': KeyRound,
	'scroll-text': ScrollText,
	settings: Settings,
	'book-open': BookOpen,
} as const;
