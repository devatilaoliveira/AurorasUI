# AurorasUI

An Angular component library with accessible buttons and button-styled links.

## Install from npm

```bash
npm install auroras-ui
```

`@angular/router` is a peer dependency because `ButtonComponent` supports Angular navigation through its `route` input.

## Shared UI contract

| Setting | Supported values |
| --- | --- |
| Global theme | `Theme.Light` (`light`, default), `Theme.Dark` (`dark`) |
| Size | `Size.Small` (`s`), `Size.Medium` (`m`), `Size.Large` (`l`) |
| Variant | `solid`, `outlined`, `text` |
| Tone | `Tone.Primary` (`primary`), `Tone.Accent` (`accent`) |

Action buttons and button-styled links support every listed variant and tone pairing in both themes. The package exports the shared enums `Theme`, `Size`, and `Tone` and the button-specific `ButtonVariant`. Each size maps to a control-specific minimum height, font size, padding, gap, radius, and icon slot. Angular templates also accept the enum's string values as attributes, such as `size="m"` and `tone="primary"`.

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

Use `aria-describedby` to associate an unavailable control with nearby text explaining how to proceed. If migrating an earlier `[disabled]` binding, use `[unavailable]` and add a submit guard where applicable.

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

When a link is unavailable, the component removes its destination, adds `role="link"`, `tabindex="0"`, and `aria-disabled="true"`, and blocks click handlers. When it becomes available, the destination returns and those temporary attributes are removed. Keep `as` and the destination set while toggling `unavailable`. A link needs an accessible name from its visible content or `aria-label`.

To migrate from `au-button-link`, import `ButtonComponent`, use `<au-button as="a">`, and rename any `[routerLink]` binding to `[route]`. Existing `AuroraButtonComponent` imports resolve to the same component.

## Example application

Run the kitchen app with `npm start`. It demonstrates the shared appearance, a wrapping label with two icons, native and router links, an availability toggle, and a guarded form that shows a consumer-provided pending spinner.
