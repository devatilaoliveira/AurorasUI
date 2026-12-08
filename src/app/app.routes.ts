import { Routes } from "@angular/router";

export const routes: Routes = [
	{ path: "", pathMatch: "full", redirectTo: "kitchen" },
	{
		path: "kitchen",
		loadComponent: () => import("./kitchen/kitchen").then(({ KitchenPage }) => KitchenPage),
	},
];
