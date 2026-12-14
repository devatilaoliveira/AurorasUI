# AurorasUI

AurorasUI is an Angular component library in development. The `auroras-kitchen` application is its local component kitchen.

## Accessibility target

AurorasUI uses [WCAG 2.2 Level A](https://www.w3.org/TR/WCAG22/#conformance-reqs) as its project-selected baseline. Verify conformance in the consuming application's full pages and workflows.

## UI foundations

The [starter tokens](projects/auroras-ui/src/styles/tokens.css) supply the Kitchen's design tokens and light palette. [Layout utilities](src/styles/utilities.css) define its shared content width and default gutter.

The Kitchen defines its viewport breakpoints in [`_breakpoints.scss`](src/styles/_breakpoints.scss). It adopts RedSun's `xxs` through `xxl` scale in `rem`, so the thresholds follow the browser's default text size. [`responsiveness.scss`](src/styles/responsiveness.scss) adjusts the page gutters and expands the content width at `lg`, `xl`, and `xxl`. The button examples and form sit side by side when their available width allows it and stack on narrower layouts.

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
