
import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
	BrainCircuit,
	ChevronsUpDown,
	ChevronRight,
	Plus,
	User,
	CreditCard,
	Settings as SettingsIcon,
	LogOut,
	CircleCheck,
} from 'lucide-react';

import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarMenuSub,
	SidebarMenuSubButton,
	SidebarMenuSubItem,
	useSidebar,
} from '@/components/ui/sidebar';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSettings, SIDEBAR_MIN_WIDTH, SIDEBAR_MAX_WIDTH } from '@/lib/settings';
import { NAV_ITEMS } from '@/lib/nav';

const TEAMS = ['One API', 'One API Pro', 'One API Cloud'];

/** 拖拽调整侧边栏宽度的手柄(参考 resizable-handle:12px 热区,hover 高亮)
 *  性能:拖动中经 rAF 节流直接写 wrapper 的 --sidebar-width CSS 变量(DOM 层),
 *  不触发 React 重渲染与 localStorage 同步写;pointerup/pointercancel 才一次性持久化。 */
function ResizeHandle() {
	const { setSidebarWidth } = useSettings();
	const { open } = useSidebar();
	const [dragging, setDragging] = useState(false);
	const handleRef = useRef<HTMLDivElement>(null);
	const lastXRef = useRef(0);
	const widthRef = useRef(0);
	const rafRef = useRef<number | null>(null);

	if (!open) return null;

	const applyWidth = () => {
		rafRef.current = null;
		const wrapper = handleRef.current?.closest<HTMLElement>('[data-slot="sidebar-wrapper"]');
		if (!wrapper) return;
		const left = wrapper.getBoundingClientRect().left;
		const w = Math.round(
			Math.min(SIDEBAR_MAX_WIDTH, Math.max(SIDEBAR_MIN_WIDTH, lastXRef.current - left)),
		);
		widthRef.current = w;
		wrapper.style.setProperty('--sidebar-width', w + 'px');
	};

	const stopDragging = () => {
		setDragging(false);
		document.body.classList.remove('sidebar-resizing');
		if (rafRef.current !== null) {
			cancelAnimationFrame(rafRef.current);
			rafRef.current = null;
		}
		if (widthRef.current) setSidebarWidth(widthRef.current);
	};

	return (
		<div
			ref={handleRef}
			role="separator"
			aria-orientation="vertical"
			aria-label="Resize sidebar"
			title="Drag to resize sidebar"
			onPointerDown={(e) => {
				setDragging(true);
				document.body.classList.add('sidebar-resizing');
				e.currentTarget.setPointerCapture(e.pointerId);
			}}
			onPointerMove={(e) => {
				if (!dragging) return;
				lastXRef.current = e.clientX;
				if (rafRef.current === null) {
					rafRef.current = requestAnimationFrame(applyWidth);
				}
			}}
			onPointerUp={stopDragging}
			onPointerCancel={stopDragging}
			className="group/handle absolute inset-y-0 right-0 z-10 flex w-3 translate-x-1/2 cursor-col-resize touch-none items-center justify-center select-none"
		>
			<span
				className={`h-10 w-1 rounded-full bg-border group-hover/handle:bg-muted-foreground/40 ${dragging ? 'w-1.5' : ''}`}
			/>
		</div>
	);
}

export function SidebarNav() {
	const { t, sidebarVariant, sidebarCollapsible } = useSettings();
	const { setOpenMobile } = useSidebar();
	const pathname = useLocation().pathname;
	// 直接访问/刷新 /docs/* 页面时子菜单默认展开,否则当前页导航不可见
	const [docsOpen, setDocsOpen] = useState(() => pathname.startsWith('/docs'));
	const [selectedTeam, setSelectedTeam] = useState(TEAMS[0]);

	return (
		<Sidebar
			className="relative"
			variant={sidebarVariant}
			collapsible={sidebarCollapsible}
			side="left"
		>
			<ResizeHandle />
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<DropdownMenu>
							<DropdownMenuTrigger
								render={
									<SidebarMenuButton
										size="lg"
										className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
									/>
								}
							>
								<div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
									<BrainCircuit className="size-4" />
								</div>
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-semibold">{selectedTeam}</span>
									<span className="truncate text-xs">{t('sidebar.freePlan')}</span>
								</div>
								<ChevronsUpDown className="ml-auto size-4" />
							</DropdownMenuTrigger>
							<DropdownMenuContent
								className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
								align="start"
								side="right"
								sideOffset={4}
							>
								<DropdownMenuGroup>
									<DropdownMenuLabel className="text-xs text-muted-foreground">
										{t('sidebar.teams')}
									</DropdownMenuLabel>
									{TEAMS.map((team) => (
										<DropdownMenuItem
											key={team}
											onClick={() => setSelectedTeam(team)}
											className="gap-2 p-2"
										>
											<div className="flex size-6 items-center justify-center rounded-sm border bg-muted/30">
												<BrainCircuit className="size-3.5" />
											</div>
											<span className="min-w-0 flex-1 truncate">{team}</span>
											{selectedTeam === team ? (
												<CircleCheck className="ml-auto size-4 text-primary" />
											) : (
												<ChevronRight className="ml-auto size-4 opacity-50" />
											)}
										</DropdownMenuItem>
									))}
									<DropdownMenuSeparator />
									<DropdownMenuItem className="gap-2 p-2">
										<div className="flex size-6 items-center justify-center rounded-sm border bg-muted/30">
											<Plus className="size-3.5" />
										</div>
										<span>{t('sidebar.createTeam')}</span>
									</DropdownMenuItem>
								</DropdownMenuGroup>
							</DropdownMenuContent>
						</DropdownMenu>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>

			<SidebarContent>
				<SidebarGroup>
					<SidebarGroupLabel>{t('sidebar.main')}</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							{NAV_ITEMS.map((item) =>
								item.children ? (
									<SidebarMenuItem key={item.key}>
										<SidebarMenuButton
											tooltip={t(item.key)}
											onClick={() => setDocsOpen((v) => !v)}
											className="gap-2"
										>
											<item.icon />
											<span>{t(item.key)}</span>
											<ChevronRight
												className={`ml-auto size-4 ${docsOpen ? 'rotate-90' : ''}`}
											/>
										</SidebarMenuButton>
										{docsOpen && (
											<SidebarMenuSub>
												{item.children.map((sub) => {
													const active = pathname === sub.href;
													return (
														<SidebarMenuSubItem key={sub.href}>
																<SidebarMenuSubButton
																	render={
																		<Link
																			to={sub.href}
																			onClick={() => setOpenMobile(false)}
																			className="w-full"
																		/>
																	}
																	isActive={active}
																>
																<span>{t(sub.key)}</span>
															</SidebarMenuSubButton>
														</SidebarMenuSubItem>
													);
												})}
											</SidebarMenuSub>
										)}
									</SidebarMenuItem>
								) : (
									<SidebarMenuItem key={item.key}>
											<SidebarMenuButton
												render={
													<Link
														to={item.href!}
														onClick={() => setOpenMobile(false)}
														className="w-full"
													/>
												}
												tooltip={t(item.key)}
												isActive={pathname === item.href}
											>
											<item.icon />
											<span>{t(item.key)}</span>
										</SidebarMenuButton>
									</SidebarMenuItem>
								)
							)}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>

			<SidebarFooter>
				<SidebarMenu>
					<SidebarMenuItem>
						<DropdownMenu>
							<DropdownMenuTrigger
								render={
									<SidebarMenuButton
										size="lg"
										className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
									/>
								}
							>
								<span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground">
									A
								</span>
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-semibold">Admin</span>
									<span className="truncate text-xs">admin@example.com</span>
								</div>
								<ChevronsUpDown className="ml-auto size-4" />
							</DropdownMenuTrigger>
							<DropdownMenuContent
								className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
								side="right"
								align="end"
								sideOffset={4}
							>
								<DropdownMenuGroup>
									<DropdownMenuLabel className="p-0 font-normal">
										<div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
											<span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground">
												A
											</span>
											<div className="grid flex-1 text-left text-sm leading-tight">
												<span className="truncate font-semibold">Admin</span>
												<span className="truncate text-xs">admin@example.com</span>
											</div>
										</div>
									</DropdownMenuLabel>
									<DropdownMenuSeparator />
									<DropdownMenuItem>
										<User />
										<span>{t('sidebar.profile')}</span>
									</DropdownMenuItem>
									<DropdownMenuItem>
										<CreditCard />
										<span>{t('sidebar.billing')}</span>
									</DropdownMenuItem>
									<DropdownMenuItem>
										<SettingsIcon />
										<span>{t('sidebar.settings')}</span>
									</DropdownMenuItem>
									<DropdownMenuSeparator />
									<DropdownMenuItem>
										<LogOut />
										<span>{t('sidebar.signOut')}</span>
									</DropdownMenuItem>
								</DropdownMenuGroup>
							</DropdownMenuContent>
						</DropdownMenu>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarFooter>
		</Sidebar>
	);
}