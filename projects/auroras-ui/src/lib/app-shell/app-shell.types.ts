import { TemplateRef } from "@angular/core";
import { UrlTree } from "@angular/router";

export type AppShellRoute = string | UrlTree;

export type AppShellActionBar = "standard" | "sticky" | "hidden";

export interface AppShellRouteData {
	sectionId?: string;
	actionBar?: AppShellActionBar;
	showBack?: boolean;
	/** A destination link. Use a UrlTree when the destination includes list filters or pagination. */
	returnTo?: AppShellRoute | null;
}

export interface AppShellAccount {
	name: string;
	detail?: string;
}

export interface AppShellContext {
	id: string;
	/** Change for each capability request, including when revisiting a context. */
	requestId: string;
}

export interface AppShellCapabilities {
	contextId: string;
	requestId: string;
	values: readonly string[];
}

interface AppShellItemBase {
	id: string;
	label: string;
	/** Supply decorative, non-interactive content. */
	icon?: TemplateRef<unknown>;
	capability?: string;
	unavailable?: boolean;
}

export type AppShellItem = AppShellItemBase & (
	| { kind: "route"; route: AppShellRoute; sectionId?: string }
	| { kind: "url"; href: string; target?: string; rel?: string }
	| { kind: "command" }
);

export interface AppShellGroup {
	id: string;
	label: string;
	items: readonly AppShellItem[];
}
