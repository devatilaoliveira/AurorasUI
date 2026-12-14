import { Component, signal } from "@angular/core";
import { LucideArrowRight, LucideSave } from "@lucide/angular";
import { ButtonComponent, Size, Tone } from "auroras-ui";

@Component({
	imports: [ButtonComponent, LucideArrowRight, LucideSave],
	selector: "app-kitchen",
	styleUrl: "./kitchen.css",
	templateUrl: "./kitchen.html",
})
export class KitchenPage {
	protected readonly sizes = Size;
	protected readonly tones = Tone;
	protected readonly status = signal("");
	protected readonly saving = signal(false);
	protected submitPrerequisiteMissing = true;
	protected kitchenLinkUnavailable = false;
	private actionClickCount = 0;

	protected get submitUnavailable(): boolean {
		return this.submitPrerequisiteMissing || this.saving();
	}

	protected onActionClick(): void {
		this.actionClickCount += 1;
		this.status.set(`Default button activated ${this.actionClickCount} time(s); the form was not submitted.`);
	}

	protected async onSubmit(event: SubmitEvent): Promise<void> {
		event.preventDefault();

		if (this.submitUnavailable) {
			return;
		}

		this.saving.set(true);
		this.status.set("Saving changes…");

		// Simulate a request so the pending state can be exercised in the kitchen.
		await new Promise<void>((resolve) => setTimeout(resolve, 1200));

		this.saving.set(false);
		this.status.set("Changes saved.");
	}

	protected onAvailabilityChange(event: Event): void {
		this.submitPrerequisiteMissing = (event.target as HTMLInputElement).checked;
	}
}
