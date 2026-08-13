
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_LOCALE, LOCALE_KEY, translate, type Locale } from './i18n';

export type ThemeMode = 'system' | 'light' | 'dark';
export type SidebarVariant = 'inset' | 'floating' | 'sidebar';
export type SidebarCollapsible = 'icon' | 'offcanvas';
export type RadiusName = 'default' | 'none' | 'sm' | 'md' | 'lg' | 'full';

export interface AppearanceState {
	style: string;
	baseColor: string;
	chartColor: string;
	radius: RadiusName;
	bodyFont: string;
	headingFont: string;
	menuColor: string;
	menuAppearance: string;
}

export const STYLES = ['nova', 'vega', 'maia', 'lyra', 'mira', 'luma', 'sera', 'rhea'];
export const BASE_COLORS = ['neutral', 'stone', 'zinc', 'mauve', 'olive', 'mist', 'taupe'];
export const CHART_COLORS = [
	'amber', 'blue', 'cyan', 'emerald', 'fuchsia', 'green', 'indigo', 'lime', 'orange',
	'pink', 'purple', 'red', 'rose', 'sky', 'teal', 'violet', 'yellow',
];
export const FONTS = [
	{ value: 'inter', label: 'Inter', stack: "'Inter Variable', ui-sans-serif, system-ui, sans-serif" },
	{ value: 'manrope', label: 'Manrope', stack: "'Manrope Variable', ui-sans-serif, system-ui, sans-serif" },
	{ value: 'system', label: 'System', stack: 'ui-sans-serif, system-ui, sans-serif' },
] as const;
export const RADII: { value: RadiusName; labelKey: string; px: string }[] = [
	{ value: 'default', labelKey: 'settings.radiusOptions.default', px: '0.625rem' },
	{ value: 'none', labelKey: 'settings.radiusOptions.none', px: '0rem' },
	{ value: 'sm', labelKey: 'settings.radiusOptions.sm', px: '0.25rem' },
	{ value: 'md', labelKey: 'settings.radiusOptions.md', px: '0.5rem' },
	{ value: 'lg', labelKey: 'settings.radiusOptions.lg', px: '0.75rem' },
	{ value: 'full', labelKey: 'settings.radiusOptions.full', px: '9999px' },
];

export const SIDEBAR_DEFAULT_WIDTH = 256;
export const SIDEBAR_MIN_WIDTH = 160;
export const SIDEBAR_MAX_WIDTH = 480;
export const SIDEBAR_ICON_WIDTH = 48;

const APPEARANCE_DEFAULTS: AppearanceState = {
	style: 'nova',
	baseColor: 'zinc',
	chartColor: 'zinc',
	radius: 'default',
	bodyFont: 'inter',
	headingFont: 'manrope',
	menuColor: 'default',
	menuAppearance: 'solid',
};

export function readStorage(key: string): string | null {
	try {
		return typeof window === 'undefined' ? null : window.localStorage.getItem(key);
	} catch {
		return null;
	}
}

/** 写状态时同时写 localStorage 与 cookie,保证刷新后 SSR 与客户端首次渲染一致(避免 hydration mismatch) */
function writeStorage(key: string, value: string) {
	try {
		window.localStorage.setItem(key, value);
		document.cookie = `${key}=${encodeURIComponent(value)}; path=/; max-age=31536000; SameSite=Lax`;
	} catch {
		/* ignore */
	}
}

/** 从请求 cookie 解析持久化状态(SSR 端用,与客户端 localStorage 双写保持一致) */
export function parseCookieState(cookie: string): Partial<{
	locale: Locale;
	theme: ThemeMode;
	style: string;
	baseColor: string;
	chartColor: string;
	radius: RadiusName;
	bodyFont: string;
	headingFont: string;
	menuColor: string;
	menuAppearance: string;
	sidebarVariant: SidebarVariant;
	sidebarCollapsible: SidebarCollapsible;
	sidebarWidth: number;
}> {
	const get = (key: string): string | null => {
		const m = new RegExp(`(?:^|;\\s*)${key}=([^;]*)`).exec(cookie);
		if (!m) return null;
		try {
			// 非法百分号编码(如 %zz)会让 decodeURIComponent 抛 URIError,导致整个 SSR 渲染 500
			return decodeURIComponent(m[1]);
		} catch {
			return null;
		}
	};
	const out: ReturnType<typeof parseCookieState> = {};
	const locale = get('ssr-react-locale');
	if (locale === 'zh-CN' || locale === 'zh-TW' || locale === 'en') out.locale = locale;
	const theme = get('ssr-react-theme');
	if (theme === 'system' || theme === 'light' || theme === 'dark') out.theme = theme;
	const style = get('ssr-react-style');
	if (style && STYLES.includes(style as never)) out.style = style;
	const baseColor = get('ssr-react-base');
	if (baseColor && BASE_COLORS.includes(baseColor as never)) out.baseColor = baseColor;
	const chartColor = get('ssr-react-chart');
	if (chartColor && CHART_COLORS.includes(chartColor as never)) out.chartColor = chartColor;
	const radius = get('ssr-react-radius');
	if (radius && RADII.some((r) => r.px === radius)) {
		out.radius = (RADII.find((r) => r.px === radius)?.value ?? 'default') as RadiusName;
	}
	const font = get('ssr-react-font');
	if (font) out.bodyFont = FONTS.find((x) => x.stack === font)?.value;
	const headingFont = get('ssr-react-heading-font');
	if (headingFont) out.headingFont = FONTS.find((x) => x.stack === headingFont)?.value;
	const menuColor = get('ssr-react-menu-color');
	if (menuColor === 'default' || menuColor === 'inverted') out.menuColor = menuColor;
	const menuAppearance = get('ssr-react-menu-appearance');
	if (menuAppearance === 'solid' || menuAppearance === 'translucent') out.menuAppearance = menuAppearance;
	const variant = get('ssr-react-sidebar-variant');
	if (variant === 'inset' || variant === 'floating' || variant === 'sidebar') out.sidebarVariant = variant;
	const collapsible = get('ssr-react-sidebar-collapsible');
	if (collapsible === 'icon' || collapsible === 'offcanvas') out.sidebarCollapsible = collapsible;
	const width = Number(get('ssr-react-sidebar-width'));
	if (Number.isFinite(width) && width >= SIDEBAR_MIN_WIDTH && width <= SIDEBAR_MAX_WIDTH) out.sidebarWidth = width;
	return out;
}

/** 存储值一律按白名单校验,避免被篡改的 localStorage/cookie 把非法字符串带进状态与 DOM class */
function readAppearance(): AppearanceState {
	const ap = { ...APPEARANCE_DEFAULTS };
	const read = (key: string) => readStorage(key);
	const style = read('ssr-react-style');
	if (style && STYLES.includes(style as never)) ap.style = style;
	const baseColor = read('ssr-react-base');
	if (baseColor && BASE_COLORS.includes(baseColor as never)) ap.baseColor = baseColor;
	const chartColor = read('ssr-react-chart');
	if (chartColor && CHART_COLORS.includes(chartColor as never)) ap.chartColor = chartColor;
	// 存储值为像素串(如 '0.5rem'),必须映射回 RadiusName,否则 applyAppearance 找不到对应项会回退默认圆角
	const radius = read('ssr-react-radius');
	if (radius) ap.radius = RADII.find((r) => r.px === radius)?.value ?? ap.radius;
	const f = read('ssr-react-font');
	if (f) ap.bodyFont = FONTS.find((x) => x.stack === f)?.value ?? ap.bodyFont;
	const hf = read('ssr-react-heading-font');
	if (hf) ap.headingFont = FONTS.find((x) => x.stack === hf)?.value ?? ap.headingFont;
	const menuColor = read('ssr-react-menu-color');
	if (menuColor === 'default' || menuColor === 'inverted') ap.menuColor = menuColor;
	const menuAppearance = read('ssr-react-menu-appearance');
	if (menuAppearance === 'solid' || menuAppearance === 'translucent') ap.menuAppearance = menuAppearance;
	return ap;
}

/** 应用外观类到 html(style-* base-* chart-* menu-* 前缀类 + 内联变量) */
function applyAppearance(ap: AppearanceState) {
	const root = document.documentElement;
	const applyMap: [string, string][] = [
		['style', ap.style],
		['base', ap.baseColor],
		['chart', ap.chartColor],
		['menu-color', ap.menuColor],
		['menu-appearance', ap.menuAppearance],
	];
	applyMap.forEach(([prefix, value]) => {
		root.classList.remove(...[...root.classList].filter((c) => c.startsWith(prefix + '-')));
		root.classList.add(`${prefix}-${value}`);
	});
	const radiusPx = RADII.find((r) => r.value === ap.radius)?.px ?? '0.625rem';
	root.style.setProperty('--radius', radiusPx);
	const bf = FONTS.find((f) => f.value === ap.bodyFont)?.stack ?? FONTS[0].stack;
	const hf = FONTS.find((f) => f.value === ap.headingFont)?.stack ?? FONTS[1].stack;
	root.style.setProperty('--font-sans-base', bf);
	root.style.setProperty('--font-heading-base', hf);
}

export function isDarkMode(theme: ThemeMode): boolean {
	return (
		theme === 'dark' ||
		(theme === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches)
	);
}

export function applyTheme(theme: ThemeMode) {
	const dark = isDarkMode(theme);
	const root = document.documentElement;
	root.classList.toggle('dark', dark);
	root.style.colorScheme = dark ? 'dark' : 'light';
	writeStorage('ssr-react-theme', theme);
}

interface SettingsContextValue {
	locale: Locale;
	setLocale: (l: Locale) => void;
	t: (key: string, arg?: string | number) => string;
	theme: ThemeMode;
	setTheme: (t: ThemeMode) => void;
	appearance: AppearanceState;
	setAppearance: (patch: Partial<AppearanceState>) => void;
	resetAppearance: () => void;
	sidebarVariant: SidebarVariant;
	setSidebarVariant: (v: SidebarVariant) => void;
	sidebarCollapsible: SidebarCollapsible;
	setSidebarCollapsible: (c: SidebarCollapsible) => void;
	sidebarWidth: number;
	setSidebarWidth: (w: number) => void;
	resetSidebar: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

/** SSR 端注入的初始状态(从请求 cookie 解析),保证 SSR 渲染与客户端首次渲染一致 */
export interface SettingsInitial {
	locale?: Locale;
	theme?: ThemeMode;
	style?: string;
	baseColor?: string;
	chartColor?: string;
	radius?: RadiusName;
	bodyFont?: string;
	headingFont?: string;
	menuColor?: string;
	menuAppearance?: string;
	sidebarVariant?: SidebarVariant;
	sidebarCollapsible?: SidebarCollapsible;
	sidebarWidth?: number;
}

export function SettingsProvider({ children, initial }: { children: ReactNode; initial?: SettingsInitial }) {
	const [locale, setLocaleState] = useState<Locale>(() => {
		if (typeof window === 'undefined') return initial?.locale ?? DEFAULT_LOCALE;
		// localStorage 可能被篡改或残留旧值,必须校验,否则 translate 会访问不存在的字典而崩溃
		const stored = readStorage(LOCALE_KEY);
		return (stored === 'zh-CN' || stored === 'zh-TW' || stored === 'en' ? stored : undefined) ?? initial?.locale ?? DEFAULT_LOCALE;
	});
	const [theme, setThemeState] = useState<ThemeMode>(() => {
		const stored = readStorage('ssr-react-theme');
		return (stored === 'system' || stored === 'light' || stored === 'dark' ? stored : undefined) ?? initial?.theme ?? 'system';
	});
	const [appearance, setAppearanceState] = useState<AppearanceState>(() => {
		const ap = readAppearance();
		if (initial) {
			if (initial.style) ap.style = initial.style;
			if (initial.baseColor) ap.baseColor = initial.baseColor;
			if (initial.chartColor) ap.chartColor = initial.chartColor;
			if (initial.radius) ap.radius = initial.radius;
			if (initial.bodyFont) ap.bodyFont = initial.bodyFont;
			if (initial.headingFont) ap.headingFont = initial.headingFont;
			if (initial.menuColor) ap.menuColor = initial.menuColor;
			if (initial.menuAppearance) ap.menuAppearance = initial.menuAppearance;
		}
		return ap;
	});
	const [sidebarVariant, setSidebarVariantState] = useState<SidebarVariant>(() => {
		const stored = readStorage('ssr-react-sidebar-variant');
		return (stored === 'inset' || stored === 'floating' || stored === 'sidebar' ? stored : undefined) ?? initial?.sidebarVariant ?? 'inset';
	});
	const [sidebarCollapsible, setSidebarCollapsibleState] = useState<SidebarCollapsible>(() => {
		const stored = readStorage('ssr-react-sidebar-collapsible');
		return (stored === 'icon' || stored === 'offcanvas' ? stored : undefined) ?? initial?.sidebarCollapsible ?? 'icon';
	});
	const [sidebarWidth, setSidebarWidthState] = useState<number>(() => {
		const n = Number(readStorage('ssr-react-sidebar-width'));
		return Number.isFinite(n) && n >= SIDEBAR_MIN_WIDTH && n <= SIDEBAR_MAX_WIDTH
			? n
			: (initial?.sidebarWidth ?? SIDEBAR_DEFAULT_WIDTH);
	});

	// 挂载后按当前状态(优先 localStorage,回退 SSR cookie)应用主题/外观/侧边栏属性:
	// 仅有 cookie 而 localStorage 为空(如被清空)时,pre-paint 脚本取不到值,需在 hydration 后补齐,
	// 否则 React 状态与 DOM 类不一致,主题/圆角等首帧呈现错误
	useEffect(() => {
		applyTheme(theme);
		applyAppearance(appearance);
		document.documentElement.setAttribute('data-sidebar-variant', sidebarVariant);
		document.documentElement.setAttribute('data-sidebar-collapsible', sidebarCollapsible);
	}, [theme, appearance, sidebarVariant, sidebarCollapsible]);

	const value = useMemo<SettingsContextValue>(() => {
		const setLocale = (l: Locale) => {
			setLocaleState(l);
			document.documentElement.lang = l;
			writeStorage(LOCALE_KEY, l);
		};
		const setTheme = (t: ThemeMode) => {
			setThemeState(t);
			applyTheme(t);
		};
		const setAppearance = (patch: Partial<AppearanceState>) => {
			const next = { ...appearance, ...patch };
			setAppearanceState(next);
			applyAppearance(next);
			const writes: [string, string][] = [
				['ssr-react-style', next.style],
				['ssr-react-base', next.baseColor],
				['ssr-react-chart', next.chartColor],
				['ssr-react-radius', RADII.find((r) => r.value === next.radius)?.px ?? '0.625rem'],
				['ssr-react-font', FONTS.find((f) => f.value === next.bodyFont)?.stack ?? ''],
				['ssr-react-heading-font', FONTS.find((f) => f.value === next.headingFont)?.stack ?? ''],
				['ssr-react-menu-color', next.menuColor],
				['ssr-react-menu-appearance', next.menuAppearance],
			];
			writes.forEach(([k, v]) => v && writeStorage(k, v));
		};
		const resetAppearance = () => {
			const next = { ...APPEARANCE_DEFAULTS };
			setAppearanceState(next);
			applyAppearance(next);
			['ssr-react-style', 'ssr-react-base', 'ssr-react-chart', 'ssr-react-radius', 'ssr-react-font', 'ssr-react-heading-font', 'ssr-react-menu-color', 'ssr-react-menu-appearance'].forEach(
				(k) => {
					try {
						window.localStorage.removeItem(k);
					} catch {
						/* ignore */
					}
				}
			);
		};
		const setSidebarVariant = (v: SidebarVariant) => {
			setSidebarVariantState(v);
			document.documentElement.setAttribute('data-sidebar-variant', v);
			writeStorage('ssr-react-sidebar-variant', v);
		};
		const setSidebarCollapsible = (c: SidebarCollapsible) => {
			setSidebarCollapsibleState(c);
			document.documentElement.setAttribute('data-sidebar-collapsible', c);
			writeStorage('ssr-react-sidebar-collapsible', c);
		};
		const setSidebarWidth = (w: number) => {
			const clamped = Math.min(SIDEBAR_MAX_WIDTH, Math.max(SIDEBAR_MIN_WIDTH, Math.round(w)));
			setSidebarWidthState(clamped);
			writeStorage('ssr-react-sidebar-width', String(clamped));
		};
		const resetSidebar = () => {
			setSidebarVariantState('inset');
			setSidebarCollapsibleState('icon');
			setSidebarWidthState(SIDEBAR_DEFAULT_WIDTH);
			document.documentElement.setAttribute('data-sidebar-variant', 'inset');
			document.documentElement.setAttribute('data-sidebar-collapsible', 'icon');
			['ssr-react-sidebar-variant', 'ssr-react-sidebar-collapsible', 'ssr-react-sidebar-width'].forEach((k) => {
				try {
					window.localStorage.removeItem(k);
				} catch {
					/* ignore */
				}
			});
		};
		return {
			locale,
			setLocale,
			t: (key, arg) => translate(locale, key, arg),
			theme,
			setTheme,
			appearance,
			setAppearance,
			resetAppearance,
			sidebarVariant,
			setSidebarVariant,
			sidebarCollapsible,
			setSidebarCollapsible,
			sidebarWidth,
			setSidebarWidth,
			resetSidebar,
		};
	}, [locale, theme, appearance, sidebarVariant, sidebarCollapsible, sidebarWidth]);

	return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
	const ctx = useContext(SettingsContext);
	if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
	return ctx;
}
