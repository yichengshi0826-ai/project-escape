const channels = {
  fashion: {
    title: "Fashion",
    category: "Garment archive",
    copy: "A sealed clothing object treated as material evidence: texture, silhouette, label, and the private logic of styling.",
    sheet: "Fashion is kept as a physical trace here, closer to a garment study than a portfolio category.",
    entries: ["garment bag study", "silhouette memory", "tag language"],
    focus: { x: "28%", y: "41%" },
  },
  ai: {
    title: "AI",
    category: "Interface studies",
    copy: "A restrained place for AI experiments, model behavior notes, product sketches, and interface language.",
    sheet: "This channel frames AI as a working material: prompts, tools, prototypes, and judgment in the loop.",
    entries: ["model behavior notes", "product prompt tests", "workflow sketches"],
    focus: { x: "51%", y: "35%" },
  },
  philosophy: {
    title: "Philosophy",
    category: "Thinking surface",
    copy: "A paper layer for taste, context, choices, authenticity, and the systems behind personal style.",
    sheet: "Philosophy becomes a quiet index of decisions, not a long essay. It explains why the site looks this way.",
    entries: ["style as method", "choice systems", "context notes"],
    focus: { x: "72%", y: "39%" },
  },
  music: {
    title: "Music",
    category: "Sound memory",
    copy: "A tempo object for repetition, pressure, private weather, and the tracks that shape the site's motion.",
    sheet: "Music controls atmosphere rather than decoration: rhythm, interruption, loop, silence, return.",
    entries: ["tempo references", "listening notes", "ambient loops"],
    focus: { x: "39%", y: "76%" },
  },
  game: {
    title: "Game",
    category: "Prototype entrance",
    copy: "A future playable layer for small loops, save-state rituals, inputs, and game prototype decisions.",
    sheet: "The game area stays honest for now: a doorway to an unfinished but intentional small independent prototype.",
    entries: ["prototype loop", "input memory", "playtest notes"],
    focus: { x: "56%", y: "78%" },
  },
  profile: {
    title: "Profile",
    category: "Builder card",
    copy: "A restrained identity layer for background, contact, working style, and the person operating the archive.",
    sheet: "Profile is deliberately anti-portrait: enough context to understand the maker without breaking the world.",
    entries: ["working style", "contact card", "builder profile"],
    focus: { x: "73%", y: "78%" },
  },
};

const shell = document.querySelector(".theatre-shell");
const noteCategory = document.querySelector("#noteCategory");
const noteTitle = document.querySelector("#noteTitle");
const noteCopy = document.querySelector("#noteCopy");
const sheet = document.querySelector(".archive-sheet");
const sheetKicker = document.querySelector("#sheetKicker");
const sheetTitle = document.querySelector("#sheetTitle");
const sheetCopy = document.querySelector("#sheetCopy");
const sheetEntries = document.querySelector("#sheetEntries");
const sheetClose = document.querySelector(".sheet-close");
const triggers = [...document.querySelectorAll("[data-channel-trigger]")];

let activeId = null;
let openId = null;
let raf = null;
const pointer = {
  currentX: 0,
  currentY: 0,
  targetX: 0,
  targetY: 0,
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function setPointerVars() {
  pointer.currentX += (pointer.targetX - pointer.currentX) * 0.12;
  pointer.currentY += (pointer.targetY - pointer.currentY) * 0.12;

  shell.style.setProperty("--mx", pointer.currentX.toFixed(3));
  shell.style.setProperty("--my", pointer.currentY.toFixed(3));

  if (Math.abs(pointer.targetX - pointer.currentX) > 0.004 || Math.abs(pointer.targetY - pointer.currentY) > 0.004) {
    raf = window.requestAnimationFrame(setPointerVars);
    return;
  }

  raf = null;
}

function schedulePointer(event) {
  const rect = shell.getBoundingClientRect();
  pointer.targetX = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
  pointer.targetY = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);

  if (!raf) {
    raf = window.requestAnimationFrame(setPointerVars);
  }
}

function setFocusPosition(channel) {
  shell.style.setProperty("--active-x", channel.focus.x);
  shell.style.setProperty("--active-y", channel.focus.y);
}

function renderNote(channel) {
  noteCategory.textContent = channel.category;
  noteTitle.textContent = channel.title;
  noteCopy.textContent = channel.copy;
}

function renderSheet(channel) {
  sheetKicker.textContent = channel.category;
  sheetTitle.textContent = channel.title;
  sheetCopy.textContent = channel.sheet;
  sheetEntries.replaceChildren(
    ...channel.entries.map((entry) => {
      const item = document.createElement("li");
      item.textContent = entry;
      return item;
    }),
  );
}

function activate(id) {
  const channel = channels[id];
  if (!channel) return;

  activeId = id;
  shell.dataset.active = id;
  shell.classList.add("has-focus");
  setFocusPosition(channel);
  renderNote(channel);

  triggers.forEach((trigger) => {
    trigger.classList.toggle("is-active", trigger.dataset.channelTrigger === id);
  });
}

function clearFocus() {
  if (openId) return;

  activeId = null;
  shell.dataset.active = "none";
  shell.classList.remove("has-focus");
  shell.style.setProperty("--active-x", "50%");
  shell.style.setProperty("--active-y", "52%");
  noteCategory.textContent = "Private index";
  noteTitle.textContent = "Objects Before Interface";
  noteCopy.textContent = "A quieter homepage direction built around suspended objects, editorial focus, and selective reveal.";
  triggers.forEach((trigger) => trigger.classList.remove("is-active"));
}

function openChannel(id) {
  const channel = channels[id];
  if (!channel) return;

  openId = id;
  activate(id);
  renderSheet(channel);
  shell.dataset.open = "true";
  sheet.setAttribute("aria-hidden", "false");
}

function closeChannel() {
  openId = null;
  shell.dataset.open = "false";
  sheet.setAttribute("aria-hidden", "true");
  clearFocus();
}

triggers.forEach((trigger) => {
  const id = trigger.dataset.channelTrigger;

  trigger.addEventListener("mouseenter", () => activate(id));
  trigger.addEventListener("focus", () => activate(id));
  trigger.addEventListener("mouseleave", clearFocus);
  trigger.addEventListener("click", () => openChannel(id));
});

sheetClose.addEventListener("click", closeChannel);
shell.addEventListener("pointermove", schedulePointer);
shell.addEventListener("pointerleave", () => {
  pointer.targetX = 0;
  pointer.targetY = 0;
  if (!raf) {
    raf = window.requestAnimationFrame(setPointerVars);
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeChannel();
  }
});

setFocusPosition({ focus: { x: "50%", y: "52%" } });
