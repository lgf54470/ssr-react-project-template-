
import { type ReactNode } from 'react';
import { Palette, RotateCcw, X, CircleCheck } from 'lucide-react';

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger, SheetClose } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import {
	useSettings,
	STYLES,
	BASE_COLORS,
	CHART_COLORS,
	FONTS,
	RADII,
	type ThemeMode,
	type SidebarVariant,
} from '@/lib/settings';
import { previewIcons } from '@/lib/preview-icons';
import { useSidebar } from '@/components/ui/sidebar';

/** 静态列数映射:Tailwind 构建期扫描不到模板字符串动态类,必须用字面量 */
const GRID_COLS: Record<number, string> = {
	2: 'grid-cols-2',
	3: 'grid-cols-3',
	4: 'grid-cols-4',
	6: 'grid-cols-6',
	7: 'grid-cols-7',
};

/** 预览图标(移植自参考项目 theme-icons) */
function PreviewIcon({ name, className = '' }: { name: string; className?: string }) {
	return (
		<svg
			viewBox="0 0 79.86 51.14"
			className={`block w-16 ${className}`}
			dangerouslySetInnerHTML={{ __html: previewIcons[name] }}
		/>
	);
}

function SectionTitle({ children }: { children: ReactNode }) {
	return <span className="text-sm font-medium">{children}</span>;
}

/** 图标预览卡(选中:主色描边 + 对勾徽标;非主题图标选中时图标着色) */
function IconCard({
	icon,
	label,
	selected,
	isTheme,
	onClick,
}: {
	icon: string;
	label: string;
	selected: boolean;
	isTheme?: boolean;
	onClick: () => void;
}) {
	return (
		<button
			type="button"
			data-preview-card
			aria-pressed={selected}
			onClick={onClick}
			className="group flex flex-col items-center gap-1 outline-none"
		>
			<span className="relative block rounded-[6px] ring-1 ring-border">
				{selected && (
					<span className="absolute -top-1.5 -right-1.5 z-10 flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
						<CircleCheck className="size-3" />
					</span>
				)}
				<PreviewIcon
					name={icon}
					className={isTheme ? '' : selected ? 'fill-primary stroke-primary' : 'fill-muted-foreground stroke-muted-foreground'}
				/>
			</span>
			<span className={`text-xs ${selected ? 'text-foreground' : 'text-muted-foreground'}`}>{label}</span>
		</button>
	);
}

/** 色板(基础色/强调色) */
function SwatchPicker({
	current,
	options,
	onChange,
	cols = 6,
}: {
	current: string;
	options: string[];
	onChange: (v: string) => void;
	cols?: number;
}) {
	return (
		<div className={`grid w-full ${GRID_COLS[cols] ?? 'grid-cols-1'} gap-2`}>
			{options.map((c) => (
				<button
					key={c}
					type="button"
					data-preview-card
					aria-pressed={current === c}
					onClick={() => onChange(c)}
					className="group flex flex-col items-center gap-1 outline-none"
				>
					<span className={`swatch-${c} relative block size-6 rounded-full ring-1 ring-border`}>
						{current === c && (
							<span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
								<CircleCheck className="size-3" />
							</span>
						)}
					</span>
					<span className={`text-[10px] ${current === c ? 'text-foreground' : 'text-muted-foreground'}`}>
						{c}
					</span>
				</button>
			))}
		</div>
	);
}

/** 分段控件(风格/字体/圆角/菜单) */
function Segmented({
	options,
	current,
	onChange,
	cols,
}: {
	options: { value: string; label: string }[];
	current: string;
	onChange: (v: string) => void;
	cols: number;
}) {
	return (
		<div
			className={`grid ${GRID_COLS[cols] ?? 'grid-cols-1'} gap-1 rounded-lg bg-black/10 p-1 text-muted-foreground dark:bg-white/15`}
		>
			{options.map((o) => (
				<button
					key={o.value}
					type="button"
					data-settings-option
					aria-pressed={current === o.value}
					onClick={() => onChange(o.value)}
					className="inline-flex h-7 items-center justify-center rounded-md px-1 text-xs hover:bg-background hover:text-foreground"
				>
					{o.label}
				</button>
			))}
		</div>
	);
}

/** 主题设置面板(参考项目 theme-settings.svelte 全量配置) */
export function ThemeSettings() {
	const {
		t,
		theme,
		setTheme,
		appearance,
		setAppearance,
		resetAppearance,
		sidebarVariant,
		setSidebarVariant,
		sidebarCollapsible,
		setSidebarCollapsible,
		resetSidebar,
	} = useSettings();
	const { open: sidebarOpen, setOpen: setSidebarOpen } = useSidebar();

	const layout = sidebarOpen ? 'default' : sidebarCollapsible === 'offcanvas' ? 'offcanvas' : 'icon';

	const setLayout = (v: string) => {
		if (v === 'default') {
			setSidebarOpen(true);
		} else {
			setSidebarOpen(false);
			setSidebarCollapsible(v === 'icon' ? 'icon' : 'offcanvas');
		}
	};

	const themeItems = [
		{ value: 'system', icon: 'theme-system', labelKey: 'header.system' },
		{ value: 'light', icon: 'theme-light', labelKey: 'header.light' },
		{ value: 'dark', icon: 'theme-dark', labelKey: 'header.dark' },
	] as const;
	const sidebarItems = [
		{ value: 'inset', icon: 'sidebar-inset', labelKey: 'settings.variantOptions.inset' },
		{ value: 'floating', icon: 'sidebar-floating', labelKey: 'settings.variantOptions.floating' },
		{ value: 'sidebar', icon: 'sidebar-sidebar', labelKey: 'settings.variantOptions.sidebar' },
	] as const;
	const layoutItems = [
		{ value: 'default', icon: 'layout-default', labelKey: 'settings.layoutOptions.default' },
		{ value: 'icon', icon: 'layout-compact', labelKey: 'settings.layoutOptions.icon' },
		{ value: 'offcanvas', icon: 'layout-full', labelKey: 'settings.layoutOptions.offcanvas' },
	] as const;

	const handleReset = () => {
		setTheme('system');
		resetAppearance();
		resetSidebar();
		setSidebarOpen(true);
	};

	return (
		<Sheet>
			<SheetTrigger
				render={
					<Button
						variant="ghost"
						size="icon"
						className="size-7 rounded-lg"
						aria-label={t('settings.title')}
						title={t('settings.title')}
					/>
				}
			>
				<Palette />
			</SheetTrigger>
			<SheetContent side="right" className="flex flex-col">
				<SheetHeader className="pb-0 text-start">
					<SheetTitle className="font-heading">{t('settings.title')}</SheetTitle>
					<SheetDescription>{t('settings.description')}</SheetDescription>
					<SheetClose
						render={<Button variant="ghost" size="icon" className="absolute top-3 right-3 size-7 rounded-lg" aria-label={t('settings.close')} />}
					>
						<X />
					</SheetClose>
				</SheetHeader>
				<ScrollArea className="min-h-0 flex-1">
					<div className="space-y-6 p-4">
						{/* 主题模式 */}
						<div>
							<SectionTitle>{t('settings.theme')}</SectionTitle>
							<div className="mt-3 grid grid-cols-3 gap-4">
								{themeItems.map((item) => (
									<IconCard
										key={item.value}
										icon={item.icon}
										label={t(item.labelKey)}
										selected={theme === item.value}
										isTheme
										onClick={() => setTheme(item.value as ThemeMode)}
									/>
								))}
							</div>
						</div>

						{/* 侧边栏样式(变体) */}
						<div className="max-md:hidden">
							<SectionTitle>{t('settings.sidebar')}</SectionTitle>
							<div className="mt-3 grid grid-cols-3 gap-4">
								{sidebarItems.map((item) => (
									<IconCard
										key={item.value}
										icon={item.icon}
										label={t(item.labelKey)}
										selected={sidebarVariant === item.value}
										onClick={() => setSidebarVariant(item.value as SidebarVariant)}
									/>
								))}
							</div>
						</div>

						{/* 布局(折叠模式) */}
						<div className="max-md:hidden">
							<SectionTitle>{t('settings.layout')}</SectionTitle>
							<div className="mt-3 grid grid-cols-3 gap-4">
								{layoutItems.map((item) => (
									<IconCard
										key={item.value}
										icon={item.icon}
										label={t(item.labelKey)}
										selected={layout === item.value}
										onClick={() => setLayout(item.value)}
									/>
								))}
							</div>
						</div>

						{/* 基础色 */}
						<div>
							<SectionTitle>{t('settings.baseColor')}</SectionTitle>
							<div className="mt-3">
								<SwatchPicker
									current={appearance.baseColor}
									options={BASE_COLORS}
									cols={7}
									onChange={(v) => setAppearance({ baseColor: v })}
								/>
							</div>
						</div>

						{/* 强调色 */}
						<div>
							<SectionTitle>{t('settings.chartColor')}</SectionTitle>
							<div className="mt-3">
								<SwatchPicker
									current={appearance.chartColor}
									options={[appearance.baseColor, ...CHART_COLORS]}
									onChange={(v) => setAppearance({ chartColor: v })}
								/>
							</div>
						</div>

						{/* 风格 */}
						<div>
							<SectionTitle>{t('settings.style')}</SectionTitle>
							<div className="mt-1.5">
								<Segmented
									cols={4}
									current={appearance.style}
									options={STYLES.map((s) => ({ value: s, label: s }))}
									onChange={(v) => setAppearance({ style: v })}
								/>
							</div>
						</div>

						{/* 正文字体 / 标题字体 */}
						<div>
							<SectionTitle>{t('settings.bodyFont')}</SectionTitle>
							<div className="mt-1.5">
								<Segmented
									cols={3}
									current={appearance.bodyFont}
									options={FONTS.map((f) => ({ value: f.value, label: f.label }))}
									onChange={(v) => setAppearance({ bodyFont: v })}
								/>
							</div>
						</div>
						<div>
							<SectionTitle>{t('settings.headingFont')}</SectionTitle>
							<div className="mt-1.5">
								<Segmented
									cols={3}
									current={appearance.headingFont}
									options={FONTS.map((f) => ({ value: f.value, label: f.label }))}
									onChange={(v) => setAppearance({ headingFont: v })}
								/>
							</div>
						</div>

						{/* 图标库(只读) */}
						<div className="flex items-center justify-between">
							<span className="text-sm font-semibold text-muted-foreground">{t('settings.iconLibrary')}</span>
							<span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
								{t('settings.lucide')}
							</span>
						</div>

						{/* 圆角 */}
						<div>
							<SectionTitle>{t('settings.radius')}</SectionTitle>
							<div className="mt-1.5">
								<Segmented
									cols={6}
									current={appearance.radius}
									options={RADII.map((r) => ({ value: r.value, label: t(r.labelKey) }))}
									onChange={(v) => setAppearance({ radius: v as typeof appearance.radius })}
								/>
							</div>
						</div>

						{/* 菜单颜色 / 菜单外观 */}
						<div>
							<SectionTitle>{t('settings.menuColor')}</SectionTitle>
							<div className="mt-1.5">
								<Segmented
									cols={2}
									current={appearance.menuColor}
									options={[
										{ value: 'default', label: t('settings.menuColorOptions.default') },
										{ value: 'inverted', label: t('settings.menuColorOptions.inverted') },
									]}
									onChange={(v) => setAppearance({ menuColor: v })}
								/>
							</div>
						</div>
						<div>
							<SectionTitle>{t('settings.menuAppearance')}</SectionTitle>
							<div className="mt-1.5">
								<Segmented
									cols={2}
									current={appearance.menuAppearance}
									options={[
										{ value: 'solid', label: t('settings.menuAppearanceOptions.solid') },
										{ value: 'translucent', label: t('settings.menuAppearanceOptions.translucent') },
									]}
									onChange={(v) => setAppearance({ menuAppearance: v })}
								/>
							</div>
						</div>

						{/* 菜单强调(只读) */}
						<div className="flex items-center justify-between">
							<span className="text-sm font-semibold text-muted-foreground">{t('settings.menuAccent')}</span>
							<span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
								{t('settings.subtle')}
							</span>
						</div>
					</div>
				</ScrollArea>
				<div className="border-t p-4">
					<Button variant="destructive" className="w-full" onClick={handleReset}>
						<RotateCcw />
						{t('settings.resetAll')}
					</Button>
				</div>
			</SheetContent>
		</Sheet>
	);
}
