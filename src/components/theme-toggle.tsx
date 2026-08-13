
import { Monitor, Sun, Moon } from 'lucide-react';

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useSettings, type ThemeMode } from '@/lib/settings';

const THEMES: { value: ThemeMode; key: string; icon: typeof Monitor }[] = [
	{ value: 'system', key: 'header.system', icon: Monitor },
	{ value: 'light', key: 'header.light', icon: Sun },
	{ value: 'dark', key: 'header.dark', icon: Moon },
];

/** 主题三档 toggle group(system/light/dark) */
export function ThemeToggleGroup() {
	const { t, theme, setTheme } = useSettings();

	return (
		<ToggleGroup
			value={[theme]}
			onValueChange={([v]) => { if (v) setTheme(v as ThemeMode) }}
			variant="outline"
			className="gap-1 rounded-lg bg-black/10 p-1 text-muted-foreground dark:bg-white/15"
		>
			{THEMES.map((item) => (
				<ToggleGroupItem
					key={item.value}
					value={item.value}
					aria-label={t(item.key)}
					title={t(item.key)}
					className="size-7 rounded-md p-0"
				>
					<item.icon className="size-4" />
					<span className="sr-only">{t(item.key)}</span>
				</ToggleGroupItem>
			))}
		</ToggleGroup>
	);
}
