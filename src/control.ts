import type { IControl, Map } from "maplibre-gl";
import { attachScaleHash, type ScaleHashOptions } from "./index.js";

export type ScaleDenominatorControlOptions = ScaleHashOptions;

/**
 * A MapLibre control that shows the scale denominator (for example
 * `1:25,000`) and keeps the camera in the URL hash.
 *
 * Clicking the control toggles between scale mode (`#S25000/...`) and
 * zoom mode (`#13/...`); the URL is rewritten at the current camera.
 * The display updates on `moveend`. One controller per window: do not
 * add two of these controls (or another ScaleHash controller) to maps
 * in the same window.
 */
export class ScaleDenominatorControl implements IControl {
  readonly #options: ScaleDenominatorControlOptions;
  #map: Map | undefined;
  #container: HTMLDivElement | undefined;
  #button: HTMLButtonElement | undefined;
  #scaleHash: ReturnType<typeof attachScaleHash> | undefined;
  readonly #update = () => this.#render();

  constructor(options: ScaleDenominatorControlOptions = {}) {
    this.#options = options;
  }

  onAdd(map: Map): HTMLElement {
    this.#map = map;
    this.#scaleHash = attachScaleHash(map, this.#options);
    const document = map.getContainer().ownerDocument;
    const container = document.createElement("div");
    container.className = "maplibregl-ctrl maplibregl-ctrl-group";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "maplibregl-ctrl-scale-denominator";
    button.style.width = "auto";
    button.style.padding = "0 8px";
    button.style.font = "12px/29px system-ui, sans-serif";
    button.style.whiteSpace = "nowrap";
    button.addEventListener("click", () => {
      if (!this.#scaleHash) return;
      this.#scaleHash.setMode(this.#scaleHash.mode === "scale" ? "zoom" : "scale");
      this.#render();
    });
    container.append(button);
    this.#container = container;
    this.#button = button;
    map.on("moveend", this.#update);
    this.#render();
    return container;
  }

  onRemove(): void {
    this.#map?.off("moveend", this.#update);
    this.#scaleHash?.detach();
    this.#container?.remove();
    this.#map = undefined;
    this.#container = undefined;
    this.#button = undefined;
    this.#scaleHash = undefined;
  }

  /** The current scale, as `attachScaleHash`'s `getScale` reports it. */
  getScale() {
    if (!this.#scaleHash) throw new Error("ScaleDenominatorControl is not added to a map");
    return this.#scaleHash.getScale();
  }

  get mode() {
    return this.#scaleHash?.mode ?? this.#options.mode ?? "scale";
  }

  #render() {
    if (!this.#button || !this.#scaleHash || !this.#map) return;
    const { denominator } = this.#scaleHash.getScale();
    this.#button.textContent = this.#scaleHash.mode === "scale"
      ? `1:${denominator.toLocaleString("en-US")}`
      : `z ${this.#map.getZoom().toFixed(2)}`;
    this.#button.title = this.#scaleHash.mode === "scale"
      ? "Scale denominator. Click to switch the URL to zoom."
      : "Zoom level. Click to switch the URL to scale denominator.";
    this.#button.setAttribute("aria-label", this.#button.title);
  }
}
