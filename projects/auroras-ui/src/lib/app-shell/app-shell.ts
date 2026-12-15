import { isPlatformBrowser, Location, NgTemplateOutlet, PlatformLocation, ViewportScroller } from "@angular/common";
import {
	afterEveryRender, afterNextRender, Component, computed, DestroyRef, DOCUMENT,
	ElementRef, inject, input, linkedSignal, output, PLATFORM_ID, signal, viewChild,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router, UrlTree } from "@angular/router";
import {
	AppShellAccount, AppShellCapabilities, AppShellContext, AppShellGroup, AppShellItem, AppShellRoute, AppShellRouteData,
} from "./app-shell.types";
import { ShellHistory } from "./shell-history";
import { SidebarComponent } from "./sidebar";
import { TopBarComponent } from "./top-bar";

const wideQuery = "(min-width: 64rem)";
const emptyCapabilities: ReadonlySet<string> = new Set();
type VisibleSidebar = "compact" | "expanded";

@Component({
	selector: "au-app-shell",
	imports: [NgTemplateOutlet, SidebarComponent, TopBarComponent],
	templateUrl: "./app-shell.html",
	styleUrl: "./app-shell.css",
	host: {
		"(document:focusin)": "rememberFocus($event)",
		"(keydown)": "onDialogKeydown($event)",
		"[style.--_au-chrome-height.px]": "chromeHeight()",
		"[style.--_au-sticky-actions-height.px]": "stickyActionsHeight()",
	},
})
export class AppShellComponent {
	readonly brand = input.required<string>();
	readonly groups = input<readonly AppShellGroup[]>([]);
	readonly bottomGroup = input<AppShellGroup | null>(null);
	readonly account = input<AppShellAccount | null>(null);
	readonly actions = input<readonly AppShellItem[]>([]);
	readonly context = input<AppShellContext | null>(null);
	readonly capabilities = input<AppShellCapabilities | null>(null);
	readonly fallbackRoute = input<AppShellRoute>("/");
	readonly idPrefix = input("au-shell");
	readonly actionActivated = output<string>();

	private readonly router = inject(Router);
	private readonly location = inject(Location);
	private readonly viewport = inject(ViewportScroller);
	private readonly document = inject(DOCUMENT);
	private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
	private readonly destroyRef = inject(DestroyRef);
	private readonly window = isPlatformBrowser(inject(PLATFORM_ID)) ? this.document.defaultView : null;
	private readonly history = this.window ? new ShellHistory(inject(PlatformLocation), this.location) : null;
	private readonly route = signal(this.readRoute());
	private readonly topBar = viewChild.required(TopBarComponent);
	private readonly main = viewChild.required<ElementRef<HTMLElement>>("main");
	private readonly drawer = viewChild<ElementRef<HTMLDialogElement>>("drawer");
	private lastVisibleWide: VisibleSidebar = "compact";
	private lastBarFocus?: HTMLElement;
	private drawerOpener?: HTMLElement;
	private backTimer?: ReturnType<typeof setTimeout>;
	private releaseScroll?: (restorePosition: boolean) => void;
	private focusAfterRender?: "page" | "visible-page" | "navigation";
	private pointerStartedOnBackdrop = false;

	protected readonly wide = signal(false);
	protected readonly wideState = signal<VisibleSidebar | "hidden">("compact");
	protected readonly modalOpen = signal(false);
	protected readonly chromeHeight = signal<number | null>(null);
	private readonly actionsHeight = signal(0);
	protected readonly navId = computed(() => `${this.idPrefix()}-navigation`);
	protected readonly mainId = computed(() => `${this.idPrefix()}-main`);
	protected readonly navigationOpen = computed(() => this.wide() ? this.wideState() !== "hidden" : this.modalOpen());
	protected readonly actionBar = computed(() => this.route().data.actionBar ?? "standard");
	protected readonly stickyActionsHeight = computed(() => this.actionBar() === "sticky" ? this.actionsHeight() : 0);
	protected readonly sectionId = computed(() => this.route().data.sectionId);
	protected readonly back = computed(() => {
		const { showBack, returnTo } = this.route().data;
		return showBack ? (returnTo == null ? null : this.parseRoute(returnTo)) : undefined;
	});
	protected readonly backPending = signal(false);
	private readonly granted = linkedSignal({
		source: () => ({ context: this.context(), snapshot: this.capabilities() }),
		computation: ({ context, snapshot }, previous): ReadonlySet<string> => {
			if (context && snapshot?.contextId === context.id && snapshot.requestId === context.requestId) {
				return new Set(snapshot.values);
			}
			if (context && previous?.source.context?.id === context.id && previous.source.context.requestId === context.requestId) {
				return previous.value;
			}
			return emptyCapabilities;
		},
	});
	protected readonly visibleActions = computed(() => this.prepareItems(this.actions()));
	protected readonly visibleGroups = computed(() =>
		this.groups().map((group) => this.filterGroup(group)).filter((group) => group.items.length > 0),
	);
	protected readonly visibleBottomGroup = computed(() => {
		const group = this.bottomGroup();
		const filtered = group && this.filterGroup(group);
		return filtered?.items.length ? filtered : null;
	});
	protected readonly currentItemId = computed(() => {
		this.route();
		const bottom = this.visibleBottomGroup();
		const groups = bottom ? [...this.visibleGroups(), bottom] : this.visibleGroups();
		return groups.flatMap((group) => group.items).find((item) =>
			item.kind === "route" && this.router.isActive(item.route, {
				paths: "exact", matrixParams: "exact", queryParams: "ignored", fragment: "ignored",
			}),
		)?.id;
	});

	constructor() {
		const previous = this.router.lastSuccessfulNavigation();
		if (previous) {
			this.history?.complete(previous.id);
		}
		this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
			if (event instanceof NavigationStart) {
				this.history?.start(event, this.router.currentNavigation());
			} else if (event instanceof NavigationEnd) {
				this.history?.complete(event.id);
				this.route.set(this.readRoute());
				if (this.modalOpen()) {
					const navigation = this.router.currentNavigation();
					const reveal = navigation?.trigger === "imperative" && navigation.extras.scroll !== "manual" &&
						!this.router.parseUrl(event.urlAfterRedirects).fragment;
					this.closeDrawer("navigation");
					this.focusAfterRender = reveal ? "visible-page" : "page";
				}
			} else if (event instanceof NavigationCancel || event instanceof NavigationError) {
				this.history?.cancel(event.id);
			}
		});

		afterNextRender(() => this.observeLayout());
		afterEveryRender(() => this.restoreFocus());
		const popState = this.location.subscribe(() => this.completeBack());
		this.destroyRef.onDestroy(() => {
			popState.unsubscribe();
			clearTimeout(this.backTimer);
			this.releaseScroll?.(true);
		});
	}

	protected requestNavigation(): void {
		if (this.wide()) {
			if (this.wideState() === "hidden") {
				this.wideState.set(this.lastVisibleWide);
			} else {
				this.wideState.set("hidden");
				if (this.lastBarFocus?.closest("au-sidebar")) {
					this.navigationTrigger()?.focus();
				}
			}
		} else if (this.modalOpen()) {
			this.closeDrawer("dismiss");
		} else {
			this.openDrawer();
		}
	}

	protected requestSidebar(): void {
		if (this.wide()) {
			this.lastVisibleWide = this.wideState() === "compact" ? "expanded" : "compact";
			this.wideState.set(this.lastVisibleWide);
		} else {
			this.closeDrawer("dismiss");
		}
	}

	protected activateItem(item: AppShellItem): void {
		if (item.kind === "command" && !item.unavailable && this.canShow(item)) {
			this.actionActivated.emit(item.id);
		}
	}

	protected activateSidebarItem(item: AppShellItem, event: MouseEvent): void {
		this.activateItem(item);
		if (this.modalOpen() && this.router.onSameUrlNavigation === "ignore" && item.kind === "route" && !item.unavailable &&
			event.button === 0 && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey &&
			this.route().url === this.router.serializeUrl(this.parseRoute(item.route))) {
			this.closeDrawer("dismiss");
		}
	}

	protected goBack(): void {
		if (this.backPending()) {
			return;
		}
		if (this.history?.canGoBack) {
			this.backPending.set(true);
			// An ignored traversal is allowed to recover even if the browser emits no popstate event.
			this.backTimer = setTimeout(() => this.completeBack(), 1000);
			this.location.back();
		} else {
			void this.router.navigateByUrl(this.fallbackRoute());
		}
	}

	protected skipToMain(event: MouseEvent): void {
		event.preventDefault();
		const main = this.main().nativeElement;
		main.focus({ preventScroll: true });
		main.scrollIntoView({ block: "start" });
	}

	protected rememberFocus(event: FocusEvent): void {
		const target = event.target as HTMLElement | null;
		if (!target || target === this.document.body) {
			return;
		}
		this.lastBarFocus = this.host.nativeElement.contains(target) && target.closest("au-sidebar, au-top-bar") ? target : undefined;
		if (this.main().nativeElement.contains(target)) {
			const offset = this.stickyOffset();
			const bounds = target.getBoundingClientRect();
			if (bounds.top >= 0 && bounds.top < offset) {
				this.window?.scrollBy(0, bounds.top - offset - 8);
			}
		}
	}

	protected onDialogCancel(event: Event): void {
		event.preventDefault();
		this.closeDrawer("dismiss");
	}

	protected onDialogPointerDown(event: PointerEvent): void {
		this.pointerStartedOnBackdrop = event.target === this.drawer()?.nativeElement;
	}

	protected onDialogPointerUp(event: PointerEvent): void {
		if (this.pointerStartedOnBackdrop && event.target === this.drawer()?.nativeElement) {
			this.closeDrawer("dismiss");
		}
		this.pointerStartedOnBackdrop = false;
	}

	protected onDialogKeydown(event: KeyboardEvent): void {
		if (!this.modalOpen() || event.key !== "Tab") {
			return;
		}
		const controls = Array.from(this.drawer()?.nativeElement.querySelectorAll<HTMLElement>("a[href], button, [tabindex='0']") ?? [])
			.filter((control) => control.tabIndex >= 0 && !control.matches(":disabled") && control.getClientRects().length > 0);
		const first = controls[0];
		const last = controls.at(-1);
		if (event.shiftKey && this.document.activeElement === first) {
			event.preventDefault();
			last?.focus();
		} else if (!event.shiftKey && this.document.activeElement === last) {
			event.preventDefault();
			first?.focus();
		}
	}

	private canShow(item: AppShellItem): boolean {
		return item.capability === undefined || this.granted().has(item.capability);
	}

	private filterGroup(group: AppShellGroup): AppShellGroup {
		return { ...group, items: this.prepareItems(group.items) };
	}

	private prepareItems(items: readonly AppShellItem[]): readonly AppShellItem[] {
		return items.filter((item) => this.canShow(item)).map((item) =>
			item.kind === "route" && typeof item.route === "string" ? { ...item, route: this.parseRoute(item.route) } : item,
		);
	}

	private parseRoute(route: AppShellRoute): UrlTree {
		return typeof route === "string" ? this.router.parseUrl(route) : route;
	}

	private completeBack(): void {
		clearTimeout(this.backTimer);
		this.backTimer = undefined;
		this.backPending.set(false);
	}

	private readRoute(): { data: AppShellRouteData; url: string } {
		const data: AppShellRouteData = {};
		let route = this.router.routerState.snapshot.root.children.find((child) => child.outlet === "primary");
		while (route) {
			Object.assign(data, route.data["appShell"]);
			route = route.children.find((child) => child.outlet === "primary");
		}
		return { data, url: this.router.url };
	}

	private navigationTrigger(): HTMLButtonElement | null {
		return this.topBar().header().nativeElement.querySelector("button");
	}

	private openDrawer(): void {
		const dialog = this.drawer()?.nativeElement;
		if (!dialog || dialog.open || !this.window) {
			return;
		}
		this.drawerOpener = this.navigationTrigger() ?? undefined;
		dialog.showModal();
		this.modalOpen.set(true);
		this.lockBackgroundScroll();
		dialog.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
	}

	private closeDrawer(reason: "dismiss" | "navigation" | "resize"): void {
		this.drawer()?.nativeElement.close();
		this.modalOpen.set(false);
		this.pointerStartedOnBackdrop = false;
		this.releaseScroll?.(reason !== "navigation");
		this.releaseScroll = undefined;
		if (reason === "dismiss") {
			(this.drawerOpener ?? this.navigationTrigger())?.focus({ preventScroll: true });
		}
		this.drawerOpener = undefined;
	}

	private lockBackgroundScroll(): void {
		const root = this.document.documentElement;
		const style = root.style;
		const overflow = style.overflow;
		const overscroll = style.overscrollBehavior;
		const scrollbarGutter = style.scrollbarGutter;
		const position = this.viewport.getScrollPosition();
		if (this.window && this.window.innerWidth > root.clientWidth && this.window.getComputedStyle(root).scrollbarGutter === "auto") {
			style.scrollbarGutter = "stable";
		}
		style.overflow = "hidden";
		style.overscrollBehavior = "none";
		this.releaseScroll = (restorePosition) => {
			style.overflow = overflow;
			style.overscrollBehavior = overscroll;
			style.scrollbarGutter = scrollbarGutter;
			if (restorePosition) {
				this.viewport.scrollToPosition(position, { behavior: "instant" });
			}
		};
	}

	private observeLayout(): void {
		if (!this.window) {
			return;
		}
		const media = this.window.matchMedia(wideQuery);
		this.wide.set(media.matches);
		const onResize = (event: MediaQueryListEvent): void => {
			const restore = this.modalOpen() || this.lastBarFocus?.closest("au-sidebar");
			if (this.modalOpen()) {
				this.closeDrawer("resize");
			}
			this.wide.set(event.matches);
			if (restore && !this.focusAfterRender) {
				this.focusAfterRender = "navigation";
			}
		};
		media.addEventListener("change", onResize);
		const header = this.topBar().header().nativeElement;
		const actions = this.topBar().actionRow().nativeElement;
		const measure = (): void => {
			this.chromeHeight.set(header.offsetHeight);
			this.actionsHeight.set(actions.offsetHeight);
		};
		const observer = new ResizeObserver(measure);
		observer.observe(header);
		observer.observe(actions);
		measure();
		this.destroyRef.onDestroy(() => {
			observer.disconnect();
			media.removeEventListener("change", onResize);
		});
	}

	private restoreFocus(): void {
		const next = this.focusAfterRender;
		this.focusAfterRender = undefined;
		if (next === "page" || next === "visible-page") {
			const main = this.main().nativeElement;
			const heading = Array.from(main.querySelectorAll<HTMLElement>("h1")).find((candidate) =>
				candidate.getClientRects().length > 0 && !candidate.closest("[hidden], [inert], [aria-hidden='true']"),
			);
			if (heading && !heading.hasAttribute("tabindex")) {
				heading.setAttribute("tabindex", "-1");
				heading.addEventListener("blur", () => heading.removeAttribute("tabindex"), { once: true });
			}
			heading?.focus({ preventScroll: true });
			if (this.document.activeElement !== heading) {
				main.focus({ preventScroll: true });
			}
			if (next === "visible-page") {
				const focused = this.document.activeElement?.getBoundingClientRect();
				const offset = this.stickyOffset();
				if (focused && this.window && (focused.top < offset || focused.top >= this.window.innerHeight)) {
					this.window.scrollBy({ top: focused.top - offset, behavior: "instant" });
				}
			}
			return;
		}

		const lostBarFocus = this.lastBarFocus && (!this.lastBarFocus.isConnected || this.lastBarFocus.getClientRects().length === 0);
		if (next === "navigation" || lostBarFocus) {
			const fallback = this.modalOpen() ? this.drawer()?.nativeElement.querySelector("button") : this.navigationTrigger();
			fallback?.focus({ preventScroll: true });
		}
	}

	private stickyOffset(): number {
		const topBar = this.topBar();
		const actions = this.actionBar() === "sticky" ? topBar.actionRow().nativeElement.offsetHeight : 0;
		return topBar.header().nativeElement.offsetHeight + actions;
	}
}
