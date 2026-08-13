import { type ComponentType } from 'react';
import { Outlet, type RouteObject } from 'react-router';

import { AppShell } from '@/components/app-shell';

/** 页面级代码分割:react-router route.lazy 会被 SSR 端 query() 与客户端初始化 await,
 *  保证 SSR 输出完整 HTML 且 hydration 一致,同时把页面拆出首屏 bundle */
function page(loader: () => Promise<{ default: ComponentType }>): Pick<RouteObject, 'lazy'> {
	return {
		lazy: async () => ({ Component: (await loader()).default }),
	};
}

/** App Layout — SettingsProvider 由 SSR(entry-server)/客户端(entry-client)入口包裹 */
function AppLayout() {
	return (
		<AppShell>
			<Outlet />
		</AppShell>
	);
}

export const routes: RouteObject[] = [
	{
		Component: AppLayout,
		children: [
			{ index: true, ...page(() => import('@/pages/home')) },
			{ path: 'channels', ...page(() => import('@/pages/channels')) },
			{ path: 'tokens', ...page(() => import('@/pages/tokens')) },
			{ path: 'logs', ...page(() => import('@/pages/logs')) },
			{ path: 'system', ...page(() => import('@/pages/system')) },
			{ path: 'docs/introduction', ...page(() => import('@/pages/docs/introduction')) },
			{ path: 'docs/get-started', ...page(() => import('@/pages/docs/get-started')) },
			{ path: 'docs/tutorials', ...page(() => import('@/pages/docs/tutorials')) },
			{ path: 'docs/changelog', ...page(() => import('@/pages/docs/changelog')) },
			{ path: '*', ...page(() => import('@/pages/not-found')) },
		],
	},
];
