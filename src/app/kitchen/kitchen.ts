import { Component, DOCUMENT, inject, signal } from "@angular/core";
import { RouterLink, RouterOutlet } from "@angular/router";
import { Theme } from "auroras-ui";

@Component({
	imports: [RouterOutlet],
	selector: "app-kitchen",
	styleUrl: "./kitchen.css",
	templateUrl: "./kitchen.html",
})
export class KitchenPage {
	private readonly document = inject(DOCUMENT);
	protected readonly darkMode = signal(this.document.documentElement.dataset["theme"] === Theme.Dark);

	protected setDarkMode(enabled: boolean): void {
		this.darkMode.set(enabled);
		this.document.documentElement.dataset["theme"] = enabled ? Theme.Dark : Theme.Light;
	}
}

@Component({
	imports: [RouterLink],
	template: `
		<h1>Component kitchen</h1>
		<ul class="component-list">
			<li>
				<a routerLink="buttons">
					<strong>Buttons</strong>
					<span>Configure an action, navigation link, or form submit button.</span>
					<span class="arrow" aria-hidden="true">→</span>
				</a>
			</li>
		</ul>
	`,
	styleUrl: "./kitchen-index.css",
})
export class KitchenIndexPage {}
