# maplibre-gl-scale-denominator-control

A [MapLibre GL JS](https://maplibre.org/) control that shows the scale denominator, for example `1:25,000`. Clicking it goes to the nearest round scale (1, 2, 2.5 or 5 times a power of ten).

[Demo](https://hfu.github.io/maplibre-gl-scale-denominator-control/)

The work is divided between two packages:

- [maplibre-gl-scale-hash](https://github.com/hfu/maplibre-gl-scale-hash) measures the scale and keeps the camera in the URL hash, for example `#S25000/43.0621/141.3544`. See it for the hash format and for [tilted maps, globe projection and terrain](https://github.com/hfu/maplibre-gl-scale-hash/blob/main/documents/scale-and-projections.md).
- This package is the control: the display and the click. It depends on the former and attaches it to the map.

## Use

Install from GitHub. This is the supported installation command. The install builds the package locally.

```sh
npm install github:hfu/maplibre-gl-scale-denominator-control#v0.1.0
```

Use `github:hfu/maplibre-gl-scale-denominator-control#v0.1.0` to pin to the v0.1.0 release, or `#<commit>` to pin to a commit.


```ts
import { Map } from "maplibre-gl";
import { ScaleDenominatorControl } from "maplibre-gl-scale-denominator-control";

const map = new Map({ ...options, hash: false });
map.addControl(new ScaleDenominatorControl(), "bottom-left");
```

The display updates on `moveend`. Adding the control attaches the hash handling to the map; removing it detaches it and leaves the current hash in place. Keep MapLibre's built-in hash disabled on this map. Use one controller per window: do not add two controls, or a control and `attachScaleHash` of your own, to maps in the same window. The package works with MapLibre GL JS 5 and 6 (peer dependency); load MapLibre's stylesheet as usual.

To use the URL hash without the control, use [maplibre-gl-scale-hash](https://github.com/hfu/maplibre-gl-scale-hash) directly.

## API

`new ScaleDenominatorControl(options?)` is a MapLibre `IControl`.

| Member | Effect |
| --- | --- |
| `getScale()` | `{ denominator, metersPerCssPixel }` at the centre of the view. |
| `snapToRoundScale()` | What a click does: zooms to the nearest round scale, keeping centre, bearing and pitch. |

Both throw an `Error` while the control is not on a map. Also exported: `nearestRoundDenominator(value)`, the rounding rule (nearest in log space, `RangeError` below 1), and the type `ScaleDenominatorControlOptions`.

The button has the class `maplibregl-ctrl-scale-denominator`, inside a standard `maplibregl-ctrl-group`. It takes its colour from the page, so a dark theme needs, for example:

```css
.maplibregl-ctrl-group button.maplibregl-ctrl-scale-denominator { color: #eee; }
```

## Options

| Option | Default | Effect |
| --- | --- | --- |
| `dpi` | 0.28 mm reference pixel | Sets the reference pixel to `0.0254 / dpi` meters. Use the same reference DPI on both ends when sharing a URL between deployments. |

## Develop

```sh
npm ci
npm run dev
```

The demo uses OpenStreetMap raster tiles and includes presets for Sapporo and Syowa Station. Add `?dpi=96` to try a different reference DPI.

```sh
npm run typecheck
npm test              # unit test of the rounding rule
npm run build
npm run build:example
npm run test:pages    # built package and demo site, without a browser
npm run test:all      # unit, control and demo tests in a browser
```

Browser tests are not part of CI; run them locally with `npx playwright install chromium` and `npm run test:all`. Set `CHROMIUM_PATH` to use an existing Chromium executable. The library build in `build/` contains the ESM and UMD bundles and TypeScript declarations. The static demo is generated in `docs/`. The Pages workflow publishes that artifact using the GitHub Actions publishing source. See [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

The package is marked private to keep it off the npm registry. GitHub installs remain available.

## License

The code and documentation are dedicated to the public domain under [CC0 1.0 Universal](LICENSE). The static demo also includes the separate license notices for bundled dependencies, including MapLibre GL JS.
