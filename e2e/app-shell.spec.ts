import { expect, test } from "@playwright/test";

test("the desktop drawer opens over the Kitchen without moving the page", async ({ page }) => {
	await page.setViewportSize({ width: 1200, height: 800 });
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.goto("/");
	await expect(page).toHaveURL(/\/kitchen$/);
	const main = page.locator("main");
	const heading = main.locator("h1");
	const trigger = page.getByRole("button", { name: "Show navigation" });
	const drawer = page.getByRole("dialog", { name: "Navigation" });
	const link = drawer.getByRole("link", { name: "Component kitchen" });
	await expect(main).toHaveCount(1);
	await expect(drawer).toBeHidden();
	await expect(trigger).toHaveAttribute("aria-expanded", "false");

	await page.keyboard.press("Tab");
	await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
	await page.keyboard.press("Enter");
	await expect(main).toBeFocused();

	const mainBefore = await main.boundingBox();
	const headingBefore = await heading.boundingBox();
	await trigger.click();
	const close = drawer.getByRole("button", { name: "Hide navigation" });
	await expect(close).toBeFocused();
	await expect(link).toHaveAttribute("aria-current", "page");
	await expect(link).toHaveText("Component kitchen");
	expect(await main.boundingBox()).toEqual(mainBefore);
	expect(await heading.boundingBox()).toEqual(headingBefore);
	await close.click();
	await expect(drawer).toBeHidden();
	await expect(trigger).toBeFocused();
	expect(await main.boundingBox()).toEqual(mainBefore);
	expect(await heading.boundingBox()).toEqual(headingBefore);

	await main.getByRole("checkbox", { name: "Dark mode" }).check();
	await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
	const bar = page.getByRole("banner");
	await expect(bar).toHaveCSS("background-color", "rgb(0, 0, 0)");
	await expect(bar).toHaveCSS("border-bottom-width", "1px");
	await expect(bar).toHaveCSS("border-bottom-color", "rgb(58, 56, 63)");
	await expect(trigger).toHaveCSS("color", "rgb(255, 255, 255)");

	await trigger.click();
	await page.mouse.move(900, 400);
	await expect(drawer).toHaveCSS("background-color", "rgb(0, 0, 0)");
	await expect(drawer).toHaveCSS("border-right-width", "1px");
	await expect(drawer).toHaveCSS("border-right-color", "rgb(58, 56, 63)");
	await expect(close).toHaveCSS("color", "rgb(255, 255, 255)");
	await expect(close).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
	await expect(link).toHaveCSS("color", "rgb(255, 255, 255)");
	const currentRow = drawer.getByRole("listitem").filter({
		has: page.getByRole("link", { name: "Component kitchen" }),
	});
	await expect(currentRow).toHaveCSS("background-color", "rgb(42, 41, 47)");
});

test("the narrow drawer traps focus, preserves scroll, and dismisses from Escape, backdrop and the current link", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 640 });
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.goto("/kitchen/buttons");
	const trigger = page.getByRole("button", { name: "Show navigation" });
	const drawer = page.getByRole("dialog", { name: "Navigation" });
	const close = drawer.getByRole("button", { name: "Hide navigation" });
	const currentLink = drawer.getByRole("link", { name: "Component kitchen" });
	await expect(drawer).toBeHidden();
	await page.evaluate(() => window.scrollTo(0, 330));
	await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(330);
	const pageWidth = await page.getByRole("main").evaluate((main) => main.getBoundingClientRect().width);
	await trigger.press("Enter");
	await expect(close).toBeFocused();
	expect(await page.locator("main").evaluate((main) => main.getBoundingClientRect().width)).toBe(pageWidth);
	await expect(currentLink).toHaveText("Component kitchen");
	await page.keyboard.press("Shift+Tab");
	await expect(currentLink).toBeFocused();
	await page.keyboard.press("Tab");
	await expect(close).toBeFocused();

	await page.mouse.move(380, 300);
	await page.mouse.wheel(0, 500);
	await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(330);
	await page.keyboard.press("Escape");
	await expect(drawer).toBeHidden();
	await expect(trigger).toBeFocused();
	await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(330);

	await trigger.click();
	await page.mouse.click(380, 300);
	await expect(drawer).toBeHidden();
	await trigger.click();
	await currentLink.click();
	await expect(drawer).toBeHidden();
	await expect(page).toHaveURL(/\/kitchen$/);

	await trigger.click();
	await page.setViewportSize({ width: 1200, height: 800 });
	await expect(drawer).toBeVisible();
	await expect(close).toBeFocused();
	await page.keyboard.press("Escape");
	await expect(drawer).toBeHidden();
	await expect(trigger).toBeFocused();
	await expect.poll(() => page.evaluate(() => document.documentElement.style.overflow)).toBe("");
});

test.describe("touch layout", () => {
	test.use({ hasTouch: true, viewport: { width: 360, height: 500 } });

	test("shows labeled destinations and releases the drawer after repeated touch activation", async ({ page }) => {
		await page.goto("/kitchen");
		const trigger = page.getByRole("button", { name: "Show navigation" });
		const drawer = page.getByRole("dialog", { name: "Navigation" });
		const close = drawer.getByRole("button", { name: "Hide navigation" });
		const link = drawer.getByRole("link", { name: "Component kitchen" });

		await trigger.tap();
		await expect(link).toHaveText("Component kitchen");
		await close.tap();
		await trigger.tap();
		await link.tap();
		await expect(drawer).toBeHidden();
		await expect(trigger).toHaveAttribute("aria-expanded", "false");
		await expect.poll(() => page.evaluate(() => document.documentElement.style.overflow)).toBe("");
	});
});
