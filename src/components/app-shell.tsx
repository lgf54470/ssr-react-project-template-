
import type { ReactNode } from 'react';

import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SidebarNav } from '@/components/sidebar-nav';
import { AppHeader } from '@/components/app-header';
import { useSettings } from '@/lib/settings';

/** App Shell — 与 astro 模板同款布局:侧边栏 + inset 卡片 + 唯一内容滚动区 */
export function AppShell({ children }: { children: ReactNode }) {
	const { sidebarWidth } = useSettings();

	return (
		<SidebarProvider
			style={{ '--sidebar-width': `${sidebarWidth}px` } as React.CSSProperties}
			className="h-full min-h-0!"
		>
			<SidebarNav />
			<SidebarInset className="flex min-h-0 flex-1 flex-col">
				<AppHeader />
				<ScrollArea className="min-h-0 flex-1">
					<div className="p-4">{children}</div>
				</ScrollArea>
			</SidebarInset>
		</SidebarProvider>
	);
}
