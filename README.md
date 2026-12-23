# maplibre-gl-scale-denominator-control

A [MapLibre GL JS](https://maplibre.org/) control that shows the scale denominator, for example `1:25,000`, and shares the camera in the URL hash, for example `#S25000/43.0621/141.3544`.

The same hash opens the map at the same reference scale at different latitudes. The zoom mode uses ordinary MapLibre camera notation. Switching modes rewrites the URL at the current camera position.

## Use

Install from GitHub. This is the supported installation command. The install builds the package locally.

```sh
npm install github:hfu/maplibre-gl-scale-denominator-control
```

Use `github:hfu/maplibre-gl-scale-denominator-control#<commit>` to pin the extension to a commit.


```ts
import { Map } from "maplibre-gl";
import { ScaleDenominatorControl } from "maplibre-gl-scale-denominator-control";

const map = new Map({ ...options, hash: false });
map.addControl(new ScaleDenominatorControl(), "bottom-left");
```

The control shows the scale denominator, for example `1:25,000`. Clicking it snaps the camera to the nearest round scale denominator (1, 2, 2.5, 5 times a power of ten) and rewrites the URL. The display updates on `moveend`. Removing the control detaches the hash handling and leaves the current hash in place.

The lower-level `attachScaleHash` API is also exported for use without the control:

```ts
import { attachScaleHash } from "maplibre-gl-scale-denominator-control";

const scaleHash = attachScaleHash(map, { mode: "scale" });
scaleHash.setMode("zoom");
const { denominator, metersPerCssPixel } = scaleHash.getScale();
scaleHash.detach();
```

Keep MapLibre's built-in hash disabled on this map. Both modes read ordinary unnamed zoom hashes and scale hashes with `S` or `s`. Scale mode writes uppercase `S`. The extension updates the URL using `history.replaceState` after `moveend` or a mode change. Use one controller per window: do not add two controls, or a control and an `attachScaleHash` controller, to maps in the same window. Detaching leaves the current hash in place. Removing the map also detaches the controller.

## Options

| Option | Default | Effect |
| --- | --- | --- |
| `mode` | `"scale"` | Writes a scale denominator. Set `"zoom"` for ordinary MapLibre camera notation. |
| `dpi` | 0.28 mm reference pixel | Sets the reference pixel to `0.0254 / dpi` meters. Use the same reference DPI on both ends when sharing a URL between deployments. |

Scale is measured horizontally at the center of the viewport on GRS80. It is a reference scale based on the pixel size above. See [scale and projections](documents/scale-and-projections.md) for tilted maps, globe projection, and terrain.

## Develop

```sh
npm ci
npm run dev
```

The demo uses OpenStreetMap raster tiles and includes presets for Sapporo and Syowa Station. Add `?dpi=96` to try a different reference DPI.

```sh
npm run typecheck
npm test
npm run build
npm run build:example
npm run test:pages
```

Browser tests are not part of CI; run them locally with `npx playwright install chromium` and `npm run test:all`. Set `CHROMIUM_PATH` to use an existing Chromium executable. The library build in `build/` contains the ESM and UMD bundles and TypeScript declarations. The static demo is generated in `docs/`. The Pages workflow publishes that artifact using the GitHub Actions publishing source. See [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

The package is marked private to keep it off the npm registry. GitHub installs remain available.

## License

The original ScaleHash code and documentation are dedicated to the public domain under [CC0 1.0 Universal](LICENSE). The static demo also includes the separate license notices for bundled dependencies, including MapLibre GL JS.
