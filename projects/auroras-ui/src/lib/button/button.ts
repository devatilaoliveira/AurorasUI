import { NgTemplateOutlet } from "@angular/common";
import {
	afterRenderEffect,
	booleanAttribute,
	Component,
	Input,
	signal,
	TemplateRef,
} from "@angular/core";
import { Params, QueryParamsHandling, RouterLink, UrlTree } from "@angular/router";
import { Size, Tone } from "../ui-contract";
import { ButtonVariant } from "./button.types";

@Component({
	imports: [NgTemplateOutlet, RouterLink],
	selector: "au-button",
	standalone: true,
	templateUrl: "./button.html",
	styleUrl: "./button.css",
})
export class ButtonComponent {
	@Input() as: "button" | "a" = "button";
	@Input() variant: ButtonVariant = "solid";
	// Accept the enum's exact string values in Angular templates, including static attributes.
	@Input({ transform: (value: `${Tone}`) => value as Tone })
	tone: Tone = Tone.Primary;
	@Input({ transform: (value: `${Size}`) => value as Size })
	size: Size = Size.Medium;
	@Input() type: "button" | "submit" | "reset" = "button";

	// Link mode delegates Angular navigation to RouterLink on the native anchor.
	@Input() href: string | null = null;
	@Input() route: string | readonly (string | number | object)[] | UrlTree | null = null;
	@Input() queryParams: Params | null = null;
	@Input() fragment: string | undefined;
	@Input() queryParamsHandling: QueryParamsHandling | null = null;
	@Input({ transform: booleanAttribute }) preserveFragment = false;
	@Input({ transform: booleanAttribute }) skipLocationChange = false;
	@Input({ transform: booleanAttribute }) replaceUrl = false;
	@Input() target: string | undefined;
	@Input() rel: string | null = null;
	@Input() download: string | boolean | null = null;
	@Input() hrefLang: string | null = null;
	@Input() referrerPolicy: string | null = null;
	@Input() linkTabIndex: -1 | 0 | null = null;

	@Input({ transform: booleanAttribute })
	set unavailable(value: boolean) {
		this.unavailableInput.set(value);
	}

	get unavailable(): boolean {
		return this.unavailableInput();
	}

	/**
	 * Projected content and all three template inputs must contain non-interactive
	 * content only: no links, buttons, form controls, or elements with tabindex.
	 */
	@Input() labelTemplate: TemplateRef<unknown> | null = null;
	@Input() leadingIconTemplate: TemplateRef<unknown> | null = null;
	@Input() trailingIconTemplate: TemplateRef<unknown> | null = null;

	@Input("aria-label") ariaLabel: string | null = null;
	@Input("aria-describedby") ariaDescribedby: string | null = null;
	@Input("aria-controls") ariaControls: string | null = null;
	@Input("aria-expanded") ariaExpanded: boolean | null = null;
	@Input("aria-pressed") ariaPressed: boolean | "mixed" | null = null;
	@Input("aria-current") ariaCurrent: string | null = null;

	private readonly unavailableInput = signal(false);
	private readonly wasUnavailable = signal(false);

	protected get appearanceClasses(): string {
		return `au-button-control au-button-control--variant-${this.variant} au-button-control--tone-${this.tone} au-button-control--size-${this.size}`;
	}

	protected get anchorTabIndex(): number | null {
		return this.unavailable || this.wasUnavailable() ? 0 : this.linkTabIndex;
	}

	protected get downloadAttribute(): string | null {
		return this.download === true ? "" : this.download === false ? null : this.download;
	}

	constructor() {
		// Keep the anchor focusable until its href has been restored to the DOM.
		afterRenderEffect({ write: () => this.wasUnavailable.set(this.unavailable) });
	}

	protected onControlClick(event: MouseEvent): void {
		if (this.unavailable) {
			event.stopPropagation();

			// A submit button delegates availability checks to the form's submit handler.
			if (this.as === "a" || this.type !== "submit") {
				event.preventDefault();
			}
		}
	}
}
