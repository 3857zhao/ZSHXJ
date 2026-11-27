
import "./cursor-visual.js";

const CURSOR_KEY = "zshxj.visual.c038.cursor";
const texture = "/assets/ui/cursor-mineral-atlas.png";
const nativeSurface = [
  "input", "textarea", "select", "[contenteditable]", "a[download]",
  ".ce-canvas", "[data-pin-comp]", ".ce-stage", ".ce-palette-item",
  ".mj-board-stage", ".mj-board-canvas", ".dialog-overlay", ".dialog-backdrop",
].join(",");

function read(key, fallback) {
  try { return localStorage.getItem(key) === null ? fallback : localStorage.getItem(key) === "on"; }
  catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, value ? "on" : "off"); }
  catch { /* Guest browser storage is optional. */ }
}

export function mountStoryFeel(root) {
  let cursorEnabled = read(CURSOR_KEY, true);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const template = document.getElementById("cursor-template");
  const layer = document.createElement("div");
  layer.id = "jade-game-pointer";
  layer.hidden = true;
  layer.setAttribute("aria-hidden", "true");
  document.body.append(layer);
  const art = template && window.ZshxjCursorVisual?.mount(layer, template);
  let decorated = null;
  let pointer = null;
  let pendingFrame = 0;
  let pressed = false;
  let releasedAt = -1000;
  let lastMove = 0;
  let level = "map";
  let area = "";
  let material = null;

  function clearTarget() {
    decorated?.classList.remove("jade-cursor-target");
    decorated = null;
    layer.hidden = true;
  }

  function reset() {
    pointer = null;
    pressed = false;
    releasedAt = -1000;
    art?.stopRelease();
    clearTarget();
  }

  function sceneMode() {
    const stage = root.querySelector(".room-stage[data-visual-location]");
    const viewed = stage?.getAttribute("data-visual-location") || "";
    const family = root.classList.contains("page--map") ? "map" :
      stage ? "room" : root.classList.contains("page--level") ? "level" : "";
    if (viewed === area && family === level) return;
    area = viewed;
    level = family;
    reset();
  }

  function inspect(hit) {
    if (!hit || !root.contains(hit) || hit.closest(nativeSurface) ||
        !["map", "room", "level"].includes(level)) return null;
    if (hit.closest(".map-viewport.is-panning")) return {context: "grab", kind: "place", dragging: true};
    const control = hit.closest("button, [role='button'], a[href]");
    if (control?.matches(":disabled, [aria-disabled='true'], [data-cursor-unavailable='true']")) {
      return {context: "disabled", kind: "lock"};
    }
    if (control?.matches(".room-actor--npc, .room-approach, .npc-dialogue-option")) return {context: "interactive", kind: "talk"};
    if (control?.matches(".mj-board-hotspot, .taosi-desk-hotspot, .room-quest-go")) {
      return {context: "interactive", kind: "gear"};
    }
    if (control?.matches(".scene-gate, .story-position-control")) return {context: "interactive", kind: "place"};
    if (control) return {context: "hover", kind: "place"};
    if (hit.closest(".map-viewport")) return {context: "grab", kind: "place"};
    if (hit.closest(".room-stage")) return {context: "default", kind: "place"};
    return null;
  }

  function render(now) {
    pendingFrame = 0;
    if (!art || !cursorEnabled || !pointer || document.hidden) return clearTarget();
    const {x, y} = pointer;
    const hit = document.elementFromPoint(x, y);
    const intent = inspect(hit);
    if (!intent) return clearTarget();
    if (hit !== decorated) {
      decorated?.classList.remove("jade-cursor-target");
      decorated = hit;
      decorated.classList.add("jade-cursor-target");
    }
    const choice = /night|diviner/.test(area) ? "blue" : "purple";
    if (choice !== material) {
      art.setMaterial(choice, texture);
      material = choice;
    }
    const recentlyReleased = !reduceMotion.matches && now - releasedAt < 250;
    const moving = !reduceMotion.matches && now - lastMove < 70;
    const state = intent.dragging ? "dragging" : pressed ? "pressed" :
      recentlyReleased ? "release" : moving && intent.context === "default" ? "moving" : "default";
    art.setState(state, intent.context, intent.kind);
    art.position(x, y, 34);
    art.light(state, moving ? .38 : 0, recentlyReleased ? 1 - (now - releasedAt) / 250 : 0, pointer.direction);
    layer.hidden = false;
    if (recentlyReleased || moving) request();
  }

  function request() {
    if (!pendingFrame) pendingFrame = requestAnimationFrame(render);
  }

  function remember(event) {
    if (event.pointerType !== "mouse") return;
    pointer = {x: event.clientX, y: event.clientY,
      direction: event.clientX < (pointer?.x ?? event.clientX) ? -1 : 1};
  }

  root.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse") return reset();
    remember(event);
    lastMove = performance.now();
    request();
  }, {passive: true});
  window.addEventListener("pointerdown", event => {
    if (!root.contains(event.target)) return;
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    remember(event);
    pressed = true;
    releasedAt = -1000;
    art?.stopRelease();
    request();
  }, {passive: true});
  window.addEventListener("pointerup", event => {
    if (event.pointerType !== "mouse" || !pressed) return;
    remember(event);
    pressed = false;
    const intent = inspect(document.elementFromPoint(pointer.x, pointer.y));
    if (intent && !intent.dragging && !reduceMotion.matches && cursorEnabled) {
      art?.release(intent.context);
      releasedAt = performance.now();
    }
    request();
  }, {passive: true});
  window.addEventListener("pointercancel", reset);
  window.addEventListener("blur", reset);
  document.documentElement.addEventListener("pointerleave", reset);
  document.addEventListener("visibilitychange", reset);
  window.addEventListener("keydown", event => {
    if (["Tab", "Escape"].includes(event.key)) reset();
  }, {passive: true});
  const observer = new MutationObserver(sceneMode);
  observer.observe(root, {childList: true, attributes: true, attributeFilter: ["class"]});
  sceneMode();

  return {
    cursorEnabled: () => cursorEnabled,
    setCursor(value) {
      cursorEnabled = value;
      save(CURSOR_KEY, value);
      if (!value) reset();
    },
  };
}
