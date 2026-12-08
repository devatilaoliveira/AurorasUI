# AurorasUI

An Angular component library, currently beginning with `AuroraButtonComponent`.

## Install from npm

```bash
npm install auroras-ui
```

## Use the button

Import the standalone component into the consumer component that uses it:

```ts
import { Component } from "@angular/core";
import { AuroraButtonComponent } from "auroras-ui";

@Component({
  imports: [AuroraButtonComponent],
  template: `
    <au-button>Save</au-button>
    <au-button type="submit">Submit</au-button>
    <au-button disabled>Unavailable</au-button>
  `,
})
export class ExamplePage {}
```

The button defaults to `type="button"`, so it will not submit a surrounding form unless you set `type="submit"`.
