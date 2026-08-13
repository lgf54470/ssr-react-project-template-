
import { LogOut } from 'lucide-react';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { useSettings } from '@/lib/settings';
import { LanguageSwitch } from '@/components/language-switch';
import { ThemeToggleGroup } from '@/components/theme-toggle';
import { ThemeSettings } from '@/components/theme-settings';

const APP_NAME = 'One API';

/** 56px header(与参考项目一致;全局已禁用动画与虚化,以 bg-background/95 呈现) */
export function AppHeader() {
	const { t } = useSettings();

	return (
		<header className="relative isolate z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-3">
			<SidebarTrigger />
			<div className="flex items-center gap-1.5 text-sm text-muted-foreground">
				<span className="font-medium text-foreground">{APP_NAME}</span>
			</div>
			<div className="ms-auto flex items-center gap-1.5">
				<LanguageSwitch />
				<ThemeToggleGroup />
				<ThemeSettings />
				<Button
					variant="ghost"
					size="icon"
					className="size-7 rounded-lg"
					title={t('sidebar.signOut')}
					aria-label={t('sidebar.signOut')}
				>
					<LogOut />
				</Button>
			</div>
		</header>
	);
}
