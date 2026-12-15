import { Routes } from "@angular/router";
import { AppShellRouteData } from "auroras-ui";

export const routes: Routes = [
	{ path: "", pathMatch: "full", redirectTo: "kitchen" },
	{
		path: "kitchen",
		title: "Component kitchen | AurorasUI",
		data: { appShell: { sectionId: "kitchen" } satisfies AppShellRouteData },
		loadComponent: () => import("./kitchen/kitchen").then(({ KitchenPage }) => KitchenPage),
	},
];
