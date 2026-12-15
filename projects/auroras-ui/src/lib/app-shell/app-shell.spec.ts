import { Location } from "@angular/common";
import { Component, signal } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideRouter, Router, RouterOutlet, Routes } from "@angular/router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppShellComponent } from "./app-shell";
import { AppShellCapabilities, AppShellContext, AppShellGroup, AppShellItem, AppShellRouteData } from "./app-shell.types";

@Component({ selector: "au-test-page", template: "<h1>Test page</h1>" })
class TestPageComponent {}

const routes: Routes = [
	{ path: "", pathMatch: "full", redirectTo: "reports" },
	{
		path: "reports",
		title: "Reports",
		data: { appShell: { sectionId: "reports", actionBar: "standard" } satisfies AppShellRouteData },
		children: [
			{ path: "", component: TestPageComponent },
			{
				path: "detail",
				component: TestPageComponent,
				data: { appShell: { actionBar: "sticky", showBack: true, returnTo: "/reports?filter=open&page=2" } satisfies AppShellRouteData },
			},
		],
	},
	{ path: "history", component: TestPageComponent, data: { appShell: { showBack: true } satisfies AppShellRouteData } },
	{ path: "quiet", component: TestPageComponent, data: { appShell: { actionBar: "hidden" } satisfies AppShellRouteData } },
];

@Component({
	selector: "au-test-host",
	imports: [AppShellComponent, RouterOutlet],
	template: `
		<au-app-shell
			brand="Test library"
			fallbackRoute="/reports"
			[groups]="groups"
			[actions]="actions"
			[bottomGroup]="bottom"
			[context]="context()"
			[capabilities]="capabilities()"
			(actionActivated)="lastAction = $event"
		>
			<router-outlet />
		</au-app-shell>
	`,
})
class TestHostComponent {
	readonly context = signal<AppShellContext | null>(null);
	readonly capabilities = signal<AppShellCapabilities | null>(null);
	readonly groups: readonly AppShellGroup[] = [
		{
			id: "reports", label: "Reporting", items: [
				{ id: "reports", kind: "route", route: "/reports?filter=open#report", label: "Reports", sectionId: "reports" },
				{ id: "duplicate", kind: "route", route: "/reports", label: "All reports" },
			],
		},
		{ id: "private", label: "Private", items: [{ id: "records", kind: "url", href: "/records", label: "Records", capability: "read" }] },
	];
	readonly actions: readonly AppShellItem[] = [
		{ id: "help", kind: "url", href: "https://example.com/help", label: "Help" },
		{ id: "create", kind: "command", label: "Create", capability: "create" },
	];
	readonly bottom: AppShellGroup = {
		id: "account", label: "Account", items: [{ id: "sign-out", kind: "command", label: "Sign out" }],
	};
	lastAction = "";
}

describe("AppShell", () => {
	let fixture: ComponentFixture<TestHostComponent>;
	let router: Router;
	let root: HTMLElement;

	beforeEach(async () => {
		vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
		vi.stubGlobal("ResizeObserver", class {
			observe(): void { /* jsdom does not measure rendered layout. */ }
			disconnect(): void { /* There is no observer to disconnect. */ }
		});
		await TestBed.configureTestingModule({ imports: [TestHostComponent], providers: [provideRouter(routes)] }).compileComponents();
		fixture = TestBed.createComponent(TestHostComponent);
		router = TestBed.inject(Router);
		root = fixture.nativeElement as HTMLElement;
		fixture.detectChanges();
	});

	afterEach(() => {
		fixture.destroy();
		vi.unstubAllGlobals();
	});

	async function navigate(url: string): Promise<void> {
		await router.navigateByUrl(url);
		fixture.detectChanges();
		await fixture.whenStable();
	}

	it("retains one shell across redirect and detail navigation, with a single current link", async () => {
		const main = root.querySelector("main");
		await navigate("/");
		expect(router.url).toBe("/reports");
		const current = root.querySelectorAll("nav a[aria-current='page']");
		expect(current).toHaveLength(1);
		expect(current[0].getAttribute("href")).toBe("/reports?filter=open#report");

		await navigate("/reports/detail");
		expect(root.querySelector("main")).toBe(main);
		expect(root.querySelector("nav .selected a")?.getAttribute("aria-label")).toBe("Reports");
		expect(root.querySelector("nav [aria-current]")).toBeNull();
		expect(root.querySelector(".action-row")?.classList.contains("sticky")).toBe(true);
		expect(root.querySelector(".action-row a[href^='/reports']")?.getAttribute("href")).toBe("/reports?filter=open&page=2");

		await navigate("/quiet");
		expect(root.querySelector(".action-row")?.hasAttribute("hidden")).toBe(true);
		expect(root.querySelector("header button[aria-controls='au-shell-navigation']")).toBeTruthy();
	});

	it("uses the safe route when a direct arrival has no known predecessor", async () => {
		await navigate("/history");
		root.querySelector<HTMLButtonElement>(".action-row button")?.click();
		await fixture.whenStable();
		expect(router.url).toBe("/reports");
	});

	it("accepts one Back activation while the browser is traversing history", async () => {
		await navigate("/reports");
		await navigate("/history");
		const location = TestBed.inject(Location);
		const back = vi.spyOn(location, "back").mockImplementation(() => undefined);
		const button = root.querySelector<HTMLButtonElement>(".action-row button");
		button?.click();
		button?.click();
		fixture.detectChanges();
		expect(back).toHaveBeenCalledTimes(1);
		expect(button?.getAttribute("aria-disabled")).toBe("true");
		expect(root.querySelector(".action-row button")).toBe(button);
	});

	it("updates both bars and ignores stale permissions even after the active response arrives", async () => {
		await navigate("/reports");
		const host = fixture.componentInstance;
		const query = (): { privateGroup: boolean; create: HTMLButtonElement | undefined } => ({
			privateGroup: root.querySelector("#au-shell-navigation-group-private") !== null,
			create: Array.from(root.querySelectorAll<HTMLButtonElement>(".action-row button")).find((button) => button.textContent?.trim() === "Create"),
		});
		host.context.set({ id: "a", requestId: "1" });
		host.capabilities.set({ contextId: "a", requestId: "1", values: ["read", "create"] });
		fixture.detectChanges();
		expect(query().privateGroup).toBe(true);
		query().create?.click();
		expect(host.lastAction).toBe("create");

		host.context.set({ id: "b", requestId: "2" });
		fixture.detectChanges();
		expect(query()).toEqual({ privateGroup: false, create: undefined });
		host.context.set({ id: "a", requestId: "3" });
		host.capabilities.set({ contextId: "a", requestId: "1", values: ["read", "create"] });
		fixture.detectChanges();
		expect(query()).toEqual({ privateGroup: false, create: undefined });

		host.capabilities.set({ contextId: "a", requestId: "3", values: ["read"] });
		fixture.detectChanges();
		host.capabilities.set({ contextId: "b", requestId: "2", values: ["create"] });
		fixture.detectChanges();
		expect(query()).toEqual({ privateGroup: true, create: undefined });
		expect(root.querySelector<HTMLButtonElement>(".sidebar-footer button")?.getAttribute("aria-label")).toBe("Sign out");
	});
});
