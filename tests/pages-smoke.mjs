import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { preview } from "vite";
import { ScaleDenominatorControl } from "maplibre-gl-scale-denominator-control";

// Browser-free smoke test for CI: checks the built package entry points,
// the built site, its asset paths, and the license files. The full
// browser check is tests/pages.mjs (npm run test:pages:browser).
assert.equal(typeof ScaleDenominatorControl, "function");
const require = createRequire(import.meta.url);
assert.equal(typeof require("maplibre-gl-scale-denominator-control").ScaleDenominatorControl, "function");

const path = "/maplibre-gl-scale-denominator-control/";
const server = await preview({
  configFile: "vite.config.example.ts",
  base: path,
  preview: { host: "127.0.0.1", port: 0 },
});
const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
try {
  const license = await fetch(`${origin}${path}LICENSE.txt`);
  assert.ok(license.ok);
  const licenseText = await license.text();
  assert.match(licenseText, /CC0 1\.0 Universal/);
  assert.equal(licenseText, await readFile(new URL("../LICENSE", import.meta.url), "utf8"));
  const notices = await fetch(`${origin}${path}THIRD-PARTY-LICENSES.md`);
  assert.ok(notices.ok);
  assert.match(await notices.text(), /MapLibre contributors/);
  const index = await fetch(`${origin}${path}`);
  assert.ok(index.ok);
  const html = await index.text();
  assert.match(html, /<html lang="en">/);
  const assets = [...html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)].map(m => m[1]);
  assert.ok(assets.length >= 2, JSON.stringify(assets));
  for (const asset of assets) {
    const url = new URL(asset, `${origin}${path}`);
    assert.ok(url.pathname.startsWith(path), asset);
    const response = await fetch(url);
    assert.ok(response.ok, asset);
  }
  console.log(`GitHub Pages smoke test passed at ${path}`);
} finally {
  await server.close();
}
