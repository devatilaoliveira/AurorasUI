# AurorasUI

AurorasUI is an Angular component library in development. The `auroras-kitchen` application is its local component kitchen.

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
