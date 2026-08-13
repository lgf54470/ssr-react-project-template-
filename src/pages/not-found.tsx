import { FileQuestion } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useSettings } from '@/lib/settings';

/** 未知路由 404 兜底(路由表末尾的 * 通配路由) */
export default function NotFoundPage() {
	const { t } = useSettings();

	return (
		<div className="mx-auto flex max-w-3xl flex-col gap-6">
			<Card>
				<CardContent className="flex flex-col items-center gap-4 py-16 text-center">
					<div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
						<FileQuestion className="size-8" />
					</div>
					<h1 className="font-heading text-2xl font-semibold tracking-tight">404</h1>
					<p className="max-w-md text-sm text-muted-foreground">{t('notFound.desc')}</p>
					<Link to="/" className="mt-2">
						<Button variant="outline">{t('placeholder.back')}</Button>
					</Link>
				</CardContent>
			</Card>
		</div>
	);
}
