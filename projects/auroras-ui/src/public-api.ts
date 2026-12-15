/*
 * Public API Surface of auroras-ui
 */

export { ButtonComponent, ButtonComponent as AuroraButtonComponent } from "./lib/button/button";
export type { ButtonVariant } from "./lib/button/button.types";
export { AppShellComponent } from "./lib/app-shell/app-shell";
export type {
	AppShellAccount, AppShellActionBar, AppShellCapabilities, AppShellContext,
	AppShellGroup, AppShellItem, AppShellRoute, AppShellRouteData,
} from "./lib/app-shell/app-shell.types";
export { Size, Theme, Tone } from "./lib/ui-contract";
