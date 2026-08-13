
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
	Card,
	CardContent,
} from '@/components/ui/card';
import { useSettings } from '@/lib/settings';
import { icons as lucideIcons } from '@/lib/icons-placeholder';

/** 子页面占位(结构移植自参考项目 page-placeholder.svelte) */
export function PagePlaceholder({
	icon,
	title,
	description,
	titleKey,
	descKey,
}: {
	icon?: string;
	title: string;
	description: string;
	titleKey?: string;
	descKey?: string;
}) {
	const { t } = useSettings();
	const Icon = (icon && lucideIcons[icon as keyof typeof lucideIcons]) || null;

	return (
		<div className="mx-auto flex max-w-3xl flex-col gap-6">
			<Card>
				<CardContent className="flex flex-col items-center gap-4 py-16 text-center">
					{Icon && (
						<div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
							<Icon className="size-8" />
						</div>
					)}
					<h1 className="font-heading text-2xl font-semibold tracking-tight">
						{titleKey ? t(titleKey) : title}
					</h1>
					<p className="max-w-md text-sm text-muted-foreground">
						{descKey ? t(descKey) : description}
					</p>
					<Badge variant="secondary">{t('placeholder.wip')}</Badge>
					<Link to="/" className="mt-2">
						<Button variant="outline">
							<ArrowLeft />
							{t('placeholder.back')}
						</Button>
					</Link>
				</CardContent>
			</Card>
		</div>
	);
}
