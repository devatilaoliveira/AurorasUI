import { Component } from "@angular/core";
import { AuroraButtonComponent } from "auroras-ui";

@Component({
	imports: [AuroraButtonComponent],
	selector: "app-kitchen",
	styleUrl: "./kitchen.css",
	templateUrl: "./kitchen.html",
})
export class KitchenPage {
	protected status = "Try the default button or submit the form.";
	private actionClickCount = 0;

	protected onActionClick(): void {
		this.actionClickCount += 1;
		this.status = `Default button activated ${this.actionClickCount} time(s); the form was not submitted.`;
	}

	protected onSubmit(event: SubmitEvent): void {
		event.preventDefault();
		this.status = "The submit button submitted the form.";
	}
}
