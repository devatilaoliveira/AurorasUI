import { Location, PlatformLocation } from "@angular/common";
import { Navigation, NavigationStart } from "@angular/router";

const stateKey = "aurorasUiAppShell";

interface ShellHistoryEntry {
	url: string;
	hasPredecessor: boolean;
}

export class ShellHistory {
	private started = false;
	private pending?: {
		id: number;
		url: string;
		path: string;
		entry: ShellHistoryEntry | undefined;
		popState: boolean;
		replace: boolean;
		skip: boolean;
	};

	constructor(private readonly platform: PlatformLocation, private readonly location: Location) {}

	get canGoBack(): boolean {
		return this.readEntry()?.hasPredecessor ?? false;
	}

	start(event: NavigationStart, navigation: Navigation | null): void {
		this.pending = {
			id: event.id,
			url: this.platform.href,
			path: this.location.path(),
			entry: this.readEntry(),
			popState: event.navigationTrigger === "popstate" || event.navigationTrigger === "hashchange",
			replace: navigation?.extras.replaceUrl === true,
			skip: navigation?.extras.skipLocationChange === true,
		};
	}

	complete(id: number): void {
		const url = this.platform.href;
		const pending = this.pending?.id === id ? this.pending : undefined;
		this.pending = undefined;
		if (pending?.skip && this.started) {
			return;
		}

		// Angular replaces an entry when its current normalized path equals the destination.
		const pushed = this.started && pending && !pending.popState && !pending.replace &&
			pending.url !== url && pending.path !== this.location.path(true);
		const hasPredecessor = pending
			? (pushed ? pending.entry !== undefined : pending.entry?.hasPredecessor ?? false)
			: this.readEntry()?.hasPredecessor ?? false;
		this.started = true;
		this.writeEntry({ url, hasPredecessor });
	}

	cancel(id: number): void {
		const pending = this.pending;
		if (pending?.id === id) {
			this.pending = undefined;
			if (!pending.popState && pending.entry && pending.url === this.platform.href) {
				this.writeEntry(pending.entry);
			}
		}
	}

	private writeEntry(entry: ShellHistoryEntry): void {
		// Keep Angular's navigation ID and state supplied by the consuming application.
		const state = this.platform.getState();
		this.platform.replaceState({ ...(typeof state === "object" ? state : {}), [stateKey]: entry }, "", this.platform.href);
	}

	private readEntry(): ShellHistoryEntry | undefined {
		const state = this.platform.getState();
		if (!state || typeof state !== "object" || !(stateKey in state)) {
			return undefined;
		}
		const entry = state[stateKey] as Partial<ShellHistoryEntry> | undefined;
		return entry?.url === this.platform.href && typeof entry.hasPredecessor === "boolean"
			? { url: entry.url, hasPredecessor: entry.hasPredecessor }
			: undefined;
	}
}
