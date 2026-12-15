import { NgTemplateOutlet } from "@angular/common";
import { afterRenderEffect, Component, DestroyRef, ElementRef, inject, input, output, signal, viewChild } from "@angular/core";
import { ButtonComponent } from "../button/button";
import { AppShellGroup, AppShellItem } from "./app-shell.types";

@Component({
	selector: "au-sidebar",
	imports: [ButtonComponent, NgTemplateOutlet],
	templateUrl: "./sidebar.html",
	styleUrl: "./sidebar.css",
	host: {
		"(window:scroll)": "positionTooltip()",
		"(window:resize)": "positionTooltip()",
		"(document:keydown.escape)": "dismissTooltip()",
	},
})
export class SidebarComponent {
	readonly groups = input.required<readonly AppShellGroup[]>();
	readonly bottomGroup = input<AppShellGroup | null>(null);
	readonly sectionId = input<string>();
	readonly currentItemId = input<string>();
	readonly groupIdPrefix = input.required<string>();
	readonly compact = input.required<boolean>();
	readonly modal = input.required<boolean>();
	readonly drawerRequested = output<void>();
	readonly itemActivated = output<{ item: AppShellItem; event: MouseEvent }>();
	protected readonly tooltipLabel = signal("");
	private readonly tooltip = viewChild.required<ElementRef<HTMLElement>>("tooltip");
	private readonly tooltipOwner = signal<HTMLElement | null>(null);
	private releaseTimer?: ReturnType<typeof setTimeout>;

	constructor() {
		afterRenderEffect(() => {
			// Rerendered permissions or layout can remove the tooltip's anchor.
			this.groups();
			this.bottomGroup();
			this.tooltipLabel();
			this.positionTooltip();
		});
		inject(DestroyRef).onDestroy(() => clearTimeout(this.releaseTimer));
	}

	protected showTooltip(owner: HTMLElement, label: string): void {
		clearTimeout(this.releaseTimer);
		if (this.compact()) {
			this.tooltipOwner.set(owner);
			this.tooltipLabel.set(label);
		}
	}

	protected scheduleTooltipRelease(): void {
		clearTimeout(this.releaseTimer);
		if (!this.tooltipOwner()) {
			return;
		}
		this.releaseTimer = setTimeout(() => {
			if (!this.tooltipOwner()?.matches(":hover, :focus-within") && !this.tooltip().nativeElement.matches(":hover")) {
				this.dismissTooltip();
			}
		}, 160);
	}

	protected dismissTooltip(): void {
		clearTimeout(this.releaseTimer);
		this.tooltipOwner.set(null);
	}

	protected groupHeadingId(id: string): string {
		return `${this.groupIdPrefix()}-group-${encodeURIComponent(id)}`;
	}

	protected positionTooltip(): void {
		const tooltip = this.tooltip().nativeElement;
		if (typeof tooltip.showPopover !== "function") {
			return;
		}
		const owner = this.tooltipOwner();
		const window = tooltip.ownerDocument.defaultView;
		const bounds = owner?.getBoundingClientRect();
		const list = owner?.closest(".sidebar-list");
		const clip = list?.getBoundingClientRect();
		const isOpen = tooltip.matches(":popover-open");
		if (!this.compact() || !owner?.isConnected || !bounds?.width || !window ||
			bounds.bottom <= (clip?.top ?? 0) || bounds.top >= (clip?.bottom ?? window.innerHeight)) {
			if (isOpen) {
				tooltip.hidePopover();
			}
			return;
		}

		if (!isOpen) {
			tooltip.showPopover();
		}
		const rtl = window.getComputedStyle(owner).direction === "rtl";
		const left = rtl ? bounds.left - tooltip.offsetWidth : bounds.right;
		const top = bounds.top + (bounds.height - tooltip.offsetHeight) / 2;
		tooltip.style.left = `${Math.max(0, Math.min(left, window.innerWidth - tooltip.offsetWidth))}px`;
		tooltip.style.top = `${Math.max(0, Math.min(top, window.innerHeight - tooltip.offsetHeight))}px`;
	}
}
