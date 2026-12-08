import { booleanAttribute, Component, Input } from "@angular/core";

@Component({
	selector: "au-button",
	standalone: true,
	templateUrl: "./aurora-button.html",
	styleUrl: "./aurora-button.css",
})
export class AuroraButtonComponent {
	@Input({ transform: booleanAttribute }) disabled = false;
	@Input() type: "button" | "submit" | "reset" = "button";
}
