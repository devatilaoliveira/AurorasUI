import { Component, DestroyRef, inject, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { LucideArrowRight, LucideLoaderCircle, LucideSave } from "@lucide/angular";
import { ButtonComponent, ButtonVariant, Size, Tone } from "auroras-ui";

const defaults = {
	size: Size.Medium,
	variant: "solid" as ButtonVariant,
	tone: Tone.Primary,
	label: "Save changes",
	leadingIcon: false,
	trailingIcon: false,
	disabled: false,
	showProgress: false,
	narrow: false,
	prerequisiteMissing: true,
	destination: "route" as "route" | "href",
};

type PreviewMode = "action" | "link" | "submit";

@Component({
	imports: [ButtonComponent, RouterLink, LucideArrowRight, LucideLoaderCircle, LucideSave],
	templateUrl: "./kitchen-buttons.html",
	styleUrl: "./kitchen-buttons.css",
})
export class KitchenButtonsPage {
	protected readonly sizes = [
		{ label: "Small", value: Size.Small },
		{ label: "Medium", value: Size.Medium },
		{ label: "Large", value: Size.Large },
	];
	protected readonly variants: readonly ButtonVariant[] = ["solid", "outlined", "text"];
	protected readonly tones = Object.values(Tone);
	protected readonly modes = [
		{ label: "Action", value: "action" },
		{ label: "Link", value: "link" },
		{ label: "Form submit", value: "submit" },
	] as const;
	protected readonly status = signal("");
	protected readonly saving = signal(false);
	protected config = { ...defaults };
	protected mode: PreviewMode = "action";
	protected formValue = "";
	private saveTimer: ReturnType<typeof setTimeout> | undefined;
	private activations = 0;

	constructor() {
		inject(DestroyRef).onDestroy(() => clearTimeout(this.saveTimer));
	}

	protected get previewLabel(): string {
		return this.config.label.trim() || "Preview button";
	}

	protected get pending(): boolean {
		return this.config.showProgress || this.saving();
	}

	protected get unavailable(): boolean {
		return this.pending || this.config.disabled || (this.mode === "submit" && this.config.prerequisiteMissing);
	}

	protected get previewHint(): string | null {
		if (this.pending) {
			return "In progress";
		}
		if (this.config.disabled) {
			return "Disabled in the playground controls";
		}
		if (this.mode === "submit" && this.config.prerequisiteMissing) {
			return "Clear the form prerequisite in the controls to enable submission.";
		}
		return null;
	}

	protected setProgress(enabled: boolean): void {
		this.config.showProgress = enabled;
		if (!this.saving()) {
			this.status.set(enabled ? "In progress…" : "Progress preview ended.");
		}
	}

	protected setMode(mode: PreviewMode): void {
		this.mode = mode;
		clearTimeout(this.saveTimer);
		this.saving.set(false);
		this.status.set(this.config.showProgress ? "In progress…" : "");
	}

	protected reset(): void {
		this.config = { ...defaults };
		this.formValue = "";
		this.activations = 0;
		this.setMode("action");
	}

	protected activate(): void {
		if (this.mode === "action" && !this.unavailable) {
			this.activations += 1;
			this.status.set(`Action activated ${this.activations} time(s).`);
		}
	}

	protected submit(event: Event): void {
		event.preventDefault();
		if (this.mode !== "submit" || this.unavailable) {
			return;
		}

		this.saving.set(true);
		this.status.set("Saving changes…");
		this.saveTimer = setTimeout(() => {
			this.saving.set(false);
			this.status.set("Changes saved.");
		}, 1200);
	}
}
