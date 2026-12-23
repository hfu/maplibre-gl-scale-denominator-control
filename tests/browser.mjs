import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createServer } from "vite";

const server = await createServer({ configFile: "vite.config.example.ts", mode: "test", server: { host: "127.0.0.1", port: 0 } });
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}/`;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  async function stubRaster(tab) {
    if (process.env.SCALE_HASH_LIVE_TILES) return;
    await tab.context().route("https://tile.openstreetmap.org/**", route => route.fulfill({
      body: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=", "base64"), contentType: "image/png",
    }));
  }
  await stubRaster(page);
  await page.goto(`${base}#s25000/43.0621/141.3544`);
  await page.waitForFunction(() => window.demo?.scaleControl.getScale().denominator === 25000);
  const control = page.locator(".maplibregl-ctrl-scale-denominator");
  const hash = () => new URL(page.url()).hash;
  assert.equal(await control.textContent(), "1:25,000");
  assert.equal(hash(), "#S25000/43.0621/141.3544");

  // the display follows the camera, and a click goes to the nearest round scale
  await page.evaluate(() => window.demo.map.jumpTo({ zoom: window.demo.map.getZoom() + 0.4 }));
  await page.waitForFunction(() => window.demo.scaleControl.getScale().denominator < 25000);
  await control.click();
  await page.waitForFunction(() => window.demo.scaleControl.getScale().denominator === 20000);
  assert.equal(await control.textContent(), "1:20,000");
  assert.equal(hash(), "#S20000/43.0621/141.3544");

  // tilted over terrain: the display, the click and the reopened URL agree
  const terrainPng = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d");
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const v = 100100 + 100 * Math.abs(x - 128) + 100 * Math.abs(y - 128); // Mapbox RGB, 0.1 m steps: steep ridges
      ctx.fillStyle = `rgb(${v >> 16},${(v >> 8) & 255},${v & 255})`;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas.toDataURL("image/png").split(",")[1];
  });
  await page.route("**/ramp-dem/*.png", route => route.fulfill({ contentType: "image/png", body: Buffer.from(terrainPng, "base64") }));
  await page.evaluate(base => {
    const { map } = window.demo;
    map.addSource("dem", { type: "raster-dem", tiles: [base + "ramp-dem/{z}-{x}-{y}.png"], tileSize: 256, maxzoom: 13 });
    map.setTerrain({ source: "dem" });
    map.jumpTo({ zoom: 15.2, bearing: 35, pitch: 60 });
  }, base);
  await page.waitForFunction(() => window.demo.map.queryTerrainElevation(window.demo.map.getCenter()) > 1);
  await control.click();
  const shown = await control.textContent();
  assert.equal(shown, "1:5,000");
  assert.ok(hash().startsWith("#S5000/") && hash().endsWith("/35/60"), hash());

  const detach = await page.evaluate(() => {
    const { map, scaleControl } = window.demo;
    map.removeControl(scaleControl);
    const before = location.hash;
    map.setZoom(map.getZoom() - 0.5);
    const untouched = location.hash === before;
    map.addControl(scaleControl, "bottom-left"); // can be added again
    map.remove();
    return untouched;
  });
  assert.equal(detach, true);
  assert.deepEqual(errors, []);
  console.log(`control browser test passed (${shown} under tilted terrain)`);
} finally {
  await browser.close();
  await server.close();
}
