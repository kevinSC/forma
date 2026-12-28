# Forma

An interactive React and TypeScript component library. Choose a component,
edit its properties and copy the JSX that matches the preview.

## Run locally

Use Node.js 22.13+ (22.x) and npm 10 on Linux x64 with glibc.
Add `--offline` to `npm ci` only if the packages are cached.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm test
npm run preview
```

Open http://127.0.0.1:5177/. Stop the preview with Ctrl+C. Use `npm run dev`
for live development instead of the production preview.

## Test the playground

Leave port 5177 available. After building, `npm test` renders the initial
view and tests the production site in Chromium. Set `CHROME_BIN` if Chromium
is not on the PATH or available in the local Playwright cache.

`SCREENSHOTS=1 npm test` saves `test-results/desktop.png` and
`test-results/mobile.png`. The tests cover keyboard input, property changes,
empty text, JSX output, reset and mobile layout. Clipboard writes are simulated.
These checks do not replace screen reader testing.

## Use a component

Import from `./components` inside `src/`. The module includes the styles;
the preview code is a usage example, not a published package.

```tsx
import { Button, Checkbox, Disclosure, Switch } from './components'

export function Demo() {
  return <>
    <Button label="Continue" tone="blue" onClick={() => console.log('Activated')} />
    <Switch label="Reading mode" />
    <Checkbox label="Show guides" size="lg" />
    <Disclosure label="Help">Use Tab to move between controls.</Disclosure>
  </>
}
```

Provide a nonempty label. Sizes are `sm`, `md` and `lg`; tones are `orange`,
`blue` and `green`. All components except `Disclosure` accept `disabled`.
The light and dark backgrounds only affect the preview.

Use Tab to navigate, Enter for buttons and details, Space for checkboxes and
switches, and arrow keys for size and color. Switching components or pressing
reset restores the defaults.

## Deploy from GitHub

### AWS Amplify Gen 3

Connect `forma` using the [GitHub deployment guide](https://docs.aws.amazon.com/amplify/latest/userguide/deploy-your-app-app.html#_deploy_from_github).
Select `main` for production and `./` as the root. After you connect the repository,
pushes to `main` trigger a deployment. The root [amplify.jsonc](amplify.jsonc)
runs the following commands on Node.js 24 and publishes only `dist/`:

```sh
npm ci --ignore-scripts --no-audit --no-fund
node --test tests/render.test.mjs && npm run build
```

This gate tests the initial render without a browser. Run `npm test` locally for Chromium coverage.

### Original Amplify Hosting

Connect `forma` to [Amplify Hosting](https://docs.aws.amazon.com/amplify/hosting/userguide/setting-up-GitHub-access.html).
Grant the GitHub App access only to the selected repository, choose `main`,
use the repository root and an Amazon Linux 2023 image with Node.js 22.13+ (22.x).
Keep automatic builds enabled and choose **Save and deploy** for the first build.

After setup, each push to `main` runs `amplify.yml`: a clean install, the browser-free render test
and a production build. Only `dist/` is published. Run the full Chromium suite locally before pushing.
