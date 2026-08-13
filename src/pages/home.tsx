
import { Activity, Coins, Route as RouteIcon, Timer } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useSettings } from '@/lib/settings'

const STATS = [
	{ labelKey: 'home.statRequests', label: 'Total Requests', icon: Activity, value: '128,430', chart: 'bg-chart-1/10 text-chart-1' },
	{ labelKey: 'home.statTokens', label: 'Total Tokens', icon: Coins, value: '4.2M', chart: 'bg-chart-2/10 text-chart-2' },
	{ labelKey: 'home.statChannels', label: 'Channels', icon: RouteIcon, value: '12', chart: 'bg-chart-3/10 text-chart-3' },
	{ labelKey: 'home.statLatency', label: 'Avg Latency', icon: Timer, value: '183ms', chart: 'bg-chart-4/10 text-chart-4' },
]

const ACTIVITIES = Array.from({ length: 14 }, (_, i) => ({
	id: i + 1,
	desc: `channel-${(i % 5) + 1} · model gpt-4o-mini · 1.2s · ${1000 + i * 137} tokens`,
	ok: i % 4 !== 0,
}))

export default function Home() {
	const { t } = useSettings()

	return (
		<div className="mx-auto flex max-w-5xl flex-col gap-6">
			<Card className="[--card-spacing:--spacing(6)] shadow-sm">
				<CardContent>
					<h1 className="font-heading text-2xl font-semibold tracking-tight">{t('home.welcomeTitle')}</h1>
					<p className="mt-2 max-w-2xl text-sm text-muted-foreground">{t('home.welcomeDesc')}</p>
				</CardContent>
			</Card>

			<section>
				<h2 className="font-heading mb-3 text-lg font-medium">{t('home.overview')}</h2>
				<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
					{STATS.map((stat) => (
						<Card key={stat.labelKey}>
							<CardHeader className="flex! flex-row items-center justify-between gap-3">
								<CardTitle className="text-sm font-medium text-muted-foreground">
									{t(stat.labelKey)}
								</CardTitle>
								<span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${stat.chart}`}>
									{/* 图标背景使用 chart 强调色:主题设置切换强调色时此处立即可见 */}
								<stat.icon className="size-4.5" />
								</span>
							</CardHeader>
							<CardContent>
								<div className="text-2xl font-bold tracking-tight">{stat.value}</div>
							</CardContent>
						</Card>
					))}
				</div>
			</section>

			<Card className="[--card-spacing:--spacing(6)] shadow-sm">
				<CardContent className="flex flex-col gap-4">
					<div>
						<h2 className="font-heading text-lg font-medium">{t('home.activityTitle')}</h2>
						<p className="mt-1 text-sm text-muted-foreground">{t('home.activityDesc')}</p>
					</div>
					<div className="space-y-3">
						{ACTIVITIES.map((item) => (
							<div key={item.id} className="flex items-center gap-3 rounded-xl border bg-muted/30 p-3">
								<span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-semibold text-primary">
									{item.id}
								</span>
								<div className="min-w-0 flex-1">
									<p className="truncate text-sm font-medium">{t('home.requestTitle', item.id)}</p>
									<p className="truncate text-xs text-muted-foreground">{item.desc}</p>
								</div>
								<Badge variant={item.ok ? 'secondary' : 'outline'}>
									{item.ok ? t('home.success') : t('home.retrying')}
								</Badge>
							</div>
						))}
					</div>
				</CardContent>
			</Card>
		</div>
	)
}
