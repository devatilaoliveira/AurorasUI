import { NgTemplateOutlet } from "@angular/common";
import { Component, input, output } from "@angular/core";
import { ButtonComponent } from "../button/button";
import { AppShellGroup, AppShellItem } from "./app-shell.types";

@Component({
	selector: "au-sidebar",
	imports: [ButtonComponent, NgTemplateOutlet],
	templateUrl: "./sidebar.html",
	styleUrl: "./sidebar.css",
})
export class SidebarComponent {
	readonly groups = input.required<readonly AppShellGroup[]>();
	readonly bottomGroup = input<AppShellGroup | null>(null);
	readonly sectionId = input<string>();
	readonly currentItemId = input<string>();
	readonly groupIdPrefix = input.required<string>();
	readonly dismissRequested = output<void>();
	readonly itemActivated = output<{ item: AppShellItem; event: MouseEvent }>();

	protected groupHeadingId(id: string): string {
		return `${this.groupIdPrefix()}-group-${encodeURIComponent(id)}`;
	}
}
