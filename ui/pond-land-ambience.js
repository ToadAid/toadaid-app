// LORE-LAND-AMBIENCE-001 — gentle environmental life on the centered Lore Land.
// Presentation only. Effects are keyed by the hero ARTWORK FILE, never by the
// island position, so they follow an artwork when lands are swapped. Unknown
// artwork (for example future Deed personalization) receives no effects:
// nothing is assumed about waterfalls, crystals or lanterns.
// One overlay element, one visibilitychange listener, no timers. Every sync
// replaces the overlay's children, so repeated swaps never accumulate layers.

export const AMBIENCE_VERSION = 1;
export const EFFECTS = Object.freeze(["water", "crystal", "lantern"]);

export const AMBIENCE = Object.freeze({
  "imagined-lore-world-03-cutout.png": Object.freeze({ key: "lore-world-03-cutout", effects: Object.freeze(["water", "crystal", "lantern"]) }),
  "imagined-lore-land-715.png": Object.freeze({ key: "lore-land-715", effects: Object.freeze(["water", "crystal", "lantern"]) }),
  "imagined-lore-land-717.png": Object.freeze({ key: "lore-land-717", effects: Object.freeze(["water", "crystal"]) }),
  "imagined-lore-land-890.png": Object.freeze({ key: "lore-land-890", effects: Object.freeze(["water", "crystal", "lantern"]) }),
});

// Water gets two flow sheets at different speeds so the streaks never read as
// one repeating band; crystals breathe; lanterns glow.
const PARTS = Object.freeze({ water: ["ambience-flow ambience-flow-a", "ambience-flow ambience-flow-b"], crystal: ["ambience-glint"], lantern: ["ambience-glow"] });

export const artworkFile = (src) => String(src ?? "").split(/[?#]/)[0].split("/").pop();
export const ambienceFor = (src) => AMBIENCE[artworkFile(src)] ?? null;

export const syncLandAmbience = (overlay, src, doc = overlay?.ownerDocument) => {
  if (!overlay || !doc) return null;
  const entry = ambienceFor(src);
  overlay.replaceChildren(); // clear the previous artwork's effects first
  if (!entry) {
    overlay.dataset.ambienceArt = "none";
    return null;
  }
  overlay.dataset.ambienceArt = entry.key;
  for (const effect of entry.effects) {
    const layer = doc.createElement("div");
    layer.className = `ambience-layer ambience-${effect}`;
    layer.dataset.effect = effect;
    for (const cls of PARTS[effect]) {
      const part = doc.createElement("span");
      part.className = cls;
      layer.append(part);
    }
    overlay.append(layer);
  }
  return entry;
};

let visibilityBound = false;

export const initLandAmbience = ({ doc = document, heroArt = doc.querySelector(".imagined-world-art") } = {}) => {
  const hero = heroArt?.parentElement;
  if (!hero) return () => null;
  let overlay = hero.querySelector("[data-land-ambience]");
  if (!overlay) {
    overlay = doc.createElement("div");
    overlay.className = "land-ambience";
    overlay.dataset.landAmbience = "";
    overlay.setAttribute("aria-hidden", "true");
    hero.append(overlay);
  }
  if (!visibilityBound) {
    visibilityBound = true;
    const onVisibility = () => overlay.toggleAttribute("data-paused", Boolean(doc.hidden));
    doc.addEventListener("visibilitychange", onVisibility);
    onVisibility();
  }
  const sync = () => {
    const entry = syncLandAmbience(overlay, heroArt.getAttribute("src"), doc);
    overlay.classList.remove("land-just-centered");
    void overlay.offsetWidth;
    overlay.classList.add("land-just-centered");
    return entry;
  };
  sync();
  return sync;
};
