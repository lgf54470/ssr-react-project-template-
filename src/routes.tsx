import { Outlet, type RouteObject } from 'react-router';

import { AppShell } from '@/components/app-shell';
import HomePage from '@/pages/home';
import ChannelsPage from '@/pages/channels';
import TokensPage from '@/pages/tokens';
import LogsPage from '@/pages/logs';
import SystemPage from '@/pages/system';
import IntroductionDocsPage from '@/pages/docs/introduction';
import GetStartedDocsPage from '@/pages/docs/get-started';
import TutorialsDocsPage from '@/pages/docs/tutorials';
import ChangelogDocsPage from '@/pages/docs/changelog';
import NotFoundPage from '@/pages/not-found';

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
			{ index: true, Component: HomePage },
			{ path: 'channels', Component: ChannelsPage },
			{ path: 'tokens', Component: TokensPage },
			{ path: 'logs', Component: LogsPage },
			{ path: 'system', Component: SystemPage },
			{ path: 'docs/introduction', Component: IntroductionDocsPage },
			{ path: 'docs/get-started', Component: GetStartedDocsPage },
			{ path: 'docs/tutorials', Component: TutorialsDocsPage },
			{ path: 'docs/changelog', Component: ChangelogDocsPage },
			{ path: '*', Component: NotFoundPage },
		],
	},
];
