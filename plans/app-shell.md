# AppShell implementation plan

Build an Angular `AppShell` with a `TopBar`, `Sidebar`, and main content landmark in `auroras-ui`. Use `au-app-shell` directly in the Kitchen's root `App` component and project the existing router outlet into it. The shell serves the entire Kitchen, stays mounted across page changes, and renders `/kitchen` as its default page. CoreDoctrines governs navigation behavior, shared styles, and controls. [Navigation outline](../../CoreDoctrines/frontend/navigation-outline.md) · [UI foundations](../../CoreDoctrines/frontend/application-ui-foundations.md) · [Button guide](../../CoreDoctrines/frontend/components/buttons.md)

## Component and API boundaries

| Component | Responsibility and proposed Angular API |
| --- | --- |
| `AppShell` (`au-app-shell`) | Project the routed content into a focusable `<main>` with a skip link. Accept the destination catalogue, account display data, application actions, and the active context and capability snapshot. Combine those inputs with Angular route metadata to derive the bars' view models. Own drawer state, return navigation, and focus handoffs. Emit action IDs for the application to handle. Export the shell and its input and route-data types from `public-api.ts`. |
| `TopBar` (`au-top-bar`) | Render the navigation trigger, brand, optional account summary, and the actions prepared by the shell. Report drawer requests and action activations to the shell. Keep it internal until a standalone use case establishes its public API. |
| `Sidebar` (`au-sidebar`) | Render the supplied groups, current-page and active-section states, and optional bottom group inside the modal drawer. Report dismiss and command interactions to the shell. Keep it internal for the first release. |
| Page header | The routed page owns its `h1` and actions such as **Edit** and **Save**. Use the Kitchen's page header as the first example. Route metadata supplies a default title for routing and allows a page to supply a resource-specific title. |

Define the shell contracts in `projects/auroras-ui/src/lib/app-shell/`. Give groups, destinations, and actions stable IDs. Represent router destinations, URL destinations, and commands as distinct shapes. Require an accessible label for each item and supply decorative icons through Angular templates. The shell can use internal icons for its own controls and keep the consumer's icon package optional. Use `Size` and `Tone` from `ui-contract.ts` wherever a public input exposes those concepts.

Render destinations as native anchors and commands as native `type="button"` controls. Reuse `au-button` when a link or action needs button styling. If the drawer trigger uses `au-button`, add `aria-expanded` and `aria-controls` forwarding to its inner native button. Keep the trigger and its controlled region linked by a stable ID whenever the region is present. Use the existing `unavailable` contract for temporarily disabled rendered controls.

## Responsive layout and drawer

Use the same drawer at every viewport width. The drawer starts `hidden` and **Show navigation** opens it directly to `expanded`. The expanded drawer overlays the page while keeping the main content's width and position stable. Size it to fit narrow viewports and keep its state and focus when the viewport changes.

| State | Behavior |
| --- | --- |
| `hidden` | **Show navigation** opens the drawer. Its navigation items are out of the tab order. |
| `expanded` | Display labeled navigation over the page. **Hide navigation**, Escape, backdrop dismissal, or a successful in-app route change closes the drawer. |

Use a native `<dialog>` opened with `showModal()`. Focus **Hide navigation** on open. Keep Tab and Shift+Tab inside the drawer, lock the background document scroll, preserve the scrollbar gutter, and contain overscroll in the drawer list. On dismissal without navigation, restore the original scroll position and return focus to the opener. Activating the exact current-page link in the same tab also dismisses the drawer. After successful navigation, release the lock without overriding the new route's scroll handling and focus the rendered page heading or the shell's `<main>` fallback. If navigation is canceled or fails, keep the current drawer open. Preserve native modified-click and new-tab behavior. Release the scroll lock when the shell is destroyed. Make state changes independent of animation completion so interrupted transitions settle correctly.

Use a labeled `<nav>` with named groups and lists. In the first release, groups stay open and empty groups disappear after filtering. Show each group's heading and each item's label. Put the optional account group after the scrollable navigation list, with Profile or Settings as links and Sign out as a command when supplied. Use a flex column, `min-block-size: 0`, `overflow-y: auto`, and `margin-block-start: auto`. If wrapping in a short viewport makes the footer too tall, let the panel scroll so all controls remain reachable.

### Action placement

Keep shell actions in the top bar at both widths for the first iteration. Allow the action row to wrap and keep the navigation trigger in the persistent shell chrome. Use route metadata to select `standard`, `sticky`, or `hidden` for the action row. A `standard` row scrolls with the page, a `sticky` row stays at its top edge below any pinned chrome, and `hidden` leaves the navigation trigger available even when page actions are absent.

Review the mobile placement with the owner using the Kitchen prototype. A top row keeps global controls together and leaves the lower viewport clear. An optional bottom row puts a primary action closer to the thumb and uses space near the last page control. If a concrete workflow needs a bottom row, render its actions once and account for its occupied space in scrolling and focus placement.

## Routes, permissions, and history

- Define typed metadata for `sectionId`, default title, action row mode, `showBack`, and an optional return policy. Read the activated route hierarchy after successful navigation, with a child able to override inherited values. Use the section for visual selection on detail and edit routes. Apply `aria-current="page"` only to a matching current-page link in each navigation region. Specify route matching explicitly, including how query filters and fragments affect link identity.
- Derive the sidebar and shell actions together from a capability snapshot tied to the active context. Clear context-dependent items synchronously on context change and accept responses only for the latest request for that context. Keep applicable global entries available while loading. When a focused item disappears, move focus to **Hide navigation** inside the drawer or to **Show navigation** in the top bar when the drawer is closed. The consuming app supplies session and permission data, pages decide which resource actions to offer, and the backend enforces each operation.
- Back follows an explicit return destination when the route declares one. Otherwise, use browser Back only when the previous entry is known to belong to the app. Track that relationship through Angular navigation and history state, preserving Angular's own state and handling Back, Forward, and entry replacement. On direct entry, uncertain history, or a previous entry outside the app, use the configured safe destination. In the Kitchen that destination is `/kitchen`. Render an explicit destination as a link and the history action as a button.
- Give detail routes that require a predictable return an explicit list destination. Preserve list filters and pagination through URL query parameters when a list offers them, including explicit returns that have the originating list URL. A direct detail link returns to the list defaults. After a successful create, show the confirmation on the destination page. If a flow uses a separate temporary confirmation route, skip it on return by replacing its history entry when leaving it. Verify the entire sequence with both Back controls.

## Styling and implementation sequence

1. **Build the shell and bars.** Add the Angular components, contracts, projection, landmarks, and native controls under the library's `app-shell/` directory. Add the action-row modes and render the sidebar in the modal drawer.
2. **Apply the foundation.** Take RedSun's thin top bar and divider, icon-and-label drawer rows, and bottom-anchored account area as visual references. Use AurorasUI's light and dark semantic tokens, typography, and focus treatment. Give the active section a visible indicator in addition to its color. Define the top bar's minimum height and the expanded drawer width once in shared utilities. Account for the actual height of wrapped sticky content. Use shared stacking tokens for sticky chrome and verify modal stacking with the dialog's browser top layer. Use shared motion timing for the drawer slide and backdrop fade, and remove non-essential movement under reduced motion. Package and document the shell's required style tokens and optional starter values for consumers.
3. **Wire drawer interaction and routing.** Implement the state transitions, modal lifecycle, focus and scroll handling, and route-derived selection. Add capability filtering and Back behavior in the shell.
4. **Integrate the Kitchen at its root.** Import `AppShell` in `src/app/app.ts`, wrap `<router-outlet />` in `src/app/app.html`, and bind the Kitchen's navigation model there. Use the existing `/kitchen` destination and keep the root redirect, button demos, and theme toggle. Change the Kitchen page's outer `<main>` to a page container so the shell provides the single main landmark.
5. **Verify and document.** Use Playwright to exercise the shell through the Kitchen's existing entry point. Use test-only hosts and routes for multiple destinations, detail selection, Back policies, long lists and labels, differing capabilities, and action-row modes. Run both builds, lint, and focused Angular tests. Record the exported API, input examples, required tokens, and drawer behavior in the library README.

## Acceptance checks

| Area | Expected result |
| --- | --- |
| Drawer and focus | Keyboard, mouse, and touch work at wide and narrow widths. The skip link focuses main content. Hidden items leave the tab order. Modal focus cycles inside and returns to the opener on dismiss or to the new page on navigation. Resizing keeps an open drawer focused. Rapid toggles and navigation during closing leave the correct trigger label and no stale backdrop or scroll lock. |
| Scroll and layout | Opening and closing the drawer preserves the width and position of page content. With a pre-scrolled page, wheel and touch gestures over the backdrop and at both ends of the drawer leave background scroll unchanged. Dismissal restores the original position. Short lists have no unnecessary scrollbar. Long lists with classic and overlay scrollbars keep the last item, its focus ring, and bottom actions reachable. Check short viewports, narrow widths, 200% text, long labels, and crowded actions. Sticky chrome leaves focused content visible. |
| Navigation and history | Direct links, reloads, redirects, Back, and Forward keep the expected section selected. Only the matching link in a region is announced as the current page. Test modifier keys, same-route activation, failed navigation, new-tab entry, external arrival, explicit returns, query restoration, and confirmation history. |
| Permissions | Switch between two contexts with different capabilities and resolve two pending capability requests out of order. Both bars clear the previous context's items immediately and reflect only the active context. Empty groups disappear, and focus lands on a predictable visible control if its item is removed. |
| Visual and assistive checks | Check both themes, visible destination labels, keyboard focus rings, screen-reader landmarks and control names, touch targets, and reduced motion. Check motion with a long list and a representative page, using browser performance tooling if transitions stutter. Use the existing Chromium Playwright setup and manually repeat critical scenarios on supported browsers and touch devices. |

Use AurorasUI's existing WCAG 2.2 Level A baseline. Include text enlargement, narrow reflow, and focus visibility under sticky elements as additional layout checks from the outline. [AurorasUI accessibility target](../README.md#accessibility-target)

RedSun styling references. [Top bar](../../redsun/apps/web/src/app/shared/ui/top-bar-navigator/top-bar-navigator.component.scss) · [Sidebar](../../redsun/apps/web/src/app/shared/ui/side-nav/side-nav.component.scss)
