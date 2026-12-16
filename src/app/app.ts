import { Component, computed, TemplateRef, viewChild } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { LucideLayoutGrid } from "@lucide/angular";
import { AppShellComponent, AppShellGroup } from "auroras-ui";

@Component({
	imports: [AppShellComponent, RouterOutlet, LucideLayoutGrid],
	selector: "app-root",
	styleUrl: "./app.css",
	templateUrl: "./app.html",
})
export class App {
	private readonly kitchenIcon = viewChild<TemplateRef<unknown>>("kitchenIcon");
	protected readonly brandIconTemplate = viewChild<TemplateRef<unknown>>("aurorasBrandIcon");
	protected readonly groups = computed<readonly AppShellGroup[]>(() => [{
		id: "library",
		label: "Library",
		items: [{
			id: "kitchen",
			kind: "route",
			label: "Component kitchen",
			route: "/kitchen",
			sectionId: "kitchen",
			icon: this.kitchenIcon(),
		}],
	}]);
}
