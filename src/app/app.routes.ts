import { Routes } from "@angular/router";
import { AppShellRouteData } from "auroras-ui";

export const routes: Routes = [
	{ path: "", pathMatch: "full", redirectTo: "kitchen" },
	{
		path: "kitchen",
		title: "Component kitchen | AurorasUI",
		data: { appShell: { sectionId: "kitchen" } satisfies AppShellRouteData },
		loadComponent: () => import("./kitchen/kitchen").then(({ KitchenPage }) => KitchenPage),
		children: [
			{
				path: "",
				pathMatch: "full",
				loadComponent: () => import("./kitchen/kitchen").then(({ KitchenIndexPage }) => KitchenIndexPage),
			},
			{
				path: "buttons",
				title: "Buttons | AurorasUI kitchen",
				loadComponent: () => import("./kitchen/kitchen-buttons").then(({ KitchenButtonsPage }) => KitchenButtonsPage),
			},
		],
	},
];
