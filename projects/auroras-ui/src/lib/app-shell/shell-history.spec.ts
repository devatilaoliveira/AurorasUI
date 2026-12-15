import { Location, PathLocationStrategy } from "@angular/common";
import { MockPlatformLocation } from "@angular/common/testing";
import { Navigation, NavigationStart } from "@angular/router";
import { describe, expect, it } from "vitest";
import { ShellHistory } from "./shell-history";

function initialize(path = "/list"): { platform: MockPlatformLocation; location: Location; history: ShellHistory } {
	const platform = new MockPlatformLocation({ startUrl: "https://example.com/external" });
	platform.pushState({ navigationId: 1 }, "", path);
	const location = new Location(new PathLocationStrategy(platform, "/"));
	const history = new ShellHistory(platform, location);
	history.complete(1);
	return { platform, location, history };
}

describe("ShellHistory", () => {
	it("preserves predecessor information through pushes, replacements, and reloads", () => {
		const { platform, location, history } = initialize();
		expect(history.canGoBack).toBe(false);
		history.start(new NavigationStart(2, "/detail"), null);
		platform.pushState({ navigationId: 2, filter: "open" }, "", "/detail");
		history.complete(2);
		expect(history.canGoBack).toBe(true);
		expect(platform.getState()).toMatchObject({ navigationId: 2, filter: "open" });

		history.start(new NavigationStart(3, "/list"), { extras: { replaceUrl: true } } as Navigation);
		platform.replaceState({ navigationId: 3 }, "", "/list");
		history.complete(3);
		expect(new ShellHistory(platform, location).canGoBack).toBe(true);

		// Angular can skip a browser traversal between two adjacent entries with the same URL.
		platform.back();
		expect(history.canGoBack).toBe(false);
		platform.forward();
		expect(history.canGoBack).toBe(true);
	});

	it("keeps direct-entry provenance when the router replaces the page to remove a fragment", () => {
		const { platform, history } = initialize("/list#top");
		history.start(new NavigationStart(2, "/list"), null);
		platform.replaceState({ navigationId: 2 }, "", "/list");
		history.complete(2);
		expect(history.canGoBack).toBe(false);
	});

	it("uses the current browser entry when a guard redirects a history traversal", () => {
		const { platform, history } = initialize();
		history.start(new NavigationStart(2, "/detail"), null);
		platform.pushState({ navigationId: 2 }, "", "/detail");
		history.complete(2);

		platform.back();
		history.start(new NavigationStart(3, "/list", "popstate"), null);
		history.cancel(3);
		history.start(new NavigationStart(4, "/index"), { extras: { replaceUrl: true } } as Navigation);
		platform.replaceState({ navigationId: 4 }, "", "/index");
		history.complete(4);
		expect(history.canGoBack).toBe(false);
	});
});
