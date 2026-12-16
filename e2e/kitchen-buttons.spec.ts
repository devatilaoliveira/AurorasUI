import { expect, test } from "@playwright/test";

test("configures one button and resets the preview on a narrow screen", async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 640 });
	await page.goto("/kitchen");
	await expect(page.getByRole("checkbox", { name: "Dark mode" })).toBeChecked();
	await page.getByRole("link", { name: "Buttons" }).click();
	await expect(page).toHaveURL(/\/kitchen\/buttons$/);
	await expect(page.getByRole("checkbox", { name: "Dark mode" })).toBeChecked();
	const preview = page.getByRole("region", { name: "Preview" });
	const button = preview.getByRole("button");
	const label = "Save changes to notification preferences";
	const initialHeight = await button.evaluate((element) => element.getBoundingClientRect().height);

	await page.getByRole("radio", { name: "Large" }).check();
	await page.getByRole("radio", { name: "Outlined" }).check();
	await page.getByRole("radio", { name: "Accent" }).check();
	await page.getByRole("checkbox", { name: "Leading icon" }).check();
	await page.getByRole("checkbox", { name: "Trailing icon" }).check();
	await page.getByRole("checkbox", { name: "Narrow preview" }).check();
	await page.getByRole("textbox", { name: "Label" }).fill(label);

	await expect(button).toHaveCount(1);
	await expect(button).toHaveAccessibleName(label);
	await expect(button).toContainClass("au-button-control--variant-outlined au-button-control--tone-accent au-button-control--size-l");
	await expect(button.locator("svg")).toHaveCount(2);
	expect(await button.evaluate((element) => element.getBoundingClientRect().height)).toBeGreaterThan(initialHeight);
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
	await page.getByRole("checkbox", { name: "Dark mode" }).uncheck();
	await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
	await expect(button).toHaveAccessibleName(label);
	await button.press("Space");
	await expect(preview.getByRole("status")).toHaveText("Action activated 1 time(s).");

	await page.getByRole("button", { name: "Reset" }).click();
	await expect(button).toHaveAccessibleName("Save changes");
	await expect(page.getByRole("radio", { name: "Medium" })).toBeChecked();
	await expect(button.locator("svg")).toHaveCount(0);
});

test("supports native links and guards unavailable links and form submissions", async ({ page }) => {
	await page.goto("/kitchen/buttons");
	const preview = page.getByRole("region", { name: "Preview" });
	await page.getByRole("radio", { name: "Link", exact: true }).check();
	const link = preview.getByRole("link");
	await expect(link).toHaveAttribute("href", "/kitchen");

	const unavailable = page.getByRole("checkbox", { name: "Disabled", exact: true });
	await unavailable.check();
	await expect(link).toHaveAttribute("aria-disabled", "true");
	await expect(link).not.toHaveAttribute("href");
	await link.press("Enter");
	await expect(link).toBeFocused();
	await expect(page).toHaveURL(/\/kitchen\/buttons$/);
	await unavailable.uncheck();

	await page.getByRole("radio", { name: /Jump to controls/ }).check();
	await expect(link).toHaveAttribute("href", "kitchen/buttons#button-controls");
	await link.press("Enter");
	await expect(page).toHaveURL(/\/kitchen\/buttons#button-controls$/);

	await page.getByRole("radio", { name: "Form submit" }).check();
	const field = preview.getByRole("textbox");
	const button = preview.getByRole("button");
	await expect(button).toHaveAttribute("aria-disabled", "true");
	await field.press("Enter");
	await expect(preview.getByRole("status")).toBeEmpty();

	await page.getByRole("checkbox", { name: "Form prerequisite missing" }).uncheck();
	await field.press("Enter");
	await expect(preview.getByRole("status")).toHaveText("Saving changes…");
	await expect(button).toHaveAttribute("aria-disabled", "true");
	await expect(button).toHaveAccessibleName("Save changes");
	await field.press("Enter");
	await expect(preview.getByRole("status")).toHaveText("Changes saved.");
	await expect(button).not.toHaveAttribute("aria-disabled");
});

test("keeps the preview focused and blocks mouse and keyboard activation through both unavailable states", async ({ page }) => {
	await page.goto("/kitchen/buttons");
	await page.getByRole("radio", { name: "Warning" }).check();
	const preview = page.getByRole("region", { name: "Preview" });
	const button = preview.getByRole("button", { name: "Save changes" });
	const disabled = page.getByRole("checkbox", { name: "Disabled", exact: true });
	const progress = page.getByRole("checkbox", { name: "In progress" });
	const dimensions = await button.evaluate((element) => {
		const { width, height } = element.getBoundingClientRect();
		return { width, height };
	});
	await button.focus();

	// Toggle without transferring focus, as when availability changes elsewhere in the application.
	await disabled.evaluate((element: HTMLInputElement) => element.click());
	await expect(button).toBeFocused();
	await expect(button).toHaveAttribute("aria-disabled", "true");
	await expect(button).toHaveCSS("cursor", "not-allowed");
	await expect(button).not.toHaveCSS("background-color", "rgb(139, 0, 0)");
	await button.press("Enter");
	await button.click({ force: true });
	await expect(preview.getByRole("status")).toBeEmpty();

	await progress.evaluate((element: HTMLInputElement) => element.click());
	await expect(button).toBeFocused();
	await expect(button).toHaveAttribute("aria-disabled", "true");
	await expect(button).toHaveCSS("cursor", "progress");
	await expect(button.locator("svg[aria-hidden='true']")).toBeVisible();
	expect(await button.evaluate((element) => {
		const { width, height } = element.getBoundingClientRect();
		return { width, height };
	})).toEqual(dimensions);
	await button.press("Space");
	await button.click({ force: true });
	await expect(preview.getByRole("status")).toHaveText("In progress…");

	await progress.evaluate((element: HTMLInputElement) => element.click());
	await expect(button).toHaveCSS("cursor", "not-allowed");
	await expect(button.locator("svg")).toHaveCount(0);
	await disabled.evaluate((element: HTMLInputElement) => element.click());
	await expect(button).toBeFocused();
	await expect(button).not.toHaveAttribute("aria-disabled");
	await button.press("Enter");
	await expect(preview.getByRole("status")).toHaveText("Action activated 1 time(s).");
});

test("switches directly between the enabled label, disabled colors and spinner in dark mode", async ({ page }) => {
	await page.goto("/kitchen/buttons");
	await page.getByRole("checkbox", { name: "Dark mode" }).check();
	const preview = page.getByRole("region", { name: "Preview" });
	const button = preview.getByRole("button", { name: "Save changes" });
	const label = button.getByText("Save changes");
	const spinner = button.locator("svg");
	const enabledFill = "rgb(99, 166, 233)";
	const muted = "rgb(158, 157, 163)";
	const disabled = page.getByRole("checkbox", { name: "Disabled", exact: true });
	const progress = page.getByRole("checkbox", { name: "In progress" });

	await expect(button).toHaveCSS("background-color", enabledFill);
	await expect(label).toHaveCSS("color", "rgb(0, 0, 0)");
	await disabled.check();
	await expect(button).not.toHaveCSS("background-color", enabledFill);
	await expect(label).toHaveCSS("color", muted);
	await expect(label).toBeVisible();
	const disabledFill = await button.evaluate((element) => getComputedStyle(element).backgroundColor);
	await disabled.uncheck();
	await expect(button).toHaveCSS("background-color", enabledFill);

	await progress.check();
	await expect(label).toBeHidden();
	await expect(spinner).toBeVisible();
	await expect(spinner).toHaveCSS("color", muted);
	await expect(button).toHaveCSS("background-color", disabledFill);
	await expect(button).toHaveCSS("transition-duration", "0s");
	await progress.uncheck();
	await expect(spinner).toHaveCount(0);
	await expect(label).toBeVisible();
	await expect(label).toHaveCSS("color", "rgb(0, 0, 0)");
});

test("uses RedSun's destructive red for warning buttons in both themes", async ({ page }) => {
	await page.goto("/kitchen/buttons");
	await page.getByRole("checkbox", { name: "Dark mode" }).uncheck();
	await page.getByRole("radio", { name: "Warning" }).check();
	const button = page.getByRole("region", { name: "Preview" }).getByRole("button");
	await expect(button).toHaveCSS("background-color", "rgb(139, 0, 0)");
	await expect(button).toHaveCSS("color", "rgb(255, 255, 255)");
	await page.getByRole("checkbox", { name: "Dark mode" }).check();
	await expect(button).toHaveCSS("background-color", "rgb(139, 0, 0)");
	await expect(button).toHaveCSS("color", "rgb(255, 255, 255)");

	await page.getByRole("radio", { name: /^text$/i }).check();
	await expect(button).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
	await expect(button).not.toHaveCSS("color", "rgb(139, 0, 0)");
});
