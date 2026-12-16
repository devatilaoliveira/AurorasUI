import { NgTemplateOutlet } from "@angular/common";
import { Component, ElementRef, input, output, TemplateRef, viewChild } from "@angular/core";
import { ButtonComponent } from "../button/button";
import { AppShellAccount, AppShellActionBar, AppShellItem, AppShellRoute } from "./app-shell.types";

@Component({
	selector: "au-top-bar",
	imports: [ButtonComponent, NgTemplateOutlet],
	templateUrl: "./top-bar.html",
	styleUrl: "./top-bar.css",
})
export class TopBarComponent {
	readonly brand = input.required<string>();
	readonly brandIconTemplate = input<TemplateRef<unknown> | null>(null);
	readonly account = input<AppShellAccount | null>(null);
	readonly actions = input.required<readonly AppShellItem[]>();
	readonly actionBar = input.required<AppShellActionBar>();
	readonly back = input<AppShellRoute | null>();
	readonly backPending = input(false);
	readonly navigationId = input.required<string>();
	readonly navigationOpen = input.required<boolean>();
	readonly navigationRequested = output<void>();
	readonly backRequested = output<void>();
	readonly itemActivated = output<AppShellItem>();
	readonly header = viewChild.required<ElementRef<HTMLElement>>("header");
	readonly actionRow = viewChild.required<ElementRef<HTMLElement>>("actionRow");
}
