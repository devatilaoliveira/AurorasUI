# AurorasUI

AurorasUI is an Angular component library in development. The `auroras-kitchen` application is its local component kitchen.

The Kitchen mounts `au-app-shell` around its router outlet. Its navigation drawer opens over the page at every viewport width and keeps the content in place. [AppShell API and styles](projects/auroras-ui/README.md#application-shell)

## Accessibility target

AurorasUI uses [WCAG 2.2 Level A](https://www.w3.org/TR/WCAG22/#conformance-reqs) as its project-selected baseline. Verify conformance in the consuming application's full pages and workflows.

## UI foundations

The [starter tokens](projects/auroras-ui/src/styles/tokens.css) supply the Kitchen's light and dark palettes and shared radius scale. The Kitchen starts in light mode. Use its **Dark mode** checkbox to preview the RedSun-inspired palette. [Layout utilities](src/styles/utilities.css) define the shared content width and default gutter.

The Kitchen defines its viewport breakpoints in [`_breakpoints.scss`](src/styles/_breakpoints.scss). It adopts RedSun's `xxs` through `xxl` scale in `rem`, so the thresholds follow the browser's default text size. [`responsiveness.scss`](src/styles/responsiveness.scss) adjusts the page gutters and expands the content width at `lg`, `xl`, and `xxl`. From the component index at `/kitchen`, open `/kitchen/buttons` to configure a live button. The preview and controls sit side by side when space allows and stack on narrower layouts.

The Kitchen bundles the same fonts as RedSun. The [typography tokens](src/styles/typography.css) use Vend Sans for text and headings in both themes, with Inter and system UI fonts as fallbacks. The AurorasUI wordmark uses Cinzel Decorative with a single-color ring-and-rays mark. The mark follows the foreground token in the header. The favicon is black in light mode and white in dark mode, following the browser's color-scheme preference. The build ships the license notices for [Vend Sans](src/assets/fonts/vend/OFL.txt) and [Cinzel Decorative](src/assets/fonts/cinzel/OFL.txt).

## Development

Build the library once before starting the kitchen app:

```bash
npm run build:library
npm start
```

Build the application and library:

```bash
npm run build:library
npm run build
```

For concurrent library development, run `npm run watch:library` in a second terminal while `npm start` is running.

Lint both projects:

```bash
npm run lint
```

## Testing

Run the library and kitchen unit-test targets with Vitest and Angular TestBed:

```bash
npm run test:unit
npm run test:unit:kitchen
```

Install Playwright's Chromium browser once on each machine, then run E2E tests against the kitchen app:

```bash
npx playwright install chromium
npm run test:e2e
npm run test:e2e:ui
```

## Publish a library release

Before each release, increase the version in `projects/auroras-ui/package.json`. Then build and publish the library output directory:

```bash
npm run build:library
npm publish ./dist/auroras-ui
```

The npm CLI creates the upload archive internally. See [the library README](projects/auroras-ui/README.md) for the consumer installation and usage example.
