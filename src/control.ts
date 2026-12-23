import type { IControl, Map } from "maplibre-gl";
import { attachScaleHash, type ScaleHashOptions } from "maplibre-gl-scale-hash";
import { nearestRoundDenominator } from "./round.js";

export type ScaleDenominatorControlOptions = Omit<ScaleHashOptions, "mode">;

/**
 * A MapLibre control that shows the scale denominator (for example
 * `1:25,000`). Scale measurement and the URL hash (`#S25000/...`) are those of
 * maplibre-gl-scale-hash, which the control attaches to the map.
 *
 * Clicking the control snaps the camera to the nearest round scale
 * denominator (1, 2, 2.5, 5 times a power of ten). The display updates
 * on `moveend`. One controller per window: do not add two of these
 * controls (or another ScaleHash controller) to maps in the same window.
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
    this.#scaleHash = attachScaleHash(map, { ...this.#options, mode: "scale" });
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
    button.addEventListener("click", () => this.snapToRoundScale());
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

  /** Snap the camera to the nearest round scale denominator. */
  snapToRoundScale() {
    if (!this.#scaleHash) throw new Error("ScaleDenominatorControl is not added to a map");
    this.#scaleHash.setScale(nearestRoundDenominator(this.#scaleHash.getScale().denominator));
    this.#render();
  }

  #render() {
    if (!this.#button || !this.#scaleHash) return;
    const { denominator } = this.#scaleHash.getScale();
    this.#button.textContent = `1:${denominator.toLocaleString("en-US")}`;
    this.#button.title = "Scale denominator. Click to snap to the nearest round scale.";
    this.#button.setAttribute("aria-label", this.#button.title);
  }
}
