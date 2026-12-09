import { defineConfig, devices } from "@playwright/test";

const isCI = Boolean(process.env.CI);

export default defineConfig({
	testDir: "./e2e",
	fullyParallel: true,
	forbidOnly: isCI,
	retries: isCI ? 2 : 0,
	workers: isCI ? 1 : undefined,
	reporter: "html",
	use: {
		baseURL: "http://127.0.0.1:4200",
		trace: "retain-on-failure",
		screenshot: "only-on-failure",
		video: "retain-on-failure"
	},
	projects: [
		{
			name: "chromium",
			use: { ...devices["Desktop Chrome"] }
		}
	],
	webServer: {
		command: "npm run start -- --host 127.0.0.1",
		url: "http://127.0.0.1:4200",
		reuseExistingServer: !isCI,
		timeout: 120_000
	}
});
