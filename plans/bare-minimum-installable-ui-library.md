# Plan: installable AurorasUI library

## Goal

Start with the smallest Angular package that can be installed and used by a separate app. Keep the existing app as the component kitchen. The items after the first tarball install are also in scope, in the order below.

## Current starting point

This repository is an Angular 22 application workspace. It has a router outlet and ESLint, but no Angular library project or package yet. The local Git repository uses SHA-256; that does not affect npm packaging.

## Phase 1: installable MVP

1. Generate a library project named `auroras-ui` in the workspace with the `aur` selector prefix. Keep the `auroras-kitchen` application project as the playground. Angular CLI supplies the library builder, package structure, and package entry point. [Creating libraries](https://angular.dev/tools/libraries/creating-libraries) | [CLI library generator](https://angular.dev/cli/generate/library)

2. Replace the generated library example with one standalone `AuroraButtonComponent` whose public selector is `<au-button>`. Project the label into a native `<button>` and bind the component's `disabled` and `type` inputs to that element. Default to an enabled button with `type="button"` so it can sit inside a form without submitting it. Support explicit `type="submit"`. Give the button one default visual style with component-scoped CSS that works independently of the Kitchen stylesheet.

3. Export only `AuroraButtonComponent` from `projects/auroras-ui/src/public-api.ts`, so consumers can write:

   ```ts
   import { AuroraButtonComponent } from "auroras-ui";
   ```

   Declare the Angular packages the library actually uses as peer dependencies. Build the distributable in Angular Package Format and partial compilation, which Angular recommends for published packages. [Angular Package Format](https://angular.dev/tools/libraries/angular-package-format)

4. Add a standalone Kitchen page at `/kitchen` in the existing application, redirect `/` to it, and demonstrate enabled and disabled buttons. Import through the library's package-name path mapping; do not import library source files directly. Build the library before building the app. [Using a library in an application](https://angular.dev/tools/libraries/creating-libraries#using-your-own-library-in-applications)

5. Build the production library and pack the distributable from the workspace root with the local Angular CLI:

   ```powershell
   npm run ng -- build auroras-ui --configuration production
   npm pack ./dist/auroras-ui --pack-destination ./dist
   ```

   Create a fresh Angular app outside the workspace. For this first package check, match the resolved Angular framework version used to build the library (currently `22.3.2`). Install the resulting `.tgz` with `npm install <path-to-tarball>` and import `AuroraButtonComponent` from `auroras-ui`. The external app confirms the packaged entry point, declarations, and dependencies through a normal npm install. The Kitchen uses a workspace path mapping and shared dependencies.

   Build the consumer app in production mode, then run it and check the button in a browser. Verify that the projected label and scoped styles render, Tab reaches the enabled button, Enter and Space activate it, and the disabled button cannot be activated. In a form, verify that the default button leaves the form unsubmitted and an explicit `type="submit"` submits it. The MVP passes when the packed artifact clears both the build and browser checks.

6. Document package installation and the first component in `projects/auroras-ui/README.md`. Keep the root README focused on workspace development and the Kitchen page.

### MVP completion criteria

- The production library build emits a partial-Ivy distributable under `dist/auroras-ui`.
- The `.tgz` contains package metadata, JavaScript, type declarations, and the library README.
- A fresh app outside the workspace installs the `.tgz`, imports the package entry point, passes a production build, and passes the browser checks for `<au-button>`.
- The Kitchen page uses the same public component API.

## Phase 2: add the first component set and theming

After the MVP gate passes:

- Add `<au-input-field>` and `<au-toggle>` as standalone components. Give each a documented label, disabled state, keyboard behavior, and accessible names. Keep native input behavior available. Add Angular Forms integration with `ControlValueAccessor` only when it is needed; if added, declare `@angular/forms` as a peer dependency.
- Add each component to the Kitchen page and README with copyable examples. Review keyboard and accessibility behavior manually in the browser.
- Define CSS custom properties with the `--au-` prefix for the shared colors, spacing, and typography actually used by the components. Provide defaults and a small optional theme stylesheet; document how consumers override the properties.
- Configure the library builder to copy and export the optional stylesheet, then install the built package directory in a consumer app to verify the stylesheet path and overrides work.

## Phase 3: make the Kitchen page the documentation site

Expand the existing application rather than creating a second site at first:

1. Add a page or section for each component, showing its default, disabled, and supported input states.
2. Use the published `auroras-ui` package name in copyable installation and import examples. Include the API summary, keyboard behavior, and accessibility notes for each component.
3. Run `npm start` for local review. When ready to host it, build the application with `ng build auroras-kitchen` and deploy `dist/auroras-kitchen/browser` to the chosen static host. Configure that host to send unknown routes such as `/kitchen` back to `index.html` so Angular routing works on refresh.

## Phase 4: maintain and publish the npm package

The initial unscoped `auroras-ui@0.0.0` release has been published:

1. Published versions cannot be reused, so increment the version in `projects/auroras-ui/package.json` for each release.
2. Build the production library, then publish the output directory with `npm publish ./dist/auroras-ui`. The npm CLI creates the upload archive internally; there is no need to create a local `.tgz`. Publishing requires two-factor authentication or an appropriately configured granular token. [npm publish](https://docs.npmjs.com/cli/publish/)
3. In a separate app, install the published package with `npm install auroras-ui`, then verify its import, production build, and browser behavior.

## Phase 5: support additional Angular majors

Do not advertise additional majors until they are manually verified:

1. List the exact Angular majors to support, starting with 22.
2. Set `peerDependencies` to the tested majors only. Use partial-Ivy output. Angular requires the consuming app's Angular version to be the same as or newer than the version used to build the library; supporting an older consumer may require building with that older Angular version.
3. For each supported major, install the package in a clean app using that major, then build and manually review the component examples. Add a CI build matrix once those checks pass. [Angular library version compatibility](https://angular.dev/tools/libraries/creating-libraries#ensuring-library-version-compatibility)

## Phase 6: add Angular CLI schematics

Add schematics when they remove real setup work for consumers:

1. Start with `ng add` if installation requires adding the theme stylesheet or other project configuration. Add `projects/auroras-ui/schematics/collection.json`, an `ng-add` schema and factory, and the `schematics` field in the library `package.json`.
2. Configure the library build to compile and copy the schematic files into `dist/auroras-ui`.
3. Install the built package directory in a clean consumer app and run `ng add auroras-ui`; inspect the generated changes and build the app.
4. Add `ng generate` schematics only for repeatable consumer-side scaffolding. Add `ng update` migrations when a library release needs to change consumer code. Angular documents these as separate schematic types. [Schematics for libraries](https://angular.dev/tools/cli/schematics-for-libraries)

## Phase 7: automate releases

After manual publishing works:

1. Add a GitHub Actions workflow triggered by version tags such as `v0.1.0`.
2. In the workflow, check out the repository, set up a Node version supported by Angular and npm trusted publishing, run `npm ci` and lint, then build the production library. Install the built output directory in a clean consumer and run the production build.
3. Configure npm trusted publishing for the repository and workflow. Give the workflow `id-token: write` permission and use OIDC to publish `./dist/auroras-ui` after the consumer build succeeds. Current npm trusted publishing requires npm 11.5.1 or later and Node 22.14 or later. [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)
4. Test the workflow on a release candidate or non-production package before enabling it for the package name consumers use.

## Sequencing rule

The initial `0.0.0` release was built, installed in a separate app, and published. For future releases, build the library and publish `dist/auroras-ui` directly. Use builds and the manual browser checklist; automated testing is deferred. Then add controls and theme tokens. Add compatibility promises, schematics, and automated publishing after their manual checks work.
