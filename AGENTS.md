# AurorasUI

Follow the applicable guidance in the sibling [CoreDoctrines repository](../CoreDoctrines/AGENTS.md). Read the relevant guides before changing AurorasUI. Record project-specific API decisions in AurorasUI and refer to CoreDoctrines for the underlying practices.

## Shared UI contract

Define reusable UI vocabulary in component-neutral TypeScript enums in the library's shared contract. Use `Size` and `Tone` for component inputs. Each component owns the mapping from the enum values to its appearance.

## Button

Follow the [button guide](../CoreDoctrines/frontend/components/buttons.md) and [application-wide UI foundations](../CoreDoctrines/frontend/application-ui-foundations.md). Use one public `au-button` component for both actions and navigation. The `as` input defaults to `button`. Use `as="a"` with `href` or `route` for navigation. Share the styling and content templates across modes, and preserve the native element and its focus when availability changes.
