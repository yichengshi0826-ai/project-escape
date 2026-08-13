const channels = {
  fashion: {
    number: "01",
    title: "Fashion",
    signal: "GARMENT ARCHIVE / SUSPENDED",
    state: "crinkle sleeve, black fabric, retail tag",
    copy: "A sealed garment object that keeps fashion as evidence: material, weight, label, silhouette, and private styling memory.",
    entries: ["Rick Owens trace", "garment bag study", "tag syntax"],
    focus: { x: "31%", y: "35%" },
  },
  ai: {
    number: "02",
    title: "AI",
    signal: "ABSENT DOSSIER / SIGNAL READY",
    state: "transparent plate, waveform, model note",
    copy: "A machine-facing archive for experiments, prompts, model behavior, interface sketches, and signal language.",
    entries: ["waveform plate", "model notes", "interface tests"],
    focus: { x: "55%", y: "28%" },
  },
  philosophy: {
    number: "03",
    title: "Philosophy",
    signal: "STYLE AS METHOD / ANNOTATED",
    state: "torn paper, marginalia, index terms",
    copy: "A thinking surface for taste, choices, context, authenticity, noise, and the parts of style that behave like systems.",
    entries: ["style as method", "choice systems", "marginal notes"],
    focus: { x: "78%", y: "32%" },
  },
  music: {
    number: "04",
    title: "Music",
    signal: "MINI DISC / PLAYLIST INSERT",
    state: "disc case, stars, pink tape fragment",
    copy: "A sound archive for energy, repetition, private weather, and the tracks that shape the site's tempo.",
    entries: ["On Sight", "Long Time", "New Patek"],
    focus: { x: "42%", y: "69%" },
  },
  game: {
    number: "05",
    title: "Game",
    signal: "SAVE FILE / HARDWARE INDEX",
    state: "black memory object, hanging clip, input trace",
    copy: "A future playable prototype entrance: save files, control memory, small loops, and the first game direction tests.",
    entries: ["save ritual", "input memory", "prototype loop"],
    focus: { x: "60%", y: "70%" },
  },
  profile: {
    number: "06",
    title: "Profile",
    signal: "ANTI PORTRAIT / OWNER FOUND",
    state: "identity card, barcode, torn vellum",
    copy: "A restrained identity layer for contact, background, working style, and the person operating the archive.",
    entries: ["Y.S.", "contact card", "builder profile"],
    focus: { x: "82%", y: "71%" },
  },
};

const shell = document.querySelector(".parallel-shell");
const stage = document.querySelector(".suspended-stage");
const readoutTitle = document.querySelector("#readoutTitle");
const readoutSignal = document.querySelector("#readoutSignal");
const readoutState = document.querySelector("#readoutState");
const coordinateLine = document.querySelector("#coordinateLine");
const cursorCopy = document.querySelector(".cursor-copy");
const ambientActive = document.querySelector("#ambientActive");
const ambientSignal = document.querySelector("#ambientSignal");
const ambientMode = document.querySelector("#ambientMode");
const cameraMode = document.querySelector("#cameraMode");
const layer = document.querySelector(".channel-layer");
const layerKicker = document.querySelector("#layerKicker");
const layerTitle = document.querySelector("#layerTitle");
const layerCopy = document.querySelector("#layerCopy");
const layerEntries = document.querySelector("#layerEntries");
const returnButton = document.querySelector(".return-button");
const triggers = [...document.querySelectorAll("[data-channel-trigger]")];
const targets = [...document.querySelectorAll(".object-target")];
const stageObjects = [...document.querySelectorAll(".stage-object")];

let activeId = null;
let openId = null;
let pointerFrame = null;
let switchTimer = null;
let enterTimer = null;
let pointerState = {
  active: false,
  currentX: window.innerWidth / 2,
  currentY: window.innerHeight / 2,
  targetX: window.innerWidth / 2,
  targetY: window.innerHeight / 2,
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function parsePercent(value) {
  return Number(String(value).replace("%", ""));
}

function updateCamera(channel, mode = "track") {
  const stageRect = stage.getBoundingClientRect();
  const focusX = parsePercent(channel.focus.x);
  const focusY = parsePercent(channel.focus.y);
  const intensity = mode === "focus" ? 0.085 : 0.008;
  const panX = ((50 - focusX) / 100) * stageRect.width * intensity;
  const panY = ((52 - focusY) / 100) * stageRect.height * intensity;

  shell.style.setProperty("--camera-pan-x", `${panX}px`);
  shell.style.setProperty("--camera-pan-y", `${panY}px`);
  shell.style.setProperty("--layer-camera-pan-x", `${panX * 0.72}px`);
  shell.style.setProperty("--layer-camera-pan-y", `${panY * 0.66}px`);
}

function resetCamera() {
  shell.style.setProperty("--camera-pan-x", "0px");
  shell.style.setProperty("--camera-pan-y", "0px");
  shell.style.setProperty("--layer-camera-pan-x", "0px");
  shell.style.setProperty("--layer-camera-pan-y", "0px");
}

function updatePointerVariables(x, y) {
  const rect = shell.getBoundingClientRect();
  const normalizedX = ((x - rect.left) / rect.width - 0.5) * 2;
  const normalizedY = ((y - rect.top) / rect.height - 0.5) * 2;
  const safeX = clamp(normalizedX, -1, 1);
  const safeY = clamp(normalizedY, -1, 1);

  shell.style.setProperty("--cursor-x", `${x}px`);
  shell.style.setProperty("--cursor-y", `${y}px`);
  shell.style.setProperty("--ambient-x", `${x}px`);
  shell.style.setProperty("--ambient-y", `${y}px`);
  shell.style.setProperty("--drift-x", `${safeX * -2}px`);
  shell.style.setProperty("--drift-y", `${safeY * -1.5}px`);
  shell.style.setProperty("--field-drift-x", `${safeX * 1.2}px`);
  shell.style.setProperty("--field-drift-y", `${safeY * 0.8}px`);
  shell.style.setProperty("--edge-drift-x", `${safeX * -2}px`);
  shell.style.setProperty("--edge-drift-y", `${safeY * -1.2}px`);
  shell.style.setProperty("--tilt-x", `${safeY * -0.45}deg`);
  shell.style.setProperty("--tilt-y", `${safeX * 0.55}deg`);

  targets.forEach((target) => {
    const depth = Number(target.dataset.depth || 1);
    target.style.setProperty("--target-x", `${safeX * depth * 2.2}px`);
    target.style.setProperty("--target-y", `${safeY * depth * 1.8}px`);
  });

  stageObjects.forEach((object) => {
    const depth = Number(object.dataset.depth || 1);
    object.style.setProperty("--layer-x", `${safeX * depth * 2.8}px`);
    object.style.setProperty("--layer-y", `${safeY * depth * 2.2}px`);
  });
}

function applyPointerMotion() {
  const distanceX = pointerState.targetX - pointerState.currentX;
  const distanceY = pointerState.targetY - pointerState.currentY;
  pointerState.currentX += distanceX * 0.16;
  pointerState.currentY += distanceY * 0.16;
  updatePointerVariables(pointerState.currentX, pointerState.currentY);

  if (pointerState.active && (Math.abs(distanceX) > 0.2 || Math.abs(distanceY) > 0.2)) {
    pointerFrame = window.requestAnimationFrame(applyPointerMotion);
    return;
  }

  pointerFrame = null;
}

function schedulePointerMotion(event) {
  pointerState.active = true;
  pointerState.targetX = event.clientX;
  pointerState.targetY = event.clientY;
  shell.classList.add("has-pointer");
  if (!pointerFrame) {
    pointerFrame = window.requestAnimationFrame(applyPointerMotion);
  }
}

function resetPointerMotion() {
  pointerState.active = false;
  if (pointerFrame) {
    window.cancelAnimationFrame(pointerFrame);
    pointerFrame = null;
  }
  shell.classList.remove("has-pointer");
  shell.style.setProperty("--drift-x", "0px");
  shell.style.setProperty("--drift-y", "0px");
  shell.style.setProperty("--field-drift-x", "0px");
  shell.style.setProperty("--field-drift-y", "0px");
  shell.style.setProperty("--edge-drift-x", "0px");
  shell.style.setProperty("--edge-drift-y", "0px");
  shell.style.setProperty("--tilt-x", "0deg");
  shell.style.setProperty("--tilt-y", "0deg");
  targets.forEach((target) => {
    target.style.setProperty("--target-x", "0px");
    target.style.setProperty("--target-y", "0px");
  });
  stageObjects.forEach((object) => {
    object.style.setProperty("--layer-x", "0px");
    object.style.setProperty("--layer-y", "0px");
  });
}

function setFocus(channel) {
  shell.style.setProperty("--focus-x", channel.focus.x);
  shell.style.setProperty("--focus-y", channel.focus.y);
  shell.style.setProperty("--active-x", channel.focus.x);
  shell.style.setProperty("--active-y", channel.focus.y);
}

function updateReadout(channel) {
  readoutTitle.textContent = channel.title;
  readoutSignal.textContent = channel.signal;
  readoutState.textContent = channel.state;
  const coordinate = `X ${channel.focus.x.replace("%", "")} / Y ${channel.focus.y.replace("%", "")} / OBJECT`;
  coordinateLine.textContent = coordinate;
  cursorCopy.textContent = channel.title;
  ambientActive.textContent = channel.title;
  ambientSignal.textContent = channel.signal;
  ambientMode.textContent = coordinate;
  cameraMode.textContent = openId ? `FOCUS / ${channel.title}` : `TRACK / ${channel.title}`;
}

function updateLayer(channel) {
  layerKicker.textContent = "Channel";
  layerTitle.textContent = channel.title;
  layerCopy.textContent = channel.copy;
  layerEntries.replaceChildren(
    ...channel.entries.map((entry) => {
      const item = document.createElement("li");
      item.textContent = entry;
      return item;
    }),
  );
}

function setActive(id) {
  const didChange = activeId !== id;
  activeId = id;
  const channel = channels[id];
  if (!channel) return;

  shell.classList.add("has-focus");
  shell.dataset.active = id;
  setFocus(channel);
  updateReadout(channel);
  updateCamera(channel, openId === id ? "focus" : "track");

  if (didChange) {
    shell.classList.remove("is-switching");
    window.requestAnimationFrame(() => {
      shell.classList.add("is-switching");
      window.clearTimeout(switchTimer);
      switchTimer = window.setTimeout(() => {
        shell.classList.remove("is-switching");
      }, 560);
    });
  }

  triggers.forEach((trigger) => {
    trigger.classList.toggle("is-active", trigger.dataset.channelTrigger === id);
  });
  stageObjects.forEach((object) => {
    object.classList.toggle("is-active", object.dataset.layer === id);
  });
}

function clearActive() {
  if (openId) return;
  activeId = null;
  shell.classList.remove("has-focus");
  shell.dataset.active = "none";
  shell.style.setProperty("--focus-x", "50%");
  shell.style.setProperty("--focus-y", "52%");
  shell.style.setProperty("--active-x", "50%");
  shell.style.setProperty("--active-y", "52%");
  coordinateLine.textContent = "X 50 / Y 52 / INDEX";
  cursorCopy.textContent = "INDEX";
  ambientActive.textContent = "NONE";
  ambientSignal.textContent = "AWAITING INPUT";
  ambientMode.textContent = "X 50 / Y 52 / INDEX";
  cameraMode.textContent = "WIDE INDEX";
  resetCamera();
  triggers.forEach((trigger) => trigger.classList.remove("is-active"));
  stageObjects.forEach((object) => object.classList.remove("is-active"));
}

function openChannel(id) {
  const channel = channels[id];
  if (!channel) return;
  openId = id;
  setActive(id);
  updateCamera(channel, "focus");
  cameraMode.textContent = `FOCUS / ${channel.title}`;
  updateLayer(channel);
  shell.classList.add("has-open");
  shell.classList.remove("is-entering");
  window.requestAnimationFrame(() => {
    shell.classList.add("is-entering");
    window.clearTimeout(enterTimer);
    enterTimer = window.setTimeout(() => {
      shell.classList.remove("is-entering");
    }, 760);
  });
  layer.setAttribute("aria-hidden", "false");
  shell.dataset.open = id;
}

function closeChannel() {
  openId = null;
  shell.classList.remove("has-open");
  shell.classList.remove("is-entering");
  layer.setAttribute("aria-hidden", "true");
  delete shell.dataset.open;
  cameraMode.textContent = "WIDE INDEX";
  window.clearTimeout(enterTimer);
  clearActive();
}

triggers.forEach((trigger) => {
  const id = trigger.dataset.channelTrigger;
  trigger.addEventListener("mouseenter", () => setActive(id));
  trigger.addEventListener("focus", () => setActive(id));
  trigger.addEventListener("mouseleave", () => {
    trigger.classList.remove("is-pressed");
    clearActive();
  });
  trigger.addEventListener("pointerdown", () => trigger.classList.add("is-pressed"));
  trigger.addEventListener("pointerup", () => trigger.classList.remove("is-pressed"));
  trigger.addEventListener("pointercancel", () => trigger.classList.remove("is-pressed"));
  trigger.addEventListener("click", () => openChannel(id));
});

returnButton.addEventListener("click", closeChannel);

shell.addEventListener("mousemove", schedulePointerMotion);
shell.addEventListener("mouseleave", resetPointerMotion);

window.addEventListener("keydown", (event) => {
  const ids = Object.keys(channels);
  const numeric = Number(event.key);

  if (numeric >= 1 && numeric <= ids.length) {
    openChannel(ids[numeric - 1]);
  }

  if (event.key === "Escape") {
    closeChannel();
  }
});

window.addEventListener("resize", () => {
  if (openId) {
    updateCamera(channels[openId], "focus");
    return;
  }

  if (activeId) {
    updateCamera(channels[activeId], "track");
  }
});
