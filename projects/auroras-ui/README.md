# AurorasUI

An Angular component library with a responsive application shell, accessible buttons, and button-styled links.

## Install from npm

```bash
npm install auroras-ui
```

`@angular/router` is a peer dependency for the application shell and the button's `route` input.

## Shared UI contract

| Setting | Supported values |
| --- | --- |
| Global theme | `Theme.Light` (`light`, default), `Theme.Dark` (`dark`) |
| Size | `Size.Small` (`s`), `Size.Medium` (`m`), `Size.Large` (`l`) |
| Variant | `solid`, `outlined`, `text` |
| Tone | `Tone.Primary` (`primary`), `Tone.Accent` (`accent`), `Tone.Warning` (`warning`) |

Action buttons and button-styled links support every listed variant and tone pairing in both themes. The package exports the shared enums `Theme`, `Size`, and `Tone` and the button-specific `ButtonVariant`. Each size maps to a control-specific minimum height, font size, padding, gap, radius, and icon slot. Angular templates also accept the enum's string values as attributes, such as `size="m"` and `tone="primary"`.

Use `tone="warning"` for destructive actions with a specific label such as **Delete account**. The starter palette uses RedSun's red (`#8b0000`) as the solid fill in both themes and lightens the dark-theme foreground and border for readability.

Replace earlier `AuroraButtonSize` and `AuroraButtonTone` imports with `Size` and `Tone`.

The application supplies the required tokens. To use the optional starter, import it once from the application's global stylesheet:

```css
@import "auroras-ui/styles/tokens.css";
```

Set `data-theme="light"` or `data-theme="dark"` on the document's `<html>` element. The starter uses light mode by default and derives interaction colors from the active root palette. To customize a palette or the shared radii, override the corresponding custom properties on the root in your global stylesheet. A replacement foundation must supply the following tokens in every supported theme:

| Role | Required CSS custom properties |
| --- | --- |
| Primary colors | `--color-primary`, `--color-on-primary`, `--color-primary-hover`, `--color-primary-active`, `--color-primary-subtle`, `--color-primary-subtle-active` |
| Accent colors | `--color-accent`, `--color-on-accent`, `--color-accent-hover`, `--color-accent-active`, `--color-accent-subtle`, `--color-accent-subtle-active` |
| Warning colors | `--color-warning`, `--color-on-warning`, `--color-warning-foreground`, `--color-warning-hover`, `--color-warning-active`, `--color-warning-subtle`, `--color-warning-subtle-active` |
| Unavailable appearance | `--color-muted`, `--color-control-border`, `--color-unavailable-surface` |
| Focus | `--color-focus` |
| Spacing | `--space-1`, `--space-2`, `--space-3`, `--space-4`, `--space-6` |
| Radii and borders | `--radius-s`, `--radius-m`, `--radius-l`, `--border-width-s`, `--border-width-l` |
| Typography | `--font-size-s`, `--font-size-m`, `--font-size-l`, `--font-weight-semibold`, `--line-height-control` |
| Motion | `--motion-duration-fast`, `--motion-easing-standard` |

The controls consume these tokens directly. The starter also provides other foundation tokens for optional use by the application.

## Use an action button

Import the standalone component into the consumer component that uses it:

```ts
import { Component } from "@angular/core";
import { ButtonComponent, Size, Tone } from "auroras-ui";

@Component({
  imports: [ButtonComponent],
  template: `
    <au-button>Save</au-button>
    <au-button type="submit" variant="solid" tone="primary" size="m">
      Save changes
    </au-button>
    <au-button variant="outlined" [tone]="tones.Accent" [size]="sizes.Small">
      Cancel
    </au-button>
    <au-button variant="text" [unavailable]="!formIsValid || isSaving">
      Preview
    </au-button>
  `,
})
export class ExamplePage {
  readonly sizes = Size;
  readonly tones = Tone;
  formIsValid = true;
  isSaving = false;
}
```

The component defaults to `as="button"`, `type="button"`, `variant="solid"`, `tone="primary"`, and `size="m"`. Use `type="submit"` for deliberate form submission. For a toggle, bind `[aria-pressed]` and keep the label stable as the state changes.

Use `unavailable` for actions that cannot currently run. The component keeps the native button focusable and exposes its state with `aria-disabled="true"`. It blocks clicks for ordinary actions. For `type="submit"`, the application must guard the form's submit handler so pointer activation and Enter from a field are both covered:

```ts
onSubmit(event: SubmitEvent): void {
  if (!this.formIsValid || this.isSaving) {
    event.preventDefault();
    return;
  }

  // Start the save.
}
```

Unavailable controls use muted neutral colors. Solid controls keep a fill, outlined controls keep a border, and text controls use muted text. If migrating an earlier `[disabled]` binding, use `[unavailable]` and add a submit guard where applicable.

### Pending actions

Set the application's pending flag before starting the request and derive `unavailable` from that flag and any other prerequisites. Use the label template to render an `aria-hidden="true"` spinner over the hidden label. Keeping the label in the layout preserves the control's dimensions, including when its text wraps. Set a stable accessible name with `aria-label`. Keep a `role="status"` region mounted, announce progress and the result, and explain how to recover if saving fails. Restore the visible label when the request settles.

Unavailable controls use the `not-allowed` cursor. To show pending progress, apply a class to the component host while the request runs:

```css
.save-pending {
  --button-unavailable-cursor: progress;
}
```

## Supply label and icon templates

Pass optional templates through `labelTemplate`, `leadingIconTemplate`, and `trailingIconTemplate`. Supply only non-interactive content in templates or projected content. Nested links, buttons, form controls, and elements with `tabindex` are prohibited inside either control.

The control fills the inline size allocated by its parent. Place it in a constrained container, grid cell, or flex item to set its width. Label text can wrap and increase the control's height. For a Flexbox or Grid label template, allow its text area to shrink and wrap. Size icon assets relative to their slots so they fit the selected size.

This example uses [`@lucide/angular`](https://lucide.dev/guide/angular/getting-started). Consumers can supply icons from their own library through the same inputs.

```ts
import { Component } from "@angular/core";
import { LucideSave } from "@lucide/angular";
import { ButtonComponent } from "auroras-ui";

@Component({
  imports: [ButtonComponent, LucideSave],
  template: `
    <ng-template #label>Save <strong>changes</strong></ng-template>
    <ng-template #saveIcon>
      <svg lucideSave style="display: block; inline-size: 100%; block-size: 100%"></svg>
    </ng-template>

    <au-button [labelTemplate]="label" [leadingIconTemplate]="saveIcon" />
    <au-button aria-label="Save changes" [leadingIconTemplate]="saveIcon" />
  `,
})
export class ExamplePage {}
```

The icon slots hide their decorative content from assistive technology. Icon-only controls need an accessible name, such as `aria-label="Save changes"`.

## Use a button-styled link

Set `as="a"` on `au-button` to render a native anchor. Use `route` for Angular routes or `href` for regular destinations. `route` takes precedence when both are supplied. The component applies Angular's `RouterLink` to the inner anchor and forwards common anchor attributes such as `target`, `rel`, `download`, and `hrefLang`.

Use `[linkTabIndex]="0"` to explicitly include the anchor in sequential keyboard navigation. `[linkTabIndex]="-1"` allows programmatic focus and removes the anchor from the sequential tab order while available. The default uses the browser's native link behavior.

```ts
import { Component } from "@angular/core";
import { ButtonComponent } from "auroras-ui";

@Component({
  imports: [ButtonComponent],
  template: `
    <au-button as="a" [route]="['/settings']" variant="outlined" tone="accent">
      View settings
    </au-button>
    <au-button as="a" href="/settings" variant="text" [unavailable]="settingsAreLoading">
      Settings
    </au-button>
  `,
})
export class ExamplePage {
  settingsAreLoading = false;
}
```

When a link is unavailable, the component removes its destination, adds `role="link"`, `tabindex="0"`, and `aria-disabled="true"`, and blocks click handlers. When it becomes available, the destination and configured tab behavior return. Keep `as` and the destination set while toggling `unavailable`. A link needs an accessible name from its visible content or `aria-label`.

To migrate from `au-button-link`, import `ButtonComponent`, use `<au-button as="a">`, and rename any `[routerLink]` binding to `[route]`. Existing `AuroraButtonComponent` imports resolve to the same component.

## Application shell

Import `AppShellComponent` at the application root and project the router outlet into it. The shell supplies the single `<main>` landmark, skip link, top bar, and navigation. Routed pages provide their own `h1` and resource actions.

```ts
import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { AppShellComponent, AppShellGroup } from "auroras-ui";

@Component({
	selector: "app-root",
	imports: [AppShellComponent, RouterOutlet],
	template: `
		<au-app-shell brand="Workspace" [groups]="groups" fallbackRoute="/reports">
			<router-outlet />
		</au-app-shell>
	`,
})
export class App {
	readonly groups: readonly AppShellGroup[] = [{
		id: "workspace",
		label: "Workspace",
		items: [{ id: "reports", kind: "route", route: "/reports", label: "Reports", sectionId: "reports" }],
	}];
}
```

- Supply `actions` for application-wide controls and `bottomGroup` for destinations or commands such as Settings and Sign out. `account` takes a display `name` and optional `detail`. Choose `kind: "route"` with an absolute Angular URL or `UrlTree`, `kind: "url"` with an `href`, or `kind: "command"`. Handle commands through `(actionActivated)`, which emits the item ID. Give items stable IDs unique across the sidebar and group IDs unique across the supplied groups. Set `unavailable` for a visible control that is temporarily unavailable.
- Optionally pass `brandIconTemplate` to show a decorative brand mark before the visible `brand` text. The shell hides the template from assistive technology; the `brand` text remains the accessible name. Consumers control the mark's asset, size, and theme colors.
- Give each item a meaningful `label` and supply a decorative icon through an optional Angular `TemplateRef`. Fit the asset to the button's icon slot with `inline-size` and `block-size` of `100%`. The drawer always displays the full label and uses its first character as the icon fallback.
- Set a route's document title with Angular's `title`. Put `AppShellRouteData` in `data.appShell` for `sectionId`, `actionBar`, `showBack`, and `returnTo`. Children can override parent settings. A matching section highlights its navigation item on detail routes. The shell announces one exact path match as the current page, ignoring query parameters and fragments for that announcement. `actionBar` defaults to `standard` and also accepts `sticky` or `hidden`. The navigation trigger remains available in each mode.
- Set `showBack` to surface the return control. `returnTo` makes it a link to a predictable destination. An Angular URL or `UrlTree` can include the originating list's filters and page. With no explicit destination, the Back button uses browser history when the previous entry is known to belong to the app and uses `fallbackRoute` otherwise. The fallback defaults to `/`.
- For context-dependent items, set `capability` on the item, pass an active `context` with its unique `requestId`, and provide the matching `capabilities` snapshot. Change the request ID before starting each request, including requests for a context that was previously active. The shell filters protected entries while the active request loads and ignores late snapshots for other requests. The application supplies the data and the backend enforces operation access.

The drawer starts hidden at every viewport width. **Show navigation** expands it over the page while keeping the main content in place. While expanded, the drawer is modal and keeps keyboard focus and scrolling inside it. Closing with **Hide navigation**, Escape, or the backdrop returns focus to the opener and preserves the page's scroll position. A successful route change from the open drawer moves focus to the new heading or main landmark. `idPrefix` defaults to `au-shell` and controls the main, drawer, and group IDs.

### Shell styles

Import the starter styles once from the application's global stylesheet. Load your reset before the starter and apply your application typography and visible focus defaults at the root.

```css
@import "auroras-ui/styles/tokens.css";
@import "auroras-ui/styles/layers.css";
@import "auroras-ui/styles/shell.css";
```

If you provide replacement foundation styles, keep the button tokens and supply the shell's additional tokens in each theme.

| Role | Additional CSS custom properties |
| --- | --- |
| Shell dimensions | `--layout-topbar-min-height`, `--layout-sidebar-expanded-width` |
| Surfaces and borders | `--color-canvas`, `--color-surface`, `--color-foreground`, `--color-muted`, `--color-border`, `--color-divider`, `--color-backdrop`, `--color-control-border`, `--shadow-s` |
| Navigation palette | `--color-shell-surface`, `--color-shell-border`, `--color-shell-control`, `--color-shell-control-hover`, `--color-shell-control-active`, `--color-shell-focus`, `--color-shell-selected` |
| Stacking order | `--layer-sticky`, `--layer-dropdown` |
| Motion | `--motion-duration-standard` |

Use the optional `--app-shell-brand-font` custom property to set a wordmark font. The bar inherits the application font by default. [CoreDoctrines navigation outline](../../../CoreDoctrines/frontend/navigation-outline.md)

The starter dark theme uses black navigation surfaces, white controls, dark gray edge dividers, and a gray fill for the active sidebar row. These colors are scoped to the shell so page-level buttons can use the regular tones.

## Example application

Run the kitchen app with `npm start`. The application uses the shell at its root. The Kitchen page includes the theme toggle, button examples, native and router links, and a guarded form that shows a consumer-provided pending spinner.
