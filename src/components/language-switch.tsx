
import { Check, Languages } from 'lucide-react';

import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { useSettings } from '@/lib/settings';
import { LOCALES } from '@/lib/i18n';

/** 语言切换下拉(参考项目 language-switch:ghost 图标按钮 + Languages 图标) */
export function LanguageSwitch() {
	const { t, locale, setLocale } = useSettings();

	return (
		<DropdownMenu>
			<DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-7 rounded-lg" />}>
				<Languages />
				<span className="sr-only">{t('header.language')}</span>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="min-w-44">
				<DropdownMenuGroup>
					<DropdownMenuLabel className="text-xs text-muted-foreground">
						{t('header.language')}
					</DropdownMenuLabel>
					<DropdownMenuSeparator />
					{LOCALES.map((l) => (
						<DropdownMenuItem key={l.value} onClick={() => setLocale(l.value)} className="gap-2">
							<span className="flex w-4 justify-center">
								{locale === l.value && <Check className="size-4" />}
							</span>
							<span className="min-w-0 flex-1 truncate">{l.nativeLabel}</span>
							<span className="text-xs text-muted-foreground">{l.label}</span>
						</DropdownMenuItem>
					))}
				</DropdownMenuGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
