const page = document.querySelector(".preview-page");
const shell = document.querySelector(".preview-shell");
const image = document.querySelector(".direction-image");
const interaction = document.querySelector(".stage-interaction");
const hotspots = [...document.querySelectorAll(".channel-hotspot")];
const modeButtons = [...document.querySelectorAll("[data-mode]")];
const fullscreenButton = document.querySelector("[data-action='fullscreen']");
let lockedChannel = null;
let activeChannel = null;
let stageBounds = null;

function getStageBounds() {
  const rect = shell.getBoundingClientRect();
  const naturalWidth = image.naturalWidth || 6688;
  const naturalHeight = image.naturalHeight || 3764;
  const contain = page.classList.contains("is-frame");
  const scale = contain
    ? Math.min(rect.width / naturalWidth, rect.height / naturalHeight)
    : Math.max(rect.width / naturalWidth, rect.height / naturalHeight);
  const width = naturalWidth * scale;
  const height = naturalHeight * scale;
  const left = (rect.width - width) / 2;
  const top = (rect.height - height) / 2;

  return { left, top, width, height };
}

function placeHotspots() {
  stageBounds = getStageBounds();

  hotspots.forEach((hotspot) => {
    const x = Number(hotspot.dataset.x);
    const y = Number(hotspot.dataset.y);
    const width = Number(hotspot.dataset.width);
    const height = Number(hotspot.dataset.height);
    const focusX = Number(hotspot.dataset.focusX);
    const focusY = Number(hotspot.dataset.focusY);
    const left = stageBounds.left + (stageBounds.width * x) / 100;
    const top = stageBounds.top + (stageBounds.height * y) / 100;

    hotspot.style.left = `${left}px`;
    hotspot.style.top = `${top}px`;
    hotspot.style.width = `${(stageBounds.width * width) / 100}px`;
    hotspot.style.height = `${(stageBounds.height * height) / 100}px`;
    hotspot.style.setProperty("--node-x", `${((focusX - x) / width) * 100}%`);
    hotspot.style.setProperty("--node-y", `${((focusY - y) / height) * 100}%`);
  });

  if (activeChannel) setFocus(activeChannel);
}

function setFocus(channel) {
  const hotspot = hotspots.find((item) => item.dataset.channel === channel);
  if (!hotspot || !stageBounds) return;

  const focusX = Number(hotspot.dataset.focusX);
  const focusY = Number(hotspot.dataset.focusY);
  const left = stageBounds.left + (stageBounds.width * focusX) / 100;
  const top = stageBounds.top + (stageBounds.height * focusY) / 100;

  interaction.style.setProperty("--focus-x", `${left}px`);
  interaction.style.setProperty("--focus-y", `${top}px`);
}

function setActiveChannel(channel, options = {}) {
  const hotspot = hotspots.find((item) => item.dataset.channel === channel);
  if (!hotspot) return;

  activeChannel = channel;
  setFocus(channel);
  page.classList.add(options.lock ? "has-active-channel" : "has-hover-channel");
  page.classList.toggle("has-active-channel", Boolean(lockedChannel));
  page.dataset.channel = channel;

  hotspots.forEach((item) => {
    const isActive = item.dataset.channel === channel;
    item.classList.toggle("is-active", isActive);
    item.setAttribute("aria-pressed", String(isActive && Boolean(lockedChannel)));
  });
}

function releaseHover() {
  page.classList.remove("has-hover-channel");

  if (lockedChannel) {
    setActiveChannel(lockedChannel, { lock: true });
    return;
  }

  activeChannel = null;
  delete page.dataset.channel;
  hotspots.forEach((item) => {
    item.classList.remove("is-active");
    item.setAttribute("aria-pressed", "false");
  });
}

function toggleLock(channel) {
  lockedChannel = lockedChannel === channel ? null : channel;

  if (lockedChannel) {
    setActiveChannel(lockedChannel, { lock: true });
    return;
  }

  releaseHover();
}

function setMode(mode) {
  const isFrame = mode === "frame";
  page.classList.toggle("is-frame", isFrame);
  modeButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
  });
  window.requestAnimationFrame(placeHotspots);
}

hotspots.forEach((hotspot) => {
  hotspot.addEventListener("pointerenter", () => setActiveChannel(hotspot.dataset.channel));
  hotspot.addEventListener("focus", () => setActiveChannel(hotspot.dataset.channel));
  hotspot.addEventListener("pointerleave", releaseHover);
  hotspot.addEventListener("blur", releaseHover);
  hotspot.addEventListener("click", () => toggleLock(hotspot.dataset.channel));
});

modeButtons.forEach((button) => {
  button.addEventListener("click", () => setMode(button.dataset.mode));
});

fullscreenButton?.addEventListener("click", async () => {
  if (!document.fullscreenElement) {
    await document.documentElement.requestFullscreen();
    fullscreenButton.classList.add("is-active");
    fullscreenButton.textContent = "Exit";
    fullscreenButton.setAttribute("aria-label", "Exit browser fullscreen");
    return;
  }

  await document.exitFullscreen();
});

document.addEventListener("fullscreenchange", () => {
  const isFullscreen = Boolean(document.fullscreenElement);
  fullscreenButton?.classList.toggle("is-active", isFullscreen);
  if (fullscreenButton) {
    fullscreenButton.textContent = isFullscreen ? "Exit" : "Full";
    fullscreenButton.setAttribute(
      "aria-label",
      isFullscreen ? "Exit browser fullscreen" : "Enter browser fullscreen",
    );
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    lockedChannel = null;
    releaseHover();
    return;
  }

  if (event.key.toLowerCase() === "m") {
    setMode(page.classList.contains("is-frame") ? "scene" : "frame");
  }
});

window.addEventListener("resize", placeHotspots);
image.addEventListener("load", placeHotspots);

if (image.complete) {
  placeHotspots();
}

const initialFocus = new URLSearchParams(window.location.search).get("focus");
if (initialFocus && hotspots.some((hotspot) => hotspot.dataset.channel === initialFocus)) {
  window.requestAnimationFrame(() => {
    placeHotspots();
    lockedChannel = initialFocus;
    setActiveChannel(initialFocus, { lock: true });
  });
}
