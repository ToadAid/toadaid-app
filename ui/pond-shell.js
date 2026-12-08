import { initLensDrawer, closeLensDrawer } from "./pond-lens-drawer.js";
import { initHome } from "./pond-home-summary.js";
import { initHomeLayout } from "./pond-home-layout.js";
import { initAgentIdentity } from "./pond-agent-identity.js";
import { initLandAmbience } from "./pond-land-ambience.js";

const shell = document.querySelector(".pond-shell");
const viewLinks = [...document.querySelectorAll("[data-pond-view-link]")];
const views = [...document.querySelectorAll("[data-pond-view]")];
const homeSurfaces = [...document.querySelectorAll("[data-home-surface]")];
const topbarTitle = document.querySelector(".topbar-title");
const topbarContext = document.querySelector(".topbar-context");
const walletForm = document.querySelector(".wallet-lookup-form");
const walletInput = document.querySelector("#viewed-wallet");
const walletStatus = document.querySelector("#wallet-status");
const heroArt = document.querySelector(".imagined-world-art");
const loreIslands = [...document.querySelectorAll(".lore-island")];

const supportedViews = new Set(["home", "world", "knowledge", "agents", "scopes", "evidence", "footprints", "connections"]);
// Shell S2D1 — the Work overview joins the eight production routes, which stay
// listed above unchanged; #pond-knowledge remains the Knowledge Forge page.
supportedViews.add("work");

if ("scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

const viewByHash = Object.freeze({
  "#pond-home": "home",
  "#pond-world": "world",
  "#pond-work": "work",
  "#pond-knowledge": "knowledge",
  "#pond-agents": "agents",
  "#pond-scopes": "scopes",
  "#pond-evidence": "evidence",
  "#pond-footprints": "footprints",
  "#pond-connections": "connections",
});

const viewFromHash = () => viewByHash[window.location.hash] || "home";

// Shell S2A — Pond Compass. One mapping drives desktop and narrow layouts.
// Lenses (Scopes, Evidence, Footprints) never change the current space: the
// remembered space is navigation context only, not evidence scope, and no lens
// is filtered by it.
const spaceByView = Object.freeze({
  home: "home",
  world: "home",
  agents: "agents",
  work: "work",
  knowledge: "work",
  connections: "connections",
});
const spaceLinks = [...document.querySelectorAll("[data-pond-space-link]")];
const spacePageGroups = [...document.querySelectorAll("[data-pond-space-pages]")];
let currentSpace = "home";

const updateCompass = (view) => {
  if (Object.hasOwn(spaceByView, view)) currentSpace = spaceByView[view];
  shell.dataset.activeSpace = currentSpace;
  for (const link of spaceLinks) {
    const isCurrent = link.dataset.pondSpaceLink === currentSpace;
    link.classList.toggle("is-space-current", isCurrent);
    if (isCurrent) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
  for (const group of spacePageGroups) {
    group.hidden = group.dataset.pondSpacePages !== currentSpace;
  }
};

const setView = (view, { moveFocus = false } = {}) => {
  if (!supportedViews.has(view)) return;

  // The deed detail modal belongs to the World view; leaving the view must
  // never leave it floating over the Home stage.
  window.pondDeedLookup?.closeDeedDetail?.();

  shell.dataset.activeView = view;

  for (const surface of views) {
    surface.hidden = surface.dataset.pondView !== view;
  }

  for (const surface of homeSurfaces) {
    surface.hidden = view !== "home";
  }

  if (view === "world") {
    for (const image of document.querySelectorAll(".deed-card img[data-src]")) {
      image.src = image.dataset.src;
      image.removeAttribute("data-src");
    }
  }

  updateCompass(view);
  // Actual page navigation closes a lens preview without stealing focus.
  closeLensDrawer(document, { restoreFocus: false });

  for (const link of viewLinks) {
    const isCurrent = link.dataset.pondViewLink === view;
    link.classList.toggle("is-current", isCurrent);
    if (isCurrent) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
    const status = link.querySelector("small");
    if (status) status.textContent = isCurrent ? "Current" : link.dataset.restingLabel;
  }

  if (topbarTitle) {
    topbarTitle.textContent = view === "world"
      ? "Lore Land World"
      : view === "work"
        ? "Work Room"
        : view === "knowledge"
        ? "Knowledge Forge"
        : view === "agents"
          ? "Agents"
          : view === "scopes"
            ? "Scopes"
            : view === "evidence"
              ? "Evidence"
              : view === "footprints"
                ? "Footprints"
                : view === "connections"
                  ? "Connections"
                  : "Tobyworld";
  }

  if (topbarContext) {
    topbarContext.innerHTML = view === "world"
      ? "<span>Public observation</span><small>Fixture · network inactive</small>"
      : view === "work"
        ? "<span>Work by intention</span><small>Presentation only · execution none</small>"
        : view === "knowledge"
        ? "<span>Governed knowledge</span><small>Fixture projection · no runtime connection</small>"
        : view === "agents"
          ? "<span>Governed agents</span><small>Fixture projection · authority none</small>"
          : view === "scopes"
            ? "<span>Scope isolation</span><small>Fixture projection · authority none</small>"
            : view === "evidence"
              ? "<span>Evidence state</span><small>Fixture projection · authority none</small>"
              : view === "footprints"
                ? "<span>Consequence history</span><small>Fixture footprints · not user activity</small>"
                : view === "connections"
                  ? "<span>Connection posture</span><small>Fixture composition · nothing connected</small>"
                  : "<span>Project X</span><small>Project · static fixture</small>";
  }

  if (moveFocus) {
    document.querySelector(`[data-pond-view="${view}"]`)?.focus({ preventScroll: true });
  }
};

for (const link of viewLinks) {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const view = link.dataset.pondViewLink;
    const hash = view === "world"
      ? "#pond-world"
      : view === "work"
        ? "#pond-work"
        : view === "knowledge"
        ? "#pond-knowledge"
        : view === "agents"
          ? "#pond-agents"
          : view === "scopes"
            ? "#pond-scopes"
            : view === "evidence"
              ? "#pond-evidence"
              : view === "footprints"
                ? "#pond-footprints"
                : view === "connections"
                  ? "#pond-connections"
                  : "#pond-home";
    window.history.pushState({ pondView: view }, "", hash);
    setView(view, { moveFocus: true });
  });
}

for (const link of spaceLinks) {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const hash = link.getAttribute("href");
    const view = viewByHash[hash];
    if (!view) return;
    window.history.pushState({ pondView: view }, "", hash);
    setView(view, { moveFocus: true });
  });
}

window.addEventListener("popstate", () => setView(viewFromHash(), { moveFocus: true }));

// Presentation-only land swap: clicking a side land moves its artwork into the
// centered hero and the previous hero artwork into that land's place. No state
// is stored, transmitted, or interpreted as any world or ownership truth.
const centerLand = (land) => {
  if (!heroArt || !land) return;
  const heroSrc = heroArt.getAttribute("src");
  heroArt.setAttribute("src", land.getAttribute("src"));
  land.setAttribute("src", heroSrc);
  heroArt.classList.remove("land-just-centered");
  void heroArt.offsetWidth;
  heroArt.classList.add("land-just-centered");
  syncAmbience();
};

// Ambience follows the hero artwork file; built once, rebuilt after each swap.
const syncAmbience = initLandAmbience({ heroArt });

for (const land of loreIslands) {
  land.addEventListener("click", () => centerLand(land));
  land.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    centerLand(land);
  });
}

const setWalletStatus = (message, state) => {
  if (!walletStatus) return;
  walletStatus.textContent = message;
  walletStatus.classList.toggle("is-error", state === "error");
  walletStatus.classList.toggle("is-valid", state === "valid");
};

const validateWallet = ({ announceEmpty = false } = {}) => {
  if (!walletInput) return false;
  const value = walletInput.value.trim();

  if (!value) {
    walletInput.removeAttribute("aria-invalid");
    if (announceEmpty) {
      walletInput.setAttribute("aria-invalid", "true");
      setWalletStatus("Enter a Base wallet address beginning with 0x.", "error");
    } else {
      setWalletStatus("Live ownership retrieval is not activated in this cut.", "idle");
    }
    return false;
  }

  if (!/^0x[a-fA-F0-9]{40}$/.test(value)) {
    walletInput.setAttribute("aria-invalid", "true");
    setWalletStatus("That address is incomplete. Use 0x followed by exactly 40 hexadecimal characters.", "error");
    return false;
  }

  walletInput.setAttribute("aria-invalid", "false");
  setWalletStatus("Valid public address. It was not transmitted or stored; live deed retrieval remains inactive.", "valid");
  return true;
};

walletInput?.addEventListener("blur", () => validateWallet());
walletInput?.addEventListener("input", () => {
  if (walletInput.getAttribute("aria-invalid") === "true") validateWallet();
});
walletForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validateWallet({ announceEmpty: true })) {
    walletInput?.focus();
    return;
  }
  const value = walletInput?.value.trim() || "";
  // Live read-only observation: the lookup module reads public chain and IPFS
  // data for the pasted address. No connection, signing, or storage.
  window.pondDeedLookup?.lookup(value);
});

initLensDrawer(document);
initHome(document);
initHomeLayout(document);
initAgentIdentity(document);
setView(viewFromHash());
window.requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: "instant" }));
