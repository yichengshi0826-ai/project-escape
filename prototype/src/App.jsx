import { useCallback, useEffect, useRef, useState } from "react";

let threeRuntimePromise;
let threeGltfRuntimePromise;

function loadThreeRuntime() {
  if (!threeRuntimePromise) {
    threeRuntimePromise = import("three").then((THREE) => ({ THREE }));
  }
  return threeRuntimePromise;
}

function loadThreeGltfRuntime() {
  if (!threeGltfRuntimePromise) {
    threeGltfRuntimePromise = Promise.all([import("three"), import("three/examples/jsm/loaders/GLTFLoader.js")]).then(
      ([THREE, { GLTFLoader }]) => ({ THREE, GLTFLoader }),
    );
  }
  return threeGltfRuntimePromise;
}

const channels = [
  {
    id: "fashion",
    number: "01",
    label: "FASHION",
    kind: "Garment archive",
    coordinates: { x: 31, y: 35, width: 25, height: 42 },
    depth: 1.45,
    crop: { bgSize: "400% 238.1%", bgPosition: "24.7% 24.1%" },
    object: "Obscured black garment sleeve",
    signal: "GARMENT ARCHIVE / SUSPENDED",
    state: "Filed as material evidence, not a product card.",
    note: "Fashion is treated as a survival system: weight, restraint, silhouette, material memory, and the way a label becomes a private archive.",
    entries: ["black weight study", "tag grammar", "sealed garment bag"],
    palette: [248, 245, 239],
  },
  {
    id: "ai",
    number: "02",
    label: "AI",
    kind: "Method dossier",
    coordinates: { x: 55, y: 28, width: 19, height: 42 },
    depth: 0.92,
    crop: { bgSize: "526.3% 238.1%", bgPosition: "56.2% 12.1%" },
    object: "AI method atelier sheet",
    signal: "METHOD ATELIER / REVIEW READY",
    state: "Prompt, constraint, output, and review evidence filed.",
    note: "AI is the workbench: small interface tests, prompt traces, evaluation habits, and product decisions made visible instead of magical.",
    entries: ["prompt trace", "constraint ledger", "review habit"],
    palette: [198, 213, 224],
  },
  {
    id: "philosophy",
    number: "03",
    label: "PHILOSOPHY",
    kind: "Annotated fragment",
    coordinates: { x: 78, y: 32, width: 19, height: 40 },
    depth: 1.02,
    crop: { bgSize: "526.3% 250%", bgPosition: "84.6% 20%" },
    object: "Torn marginalia sheet",
    signal: "STYLE AS METHOD / ANNOTATED",
    state: "Kept as a reading surface for design decisions.",
    note: "Philosophy holds the rules behind taste: how choices become systems, where authenticity breaks, and why style is never just decoration.",
    entries: ["style as method", "choice systems", "context notes"],
    palette: [236, 231, 219],
  },
  {
    id: "music",
    number: "04",
    label: "MUSIC",
    kind: "Sound archive",
    coordinates: { x: 42, y: 69, width: 20, height: 28 },
    depth: 1.62,
    crop: { bgSize: "500% 357.1%", bgPosition: "40% 76.4%" },
    object: "Mini disc / pink tape insert",
    signal: "MINI DISC / PLAYLIST INSERT",
    state: "Disc case, stars, pink tape fragment",
    note: "A sound archive for energy, repetition, private weather, and the tracks that shape the site's tempo.",
    entries: ["On Sight", "Black Skinhead", "Long Time", "Stop Breathing", "New Patek", "Fire Alarm"],
    palette: [255, 109, 161],
  },
  {
    id: "game",
    number: "05",
    label: "GAME",
    kind: "Game archive",
    coordinates: { x: 60, y: 70, width: 14, height: 29 },
    depth: 1.18,
    crop: { bgSize: "714.3% 344.8%", bgPosition: "61.6% 78.2%" },
    object: "Black save-file hardware",
    signal: "SAVE FILE / HARDWARE INDEX",
    state: "Playable direction intentionally unselected for V1.",
    note: "Game stays as a disciplined placeholder for a future small prototype: input feel, save-file rituals, short loops, and scope before theme.",
    entries: ["input memory", "save ritual", "loop sketch"],
    palette: [216, 210, 198],
  },
  {
    id: "profile",
    number: "06",
    label: "PROFILE",
    kind: "Identity archive",
    coordinates: { x: 82, y: 71, width: 17, height: 29 },
    depth: 1.38,
    crop: { bgSize: "588.2% 344.8%", bgPosition: "88.6% 79.6%" },
    object: "Transparent ID dossier",
    signal: "ANTI PORTRAIT / OWNER FOUND",
    state: "Identity shown through working method, not a portrait.",
    note: "Profile keeps the author legible: background, contact, AI application work, frontend craft, and the way this project was built.",
    entries: ["Y.S.", "working method", "contact card"],
    palette: [248, 245, 239],
  },
];

const channelMap = Object.fromEntries(channels.map((channel) => [channel.id, channel]));
const channelArchivePages = {
  fashion: {
    intent: "Make taste legible through material decisions instead of trend labels.",
    status: "V1 light archive route; no product catalog yet.",
    records: [
      {
        code: "F01",
        title: "Black Weight Study",
        body: "A note on silhouette, fabric density, restraint, and why the garment is treated as evidence rather than display.",
      },
      {
        code: "F02",
        title: "Tag Grammar",
        body: "Barcode, cord, paper stock, label hierarchy, and the small industrial language around the object.",
      },
      {
        code: "F03",
        title: "Sealed Garment Bag",
        body: "The homepage object stays partially hidden so the archive can talk about atmosphere before product identity.",
      },
    ],
  },
  ai: {
    intent: "Make AI usage visible as a human-guided method: prompt, constraint, output, and review.",
    status: "Method archive active; no signal mountain or case-study layout.",
    records: [
      {
        code: "PRM",
        title: "Prompt",
        body: "Intent is written as a small working note before generation starts.",
      },
      {
        code: "CST",
        title: "Constraint",
        body: "Taste, scope, source, and density limits keep AI output from drifting.",
      },
      {
        code: "REV",
        title: "Review",
        body: "The final layer is judgment: approve, revise, or record what still feels wrong.",
      },
    ],
  },
  philosophy: {
    intent: "Keep the thinking behind the visual system visible and inspectable.",
    status: "V1 light archive route; reading notes stay concise.",
    records: [
      {
        code: "P01",
        title: "Style As Method",
        body: "Style is treated as a repeatable system of choices, constraints, context, and refusal.",
      },
      {
        code: "P02",
        title: "Choice Systems",
        body: "A place to record why a visual decision belongs to the site instead of chasing a reference image.",
      },
      {
        code: "P03",
        title: "Context Notes",
        body: "Short marginal notes for authenticity, taste, noise, and how objects carry memory.",
      },
    ],
  },
  game: {
    intent: "Protect space for a future small playable prototype without pretending the theme is chosen.",
    status: "V1 route is intentionally scoped; no game theme selected.",
    records: [
      {
        code: "G01",
        title: "Input Memory",
        body: "The future game should start from feel: keys, rhythm, response, and a loop small enough to finish.",
      },
      {
        code: "G02",
        title: "Save Ritual",
        body: "Save-file language, cartridges, memory cards, and progress states as visual and interaction material.",
      },
      {
        code: "G03",
        title: "Loop Sketch",
        body: "A placeholder for one playable loop after the personal-site V1 is stable.",
      },
    ],
  },
  profile: {
    intent: "Make the person behind the archive clear without turning the homepage into a resume page.",
    status: "V1 light profile route; contact details can be finalized later.",
    records: [
      {
        code: "R01",
        title: "Y.S.",
        body: "A restrained identity layer for the maker of Project Escape and the design-engineering process behind it.",
      },
      {
        code: "R02",
        title: "Working Method",
        body: "AI-assisted iteration, frontend implementation, visual judgment, QA, and honest scope control.",
      },
      {
        code: "R03",
        title: "Contact Card",
        body: "A future place for the final contact surface, aimed at AI application roles in Hangzhou or Shanghai.",
      },
    ],
  },
};
const defaultFocus = { x: 50, y: 52 };
const darkroomPreviewPath = "/parallel/darkroom-stage-spotlight-preview.html";
const homeLayerLabPath = "/parallel/home-layer-lab.html";
const darkroomStageManifest = {
  ariaLabel: "Darkroom Stage Spotlight direction preview",
  panel: {
    closeLabel: "Close channel panel",
    entriesLimit: 6,
    actions: {
      music: { label: "Enter Music", path: "/music" },
    },
  },
  layers: [
    {
      id: "base-composite",
      kind: "background",
      className: "darkroom-stage-base-layer",
      src: "/assets/darkroom-stage-v15-hanging.png?v=v15-hanging",
    },
    {
      id: "mobile-fallback",
      kind: "image",
      className: "darkroom-stage-mobile-image",
      alt: "Project Escape Object Index Atelier homepage with six suspended archive objects",
      fetchPriority: "high",
      src: "/assets/darkroom-stage-v15-hanging.png?v=v15-hanging",
    },
    {
      id: "focus-field",
      kind: "focus",
      className: "darkroom-focus-field",
      defaultFocus,
    },
  ],
  channels: [
    {
      id: "fashion",
      label: "Fashion",
      frame: { x: 28.5, y: 5, width: 21, height: 52 },
      mobileFrame: { x: 26.9, y: 6.2, width: 19.6, height: 48.8 },
      focus: { x: 39, y: 31 },
      motion: { x: 12, y: 8, lift: 10, scale: 1.014, rotate: -1.8 },
      hotspot: {
        clipPath: "polygon(1% 2%, 78% 6%, 94% 15%, 100% 82%, 86% 94%, 17% 90%, 0% 82%, 0% 17%)",
      },
      visualLayers: [
        {
          id: "object",
          className: "darkroom-object-layer",
          src: "/assets/darkroom-stage-layers-v16/fashion-layer.png?v=v16-object",
        },
      ],
    },
    {
      id: "ai",
      label: "AI",
      frame: { x: 52.5, y: 12, width: 13.5, height: 39 },
      mobileFrame: { x: 52.4, y: 14.6, width: 12.4, height: 35.8 },
      focus: { x: 59.3, y: 31.5 },
      motion: { x: 7, y: 5, lift: 8, scale: 1.012, rotate: 0.8 },
      hotspot: {
        clipPath: "polygon(18% 3%, 34% 0, 55% 5%, 77% 2%, 95% 30%, 89% 80%, 74% 96%, 30% 97%, 12% 84%, 5% 24%)",
      },
      visualLayers: [
        {
          id: "object",
          className: "darkroom-object-layer",
          src: "/assets/darkroom-stage-layers-v16/ai-layer.png?v=v16-object",
        },
      ],
    },
    {
      id: "philosophy",
      label: "Philosophy",
      frame: { x: 70, y: 6.5, width: 19, height: 43 },
      mobileFrame: { x: 68.5, y: 7.2, width: 17.8, height: 39.8 },
      focus: { x: 79.5, y: 28 },
      motion: { x: 6, y: 4, lift: 7, scale: 1.01, rotate: 1.4 },
      hotspot: {
        clipPath: "polygon(15% 3%, 84% 0, 99% 14%, 96% 84%, 87% 94%, 24% 98%, 7% 86%, 3% 19%)",
      },
      visualLayers: [
        {
          id: "object",
          className: "darkroom-object-layer",
          src: "/assets/darkroom-stage-layers-v16/philosophy-layer.png?v=v16-object",
        },
      ],
    },
    {
      id: "music",
      label: "Music",
      frame: { x: 38, y: 55.5, width: 18, height: 30 },
      mobileFrame: { x: 36.2, y: 56.2, width: 16.6, height: 25.8 },
      focus: { x: 47, y: 70.5 },
      motion: { x: 9, y: 6, lift: 8, scale: 1.012, rotate: -0.8 },
      hotspot: {
        clipPath: "polygon(7% 12%, 90% 8%, 97% 88%, 7% 94%)",
      },
      visualLayers: [
        {
          id: "object",
          className: "darkroom-object-layer",
          src: "/assets/darkroom-stage-layers-v16/music-layer.png?v=v16-object",
        },
      ],
    },
    {
      id: "game",
      label: "Game",
      frame: { x: 58.5, y: 57, width: 10.5, height: 31 },
      mobileFrame: { x: 57.2, y: 58.2, width: 9.8, height: 27.2 },
      focus: { x: 63.8, y: 72.5 },
      motion: { x: 5, y: 4, lift: 6, scale: 1.01, rotate: -0.2 },
      hotspot: {
        clipPath: "polygon(30% 5%, 73% 5%, 81% 92%, 63% 98%, 35% 98%, 22% 92%, 21% 35%)",
      },
      visualLayers: [
        {
          id: "object",
          className: "darkroom-object-layer",
          src: "/assets/darkroom-stage-layers-v16/game-layer.png?v=v16-object",
        },
      ],
    },
    {
      id: "profile",
      label: "Profile",
      frame: { x: 77, y: 58, width: 11.5, height: 29 },
      mobileFrame: { x: 71.5, y: 57.6, width: 10.8, height: 27.4 },
      focus: { x: 82.8, y: 72.5 },
      motion: { x: 7, y: 5, lift: 7, scale: 1.011, rotate: 0.9 },
      hotspot: {
        clipPath: "polygon(34% 3%, 72% 3%, 90% 23%, 94% 79%, 82% 96%, 36% 98%, 16% 92%, 7% 78%, 8% 35%, 17% 14%)",
      },
      visualLayers: [
        {
          id: "object",
          className: "darkroom-object-layer",
          src: "/assets/darkroom-stage-layers-v16/profile-layer.png?v=v16-object",
        },
      ],
    },
  ],
};
const layerLabBlendModes = ["normal", "screen", "lighten", "multiply", "overlay", "soft-light"];
const layerLabCandidates = [
  {
    id: "none",
    group: "Baseline",
    label: "No candidate",
    scope: "none",
    defaultOpacity: 0,
    defaultBlendMode: "normal",
    note: "approved live",
  },
  {
    id: "room-base",
    group: "Stage plates",
    label: "Room base",
    scope: "stage",
    src: "/assets/darkroom-spatial-backdrop.png?v=room-base",
    defaultOpacity: 0.4,
    defaultBlendMode: "normal",
    note: "empty room",
  },
  {
    id: "atmosphere-v16",
    group: "Stage plates",
    label: "V16 atmosphere",
    scope: "stage",
    src: "/assets/darkroom-stage-v16-wide-composite-no-title.png?v=v16-no-title",
    defaultOpacity: 0.16,
    defaultBlendMode: "screen",
    note: "no-title plate",
  },
  {
    id: "depth-plate",
    group: "Stage plates",
    label: "Depth plate",
    scope: "stage",
    src: "/assets/darkroom-stage-depth-plate.png?v=depth-plate",
    defaultOpacity: 0.12,
    defaultBlendMode: "screen",
    note: "candidate matte",
  },
  ...darkroomStageManifest.channels.map((channel) => ({
    id: `${channel.id}-trace`,
    group: "Trace masks",
    label: `${channel.label} trace`,
    scope: "channel",
    channelId: channel.id,
    src: `/assets/darkroom-stage-traces/${channel.id}-trace.png?v=trace`,
    defaultOpacity: 0.18,
    defaultBlendMode: "screen",
    note: "outline test",
  })),
  ...darkroomStageManifest.channels.map((channel) => ({
    id: `${channel.id}-object`,
    group: "Object crops",
    label: `${channel.label} crop`,
    scope: "channel",
    channelId: channel.id,
    src: channel.visualLayers?.[0]?.src,
    defaultOpacity: 0.14,
    defaultBlendMode: "screen",
    note: "blocked from live",
  })),
];
const defaultAiArchiveViewId = "constraint";
const aiMethodCase = {
  code: "Case 01",
  title: "Homepage Rescue",
  date: "26.07.04",
  summary: "When layer experiments made the homepage worse, AI was used to slow the process down: name the failure, protect the approved visual, and turn the AI route into evidence of method.",
};
const aiArchiveViews = [
  {
    id: "prompt",
    code: "01",
    label: "Prompt",
    title: "Prompt Trace",
    status: "INTENT WRITTEN",
    signal: "PRM 01 / HOMEPAGE RESCUE",
    body: "The prompt was not to make another pretty screen. It was to explain why the project felt stuck, preserve the original atmosphere, and find a smaller next step that could actually ship.",
    artifact: "intent slip",
    note: "The homepage layer split damaged the original mood. Help recover a maintainable direction without pretending the broken version is good.",
    meta: "recover / protect / reduce / ship",
    annotation: "Keep the user's discomfort as evidence.",
    stats: [
      { label: "Intent", value: "recover direction" },
      { label: "Tone", value: "honest critique" },
    ],
    records: ["failure named", "source protected", "next step scoped"],
  },
  {
    id: "constraint",
    code: "02",
    label: "Constraint",
    title: "Constraint Ledger",
    status: "BOUNDARIES SET",
    signal: "CST 02 / SOURCE CONTROL",
    body: "The useful part of AI was not invention. It was constraint: keep the approved homepage composite, stop forcing fake layers, remove the signal-mountain direction, and lower the visual weight.",
    artifact: "boundary ledger",
    note: "Preserve the v15 homepage. Use AI for judgment and structure, not for covering weak assets with more effects.",
    meta: "scope / density / palette / motion",
    ledger: ["Protect / approved composite", "Reject / fake layer split", "Remove / signal mountain", "Keep / light method archive"],
    annotation: "Do not repair bad assets with more effects.",
    stats: [
      { label: "Guard", value: "source of truth" },
      { label: "Risk", value: "visual drift" },
    ],
    records: ["composite", "scope", "weight", "route"],
  },
  {
    id: "output",
    code: "03",
    label: "Output",
    title: "Output Contact Sheet",
    status: "VARIANT COMPARED",
    signal: "OUT 03 / CONTROLLED ROUTE",
    body: "The output became a controlled route instead of another homepage surgery: a quiet archive page that can hold Prompt, Constraint, Output, and Review without breaking the main visual system.",
    artifact: "contact sheet",
    note: "Move the AI story into its own opened page. Keep the homepage intact. Make the process visible.",
    meta: "variant / screenshot / build / route",
    proofImage: "/assets/darkroom-stage-v15-hanging.png",
    proofLabel: "approved homepage protected / AI route separated",
    annotation: "Separate the proof route from the homepage.",
    stats: [
      { label: "Route", value: "/ai" },
      { label: "Surface", value: "method archive" },
    ],
    records: ["variant 3", "route proof", "mobile pass"],
  },
  {
    id: "review",
    code: "04",
    label: "Review",
    title: "Review Mark",
    status: "JUDGMENT APPLIED",
    signal: "REV 04 / APPROVE OR REVISE",
    body: "The human decision stayed visible: reject what looked busy or fake, keep what made the process legible, and record the next polish as material depth rather than another concept reset.",
    artifact: "review stamp",
    note: "AI helped organize the options, but the approval was visual judgment: calm page, real route, honest status.",
    meta: "clarity / purpose / coherence / utility",
    reviewItems: [
      { label: "Original mood", value: "protect" },
      { label: "Fake layering", value: "reject" },
      { label: "AI route", value: "approve" },
      { label: "Texture depth", value: "revise" },
      { label: "Mobile fit", value: "pass" },
    ],
    annotation: "Approved as direction. Needs tactile proof.",
    stats: [
      { label: "Decision", value: "approve route" },
      { label: "Next", value: "content depth" },
    ],
    records: ["protect", "reject", "approve", "revise"],
  },
];

const musicAlbums = [
  {
    id: "yeezus",
    code: "Y-13",
    assetSlot: "album-slot-01",
    title: "Yeezus",
    artist: "Ye",
    year: "2013",
    medium: "Industrial sleeve",
    accent: "#d8d1c7",
    shadow: "#141414",
    tilt: "-2.8deg",
    lift: "8px",
    tracks: ["On Sight", "Black Skinhead", "New Slaves"],
    note: "Hard edges, pressure, static, and the feeling of a metal door opening too fast.",
  },
  {
    id: "die-lit",
    code: "C-18",
    assetSlot: "album-slot-02",
    title: "Die Lit",
    artist: "Playboi Carti",
    year: "2018",
    medium: "Live contact sheet",
    accent: "#f2f0e8",
    shadow: "#2b2b2b",
    tilt: "1.6deg",
    lift: "0px",
    tracks: ["Long Time", "R.I.P.", "Shoota"],
    note: "Air, repetition, crowd blur, and the kind of intro that feels like a door into a new room.",
  },
  {
    id: "whole-lotta-red",
    code: "R-20",
    assetSlot: "album-slot-03",
    title: "Whole Lotta Red",
    artist: "Playboi Carti",
    year: "2020",
    medium: "Red night issue",
    accent: "#ff3e4d",
    shadow: "#190708",
    tilt: "-1.2deg",
    lift: "15px",
    tracks: ["Stop Breathing", "Rockstar Made", "Sky"],
    note: "Compressed red light, punk pacing, and a room that refuses to sit still.",
  },
  {
    id: "pink-tape",
    code: "U-23",
    assetSlot: "album-slot-04",
    title: "Pink Tape",
    artist: "Lil Uzi Vert",
    year: "2023",
    medium: "Star tape insert",
    accent: "#ff6da1",
    shadow: "#24121b",
    tilt: "2.2deg",
    lift: "5px",
    tracks: ["Fire Alarm", "Flooded The Face", "Suicide Doors"],
    note: "Hot-pink fragments, stars, warning labels, and a louder version of private weather.",
  },
  {
    id: "luv-is-rage-2",
    code: "U-17",
    assetSlot: "album-slot-05",
    title: "Luv Is Rage 2",
    artist: "Lil Uzi Vert",
    year: "2017",
    medium: "Heartbreak scan",
    accent: "#c9b6ff",
    shadow: "#15101f",
    tilt: "-0.6deg",
    lift: "12px",
    tracks: ["XO Tour Llif3", "The Way Life Goes", "Sauce It Up"],
    note: "Glossy sadness, small melodies, and the clean line between energy and ache.",
  },
  {
    id: "donda",
    code: "D-21",
    assetSlot: "album-slot-06",
    title: "Donda",
    artist: "Ye",
    year: "2021",
    medium: "Black field",
    accent: "#8d8d86",
    shadow: "#050505",
    tilt: "0.8deg",
    lift: "2px",
    tracks: ["Off The Grid", "Hurricane", "Come To Life"],
    note: "A blank black cover as a listening room: absence, scale, and a long echo.",
  },
];

const musicPosters = [
  {
    id: "star-map",
    code: "POSTER 01",
    assetSlot: "poster-slot-01",
    title: "Pink Star Map",
    state: "tape corners / white stars",
    note: "A wall signal for the Uzi side of the room: pink scraps, warning language, and fast glitter.",
    x: "7%",
    y: "8%",
    width: "26%",
    height: "48%",
    accent: "#ff6da1",
  },
  {
    id: "red-flyer",
    code: "POSTER 02",
    assetSlot: "poster-slot-02",
    title: "Red Night Flyer",
    state: "folded paper / red ink",
    note: "Carti energy as a paper object: live noise, tilted type, and red field pressure.",
    x: "38%",
    y: "16%",
    width: "22%",
    height: "38%",
    accent: "#ff3e4d",
  },
  {
    id: "black-field",
    code: "POSTER 03",
    assetSlot: "poster-slot-03",
    title: "Black Field Note",
    state: "matte wall / silver pin",
    note: "The quieter Ye side: minimal, heavy, almost empty, with the sound implied by the room.",
    x: "66%",
    y: "7%",
    width: "24%",
    height: "46%",
    accent: "#d8d1c7",
  },
];

const musicObjects = [
  {
    id: "mascot",
    code: "OBJ 01",
    title: "Floating Bear",
    state: "v69 mascot / natural flight step",
    note: "The main character object for the room: a Graduation-inspired floating mascot with a cleaner airborne leg read and a less parallel foot line.",
    accent: "#ffe0a3",
  },
  {
    id: "cabinet",
    code: "OBJ 02",
    title: "Gallery Cabinet",
    state: "dark walnut / satin trim drawers",
    note: "The main display surface for album inserts: a quieter gallery cabinet built to make real cover art feel collected instead of decorative.",
    accent: "#958d7d",
  },
  {
    id: "sky-window",
    code: "OBJ 03",
    title: "Sky Window",
    state: "purple sunset / muted pin stars",
    note: "A room-scale Graduation sky anchor: soft motion, controlled color, and enough negative space to keep the bear and future artwork in focus.",
    accent: "#f0568a",
  },
];

const musicSlotSurfaces = {
  "album-slot-01": ["cabinet_frame_left_slot_art"],
  "album-slot-02": ["cabinet_frame_front_slot_art"],
  "album-slot-03": ["loose_album_stack_slot_art"],
  "album-slot-04": ["small_round_table_frame_slot_art"],
  "album-slot-05": ["crate_frame_right_slot_art"],
  "album-slot-06": ["record_crate_3_album_slot_art"],
  "poster-slot-01": ["wall_frame_tall_gold_slot_art"],
  "poster-slot-02": ["wall_frame_tall_dark_slot_art"],
  "poster-slot-03": ["wall_frame_right_wide_slot_art"],
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function rectVars(frame, prefix) {
  return {
    [`--${prefix}-x`]: `${frame.x}%`,
    [`--${prefix}-y`]: `${frame.y}%`,
    [`--${prefix}-w`]: `${frame.width}%`,
    [`--${prefix}-h`]: `${frame.height}%`,
  };
}

function FluidLayer({ activeChannel, cursor }) {
  const canvasRef = useRef(null);
  const configRef = useRef({
    color: [248, 245, 239],
    focusX: defaultFocus.x,
    focusY: defaultFocus.y,
    cursor,
  });

  useEffect(() => {
    configRef.current = {
      color: activeChannel?.palette || [248, 245, 239],
      focusX: activeChannel?.coordinates.x || defaultFocus.x,
      focusY: activeChannel?.coordinates.y || defaultFocus.y,
      cursor,
    };
  }, [activeChannel, cursor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context || reducedMotion) return undefined;

    let frame = 0;
    let width = 1;
    let height = 1;
    const startedAt = performance.now();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const drawRibbon = (time, color, focusX, focusY, pointerX, pointerY) => {
      context.save();
      context.globalCompositeOperation = "screen";

      for (let layer = 0; layer < 9; layer += 1) {
        const depth = layer / 8;
        const baseY = height * (0.16 + depth * 0.74);
        const lineAlpha = 0.052 + depth * 0.018;
        const phase = time * (0.32 + layer * 0.018) + layer * 1.71;
        const cursorPull = Math.sin(time * 0.47 + layer) * 9;

        context.beginPath();

        for (let point = 0; point <= 92; point += 1) {
          const progress = point / 92;
          const x = progress * width;
          const focusDistance = (x - focusX) / Math.max(width * 0.42, 1);
          const pointerDistance = (x - pointerX) / Math.max(width * 0.5, 1);
          const swell = Math.exp(-focusDistance * focusDistance) * 22;
          const cursorWave = Math.exp(-pointerDistance * pointerDistance) * cursorPull;
          const slowWave = Math.sin(progress * 9.2 + phase) * (7 + depth * 9);
          const counterWave = Math.sin(progress * 21 - time * 0.24 + layer * 0.9) * (2.5 + depth * 4);
          const longWave = Math.sin(progress * 3.2 - time * 0.18 + focusY * 0.01) * 10;
          const y = baseY + slowWave + counterWave + longWave - swell * Math.sin(progress * Math.PI) + cursorWave;

          if (point === 0) {
            context.moveTo(x, y);
          } else {
            context.lineTo(x, y);
          }
        }

        context.lineWidth = 0.42 + (layer % 3) * 0.22;
        context.strokeStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${lineAlpha})`;
        context.stroke();
      }

      for (let ring = 0; ring < 4; ring += 1) {
        const radius = 86 + ring * 54 + Math.sin(time * 0.5 + ring) * 9;
        const lift = Math.sin(time * 0.38 + ring * 1.6) * 20;
        context.beginPath();
        context.ellipse(focusX, focusY + lift, radius * 1.38, radius * 0.44, Math.sin(time * 0.11) * 0.2, 0, Math.PI * 2);
        context.lineWidth = 0.6;
        context.strokeStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${0.032 + ring * 0.01})`;
        context.stroke();
      }

      context.beginPath();
      context.moveTo(focusX - 260, focusY + Math.sin(time * 0.7) * 28);
      context.bezierCurveTo(
        focusX - 130,
        focusY - 120 + Math.sin(time * 0.5) * 24,
        pointerX + 70,
        pointerY + 90 + Math.cos(time * 0.38) * 22,
        focusX + 270,
        focusY + Math.cos(time * 0.6) * 30,
      );
      context.lineWidth = 1.2;
      context.strokeStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, 0.09)`;
      context.stroke();

      context.restore();
    };

    const render = (now) => {
      const time = (now - startedAt) / 1000;
      const config = configRef.current;
      const rect = canvas.getBoundingClientRect();
      const focusX = (config.focusX / 100) * width;
      const focusY = (config.focusY / 100) * height;
      const pointerX = config.cursor.visible ? clamp(config.cursor.x - rect.left, 0, width) : focusX;
      const pointerY = config.cursor.visible ? clamp(config.cursor.y - rect.top, 0, height) : focusY;

      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);
      drawRibbon(time, config.color, focusX, focusY, pointerX, pointerY);
      frame = window.requestAnimationFrame(render);
    };

    frame = window.requestAnimationFrame(render);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas aria-hidden="true" className="fluid-canvas" ref={canvasRef} />;
}

const aiSignalModes = {
  signal: 0.04,
  prompt: 0.3,
  interface: 0.58,
  evaluation: 0.82,
};

const aiSignalVertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const aiSignalFragmentShader = `
  precision highp float;

  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uTime;
  uniform float uMode;
  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.86, -0.5, 0.5, 0.86);
    for (int i = 0; i < 5; i++) {
      value += amp * noise(p);
      p = rot * p * 2.04 + 0.17;
      amp *= 0.52;
    }
    return value;
  }

  float lineBand(float value, float width) {
    float band = abs(fract(value) - 0.5);
    return 1.0 - smoothstep(width, width + 0.018, band);
  }

  vec3 spectralInk(float t) {
    vec3 graphite = vec3(0.006, 0.008, 0.009);
    vec3 pearl = vec3(0.74, 0.86, 0.84);
    vec3 cold = vec3(0.16, 0.64, 0.66);
    vec3 violet = vec3(0.64, 0.2, 0.54);
    vec3 ember = vec3(0.88, 0.42, 0.24);
    vec3 color = mix(graphite, pearl, smoothstep(0.06, 0.42, t) * 0.72);
    color = mix(color, cold, smoothstep(0.34, 0.62, t) * 0.44);
    color = mix(color, violet, smoothstep(0.66, 0.88, t) * 0.42);
    color = mix(color, ember, smoothstep(0.84, 1.0, t) * 0.18);
    return color;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 st = vec2((uv.x - 0.5) * aspect, uv.y - 0.5) * 2.0;
    vec2 pointer = vec2((uPointer.x - 0.5) * aspect, uPointer.y - 0.5) * 2.0;

    float time = uTime * (0.12 + uMode * 0.055);
    float pointerPull = exp(-dot(st - pointer, st - pointer) * 8.0) * uPointerActive;
    vec2 flow = vec2(time * 0.24, -time * 0.12);
    float lowNoise = fbm(st * 1.18 + flow + vec2(uMode * 3.0, 0.0));
    float highNoise = fbm(st * 4.4 - flow * 1.8 + vec2(0.0, uMode * 5.0));

    float sweep = st.y
      + 0.16 * sin(st.x * 1.82 + time * 1.6 + uMode * 4.2)
      + 0.07 * sin(st.x * 4.7 - time * 1.1)
      + (lowNoise - 0.5) * 0.34
      + (highNoise - 0.5) * 0.085
      - pointerPull * 0.24;

    float sheetMask = smoothstep(1.55, 0.25, abs(st.x * 0.68)) * smoothstep(0.98, 0.06, abs(sweep));
    float linePhase = sweep * (15.5 + uMode * 2.6) + lowNoise * 2.8 - time * 0.45;
    float finePhase = sweep * 42.0 + highNoise * 3.4 + st.x * 0.7;
    float mainLines = lineBand(linePhase, 0.018) * sheetMask;
    float fineLines = lineBand(finePhase, 0.006) * sheetMask * 0.48;
    float ridge = (1.0 - smoothstep(0.015, 0.18, abs(abs(sweep) - 0.42 + highNoise * 0.05))) * sheetMask;
    float halo = exp(-abs(sweep) * 3.2) * sheetMask;

    vec2 nodeA = vec2(-0.42, 0.06 + sin(time * 1.7) * 0.05);
    vec2 nodeB = vec2(0.34, -0.18 + cos(time * 1.3 + uMode) * 0.04);
    float nodeGlow =
      exp(-dot(st - nodeA, st - nodeA) * 16.0) * 0.24 +
      exp(-dot(st - nodeB, st - nodeB) * 22.0) * 0.18;
    nodeGlow *= sheetMask + 0.18;

    float signal = clamp(mainLines * 0.92 + fineLines * 0.36 + ridge * 0.52 + halo * 0.14 + nodeGlow + pointerPull * 0.2, 0.0, 1.0);
    vec3 color = vec3(0.004, 0.005, 0.006);
    color += vec3(0.018, 0.024, 0.026) * smoothstep(1.45, 0.2, length(st * vec2(0.62, 0.9)));
    color += spectralInk(signal + uMode * 0.04) * signal;
    color += vec3(0.09, 0.26, 0.28) * halo * (0.14 + uMode * 0.08);
    color += vec3(0.52, 0.12, 0.38) * ridge * 0.16;
    color += vec3(0.84, 0.9, 0.82) * mainLines * 0.18;

    float leftBeam = smoothstep(0.09, 0.0, abs(uv.x - 0.19)) * smoothstep(0.95, 0.25, uv.y) * 0.16;
    float scan = sin((uv.y + uTime * 0.008) * uResolution.y * 0.8) * 0.007;
    float grain = (hash(uv * uResolution.xy + uTime * 0.2) - 0.5) * 0.035;
    float vignette = smoothstep(1.38, 0.24, length(st * vec2(0.74, 1.06)));

    color += leftBeam * vec3(0.34, 0.45, 0.42);
    color *= 0.42 + vignette * 0.88;
    color += scan + grain;
    color = pow(max(color, vec3(0.0)), vec3(1.08));

    gl_FragColor = vec4(color, 1.0);
  }
`;

function AiSignalWebGLScene({ activeView, compact = false }) {
  const hostRef = useRef(null);
  const materialRef = useRef(null);

  useEffect(() => {
    let cleanup = () => {};
    let cancelled = false;

    loadThreeRuntime().then(({ THREE }) => {
      if (cancelled) return;

      const host = hostRef.current;
      if (!host) return;

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const renderer = new THREE.WebGLRenderer({
        alpha: false,
        antialias: false,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact ? 1.35 : 1.7));
      renderer.setClearColor(0x020406, 1);
      renderer.domElement.className = "ai-signal-webgl-canvas";
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const uniforms = {
        uResolution: { value: new THREE.Vector2(1, 1) },
        uPointer: { value: new THREE.Vector2(0.46, 0.54) },
        uPointerActive: { value: 0 },
        uTime: { value: 0 },
        uMode: { value: aiSignalModes[activeView?.id] || aiSignalModes.signal },
      };
      const material = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: aiSignalVertexShader,
        fragmentShader: aiSignalFragmentShader,
        depthTest: false,
        depthWrite: false,
      });
      materialRef.current = material;

      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
      scene.add(mesh);

      const resize = () => {
        const rect = host.getBoundingClientRect();
        const width = Math.max(1, Math.floor(rect.width));
        const height = Math.max(1, Math.floor(rect.height));
        renderer.setSize(width, height, false);
        uniforms.uResolution.value.set(width, height);
      };

      const updatePointer = (event) => {
        const rect = host.getBoundingClientRect();
        const x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
        const y = clamp(1 - (event.clientY - rect.top) / rect.height, 0, 1);
        uniforms.uPointer.value.set(x, y);
        uniforms.uPointerActive.value = 1;
      };

      const clearPointer = () => {
        uniforms.uPointerActive.value = 0;
      };

      const observer = new ResizeObserver(resize);
      observer.observe(host);
      host.addEventListener("pointermove", updatePointer);
      host.addEventListener("pointerleave", clearPointer);
      resize();

      let frame = 0;
      const startedAt = performance.now();
      const render = (now) => {
        uniforms.uTime.value = reducedMotion ? 8 : (now - startedAt) / 1000;
        uniforms.uPointerActive.value += (0 - uniforms.uPointerActive.value) * 0.018;
        renderer.render(scene, camera);
        frame = window.requestAnimationFrame(render);
      };
      frame = window.requestAnimationFrame(render);

      cleanup = () => {
        observer.disconnect();
        window.cancelAnimationFrame(frame);
        host.removeEventListener("pointermove", updatePointer);
        host.removeEventListener("pointerleave", clearPointer);
        mesh.geometry.dispose();
        material.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        materialRef.current = null;
      };
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [activeView?.id, compact]);

  useEffect(() => {
    const material = materialRef.current;
    if (!material) return;
    material.uniforms.uMode.value = aiSignalModes[activeView?.id] || aiSignalModes.signal;
  }, [activeView?.id]);

  return (
    <div className={compact ? "ai-signal-webgl is-compact" : "ai-signal-webgl"} ref={hostRef}>
      <div className="ai-signal-webgl-caption" aria-hidden="true">
        <span>{activeView?.code || "SIG"} / FIELD STUDY</span>
        <b>{activeView?.title || "Signal Field"}</b>
      </div>
    </div>
  );
}

function AiSignalField({ activeView }) {
  return (
    <section className="ai-signal-field has-local-webgl" aria-label="AI Signal Field">
      <AiSignalWebGLScene activeView={activeView} compact />
      <div className="ai-signal-field-overlay">
        <span>{activeView.signal}</span>
        <b>LOCAL WEBGL</b>
        <p>Three.js shader field with cursor-reactive heat distortion.</p>
      </div>
    </section>
  );
}

function AiArchiveLayer({ channel, onBack, onNavigate }) {
  const [activeViewId, setActiveViewId] = useState(defaultAiArchiveViewId);
  const [isReady, setIsReady] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const stageRef = useRef(null);
  const pointerFrameRef = useRef(0);
  const exitTimerRef = useRef(0);
  const activeView = aiArchiveViews.find((view) => view.id === activeViewId) || aiArchiveViews[0];
  const activeViewIndex = Math.max(0, aiArchiveViews.findIndex((view) => view.id === activeView.id));
  const relatedChannels = channels.filter((entry) => entry.id !== channel?.id);
  const handleBack = onBack || (() => {});
  const handleNavigate = onNavigate || (() => {});

  const resetPointer = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    window.cancelAnimationFrame(pointerFrameRef.current);
    pointerFrameRef.current = window.requestAnimationFrame(() => {
      stage.style.setProperty("--ai-pointer-x", "0px");
      stage.style.setProperty("--ai-pointer-y", "0px");
      stage.style.setProperty("--ai-tilt-x", "0deg");
      stage.style.setProperty("--ai-tilt-y", "0deg");
    });
  }, []);

  const handlePointerMove = useCallback((event) => {
    if (event.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stage = stageRef.current;
    if (!stage) return;

    const rect = stage.getBoundingClientRect();
    const x = clamp(((event.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1, -1, 1);
    const y = clamp(((event.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1, -1, 1);

    window.cancelAnimationFrame(pointerFrameRef.current);
    pointerFrameRef.current = window.requestAnimationFrame(() => {
      stage.style.setProperty("--ai-pointer-x", `${(x * 3.2).toFixed(2)}px`);
      stage.style.setProperty("--ai-pointer-y", `${(y * 2.4).toFixed(2)}px`);
      stage.style.setProperty("--ai-tilt-x", `${(-y * 0.38).toFixed(3)}deg`);
      stage.style.setProperty("--ai-tilt-y", `${(x * 0.52).toFixed(3)}deg`);
    });
  }, []);

  const handleTabKeyDown = useCallback((event, index) => {
    const lastIndex = aiArchiveViews.length - 1;
    let nextIndex = index;

    if (event.key === "ArrowDown" || event.key === "ArrowRight") nextIndex = index === lastIndex ? 0 : index + 1;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") nextIndex = index === 0 ? lastIndex : index - 1;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = lastIndex;
    else return;

    event.preventDefault();
    const nextView = aiArchiveViews[nextIndex];
    setActiveViewId(nextView.id);
    window.requestAnimationFrame(() => document.getElementById(`ai-method-tab-${nextView.id}`)?.focus());
  }, []);

  const beginExit = useCallback((callback) => {
    if (isLeaving) return;
    setIsLeaving(true);
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 280;
    exitTimerRef.current = window.setTimeout(callback, delay);
  }, [isLeaving]);

  useEffect(() => {
    setActiveViewId(defaultAiArchiveViewId);
  }, [channel?.id]);

  useEffect(() => () => {
    window.cancelAnimationFrame(pointerFrameRef.current);
    window.clearTimeout(exitTimerRef.current);
  }, []);

  return (
    <main
      aria-busy={!isReady}
      aria-label="AI Sealed Dossier"
      className={`ai-method-archive-page${isReady ? " is-ready" : ""}${isLeaving ? " is-leaving" : ""}`}
      data-fragment={activeView.id}
      style={{ "--ai-active-index": activeViewIndex }}
    >
      <nav className="ai-method-nav" aria-label="AI method navigation">
        <button
          className="ai-method-return"
          disabled={isLeaving}
          onClick={() => beginExit(handleBack)}
          type="button"
        >
          Index
        </button>
        <div aria-label="Other channels">
          {relatedChannels.map((entry) => (
            <button
              disabled={isLeaving}
              key={entry.id}
              onClick={() => beginExit(() => handleNavigate(entry.id === "music" ? "/music" : `/${entry.id}`))}
              type="button"
            >
              {entry.label}
            </button>
          ))}
        </div>
      </nav>

      <section
        className="ai-method-dossier-route"
        aria-label="AI method sealed dossier"
        onPointerLeave={resetPointer}
        onPointerMove={handlePointerMove}
      >
        <header className="ai-method-title">
          <p>Project Escape</p>
          <h1>AI</h1>
          <span>{aiMethodCase.code} / Method Dossier</span>
          <aside
            aria-labelledby={`ai-method-tab-${activeView.id}`}
            className="ai-method-active-slip"
            id="ai-method-active-panel"
            aria-live="polite"
            role="tabpanel"
          >
            <div className="ai-method-active-slip-content" key={activeView.id}>
              <b>{activeView.code} / {activeView.label}</b>
              <p>{activeView.annotation}</p>
              <span>{activeView.status}</span>
            </div>
          </aside>
        </header>

        <div className="ai-method-dossier-stage" ref={stageRef}>
          <img
            alt="Sealed translucent AI method dossier with clipped tag, paper layers, tabs, and approval stamp"
            className="ai-method-dossier-object"
            draggable="false"
            fetchPriority="high"
            onError={() => setIsReady(true)}
            onLoad={() => setIsReady(true)}
            src="/assets/ai-sealed-dossier-object-v1.png"
          />
          <div
            aria-label="AI method sections"
            aria-orientation="vertical"
            className="ai-method-dossier-tabs"
            role="tablist"
          >
            {aiArchiveViews.map((view, index) => (
              <button
                aria-controls="ai-method-active-panel"
                aria-selected={view.id === activeView.id}
                className={view.id === activeView.id ? "ai-method-dossier-tab is-active" : "ai-method-dossier-tab"}
                id={`ai-method-tab-${view.id}`}
                key={view.id}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                onClick={() => setActiveViewId(view.id)}
                role="tab"
                tabIndex={view.id === activeView.id ? 0 : -1}
                type="button"
              >
                <span>{view.code}</span>
                <b>{view.label}</b>
              </button>
            ))}
          </div>
        </div>

        <aside className="ai-method-inspection-rail" aria-label="Dossier material inspection">
          <p>Inspection<br />Rail</p>
          <b>{activeView.code}</b>
          <ol>
            <li>Seal</li>
            <li>Clip</li>
            <li>Tag</li>
            <li>Stamp</li>
          </ol>
        </aside>
      </section>

      <footer className="ai-method-footer" aria-label="AI method footer">
        <span>Sealed method dossier</span>
        <span>CH {channel?.number || "02"} / 05</span>
      </footer>
    </main>
  );
}

function LegacyAiArchiveLayer({ channel }) {
  const [activeViewId, setActiveViewId] = useState(defaultAiArchiveViewId);
  const activeView = aiArchiveViews.find((view) => view.id === activeViewId) || aiArchiveViews[0];

  useEffect(() => {
    setActiveViewId(defaultAiArchiveViewId);
  }, [channel?.id]);

  return (
    <>
      <p className="system-label">CHANNEL {channel?.number || "02"} / SIGNAL DOSSIER</p>
      <div className="ai-archive">
        <div className="ai-archive-intro">
          <h2>{channel?.label || "AI"}</h2>
          <p>{channel?.note}</p>
        </div>

        <div
          className="ai-signal-plate"
          aria-label="AI waveform source sample"
        >
          <span className="ai-signal-crop" />
          <span className="ai-signal-readout">
            {activeView.signal}
            <b>{activeView.status}</b>
          </span>
        </div>

        <div className="ai-tab-rail" role="tablist" aria-label="AI archive views">
          {aiArchiveViews.map((view) => (
            <button
              aria-controls={`ai-panel-${view.id}`}
              aria-selected={view.id === activeView.id}
              className={view.id === activeView.id ? "ai-tab is-active" : "ai-tab"}
              id={`ai-tab-${view.id}`}
              key={view.id}
              onClick={() => setActiveViewId(view.id)}
              role="tab"
              type="button"
            >
              <span>{view.code}</span>
              {view.label}
            </button>
          ))}
        </div>

        <article
          aria-labelledby={`ai-tab-${activeView.id}`}
          className="ai-dossier"
          id={`ai-panel-${activeView.id}`}
          role="tabpanel"
        >
          <div className="ai-dossier-header">
            <span>{activeView.status}</span>
            <span>{activeView.signal}</span>
          </div>
          <h3>{activeView.title}</h3>
          <p>{activeView.body}</p>
          {activeView.id === "signal" ? <AiSignalField activeView={activeView} /> : null}
          <dl className="ai-dossier-stats">
            {activeView.stats.map((stat) => (
              <div key={stat.label}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
          <ol className="ai-record-list" aria-label={`${activeView.label} records`}>
            {activeView.records.map((record) => (
              <li key={record}>{record}</li>
            ))}
          </ol>
        </article>
      </div>
    </>
  );
}


function MusicWorldScene({ focusTargetId, onReady, onHoverTarget, onSceneFrame, onSelectTarget }) {
  const hostRef = useRef(null);
  const sceneApiRef = useRef({ focusTarget: () => {} });
  const callbackRef = useRef({ onReady, onHoverTarget, onSceneFrame, onSelectTarget });

  useEffect(() => {
    callbackRef.current = { onReady, onHoverTarget, onSceneFrame, onSelectTarget };
  }, [onReady, onHoverTarget, onSceneFrame, onSelectTarget]);

  useEffect(() => {
    sceneApiRef.current.focusTarget(focusTargetId);
  }, [focusTargetId]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#1c0d2d");
    scene.fog = new THREE.Fog("#1c0d2d", 5.4, 12.2);

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);
    camera.position.set(0.16, 1.12, 5.75);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true,
    });
    renderer.setClearColor("#1c0d2d", 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.domElement.className = "music-world-canvas";
    renderer.domElement.setAttribute("aria-label", "Interactive 3D art-framed music wall and cabinet scene");
    host.appendChild(renderer.domElement);

    const interactive = [];
    const records = new Map();
    const textures = [];
    const animatedFloaters = [];
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(10, 10);
    const defaultCamera = new THREE.Vector3(0.16, 1.12, 5.75);
    const defaultLook = new THREE.Vector3(-0.08, 0.2, -0.86);
    const cameraGoal = defaultCamera.clone();
    const lookGoal = defaultLook.clone();
    const lookCurrent = defaultLook.clone();
    const tempProject = new THREE.Vector3();
    const orbit = {
      dragging: false,
      moved: false,
      yaw: 0,
      pitch: 0,
      distance: 0,
      lastX: 0,
      lastY: 0,
      velocityYaw: 0,
      velocityPitch: 0,
      inertiaHold: 0,
    };
    let width = 1;
    let height = 1;
    let frame = 0;
    let hoverId = null;
    let selectedId = null;
    let hasCalledReady = false;
    let lastProjectionAt = 0;

    const makeSkyTexture = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = 1024;
      const context = canvas.getContext("2d");
      if (!context) return null;

      const sky = context.createLinearGradient(0, 0, 0, canvas.height);
      sky.addColorStop(0, "#39156c");
      sky.addColorStop(0.42, "#c337a2");
      sky.addColorStop(0.72, "#ff8b65");
      sky.addColorStop(1, "#ffd37c");
      context.fillStyle = sky;
      context.fillRect(0, 0, canvas.width, canvas.height);

      for (let index = 0; index < 42; index += 1) {
        const x = (Math.sin(index * 12.989) * 43758.5453) % 1;
        const y = (Math.sin(index * 78.233) * 24634.6345) % 1;
        const cx = Math.abs(x) * canvas.width;
        const cy = canvas.height * (0.2 + Math.abs(y) * 0.55);
        const radius = 70 + ((index * 37) % 120);
        const cloud = context.createRadialGradient(cx, cy, radius * 0.08, cx, cy, radius);
        cloud.addColorStop(0, "rgba(255, 188, 179, 0.36)");
        cloud.addColorStop(0.46, "rgba(255, 92, 204, 0.18)");
        cloud.addColorStop(1, "rgba(255, 92, 204, 0)");
        context.fillStyle = cloud;
        context.beginPath();
        context.arc(cx, cy, radius, 0, Math.PI * 2);
        context.fill();
      }

      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      textures.push(texture);
      return texture;
    };

    const skyTexture = makeSkyTexture();

    scene.add(new THREE.HemisphereLight("#fff1df", "#2a0b31", 0.92));

    const keyLight = new THREE.SpotLight("#fff1dc", 76, 13, Math.PI * 0.24, 0.52, 1.2);
    keyLight.position.set(-2.9, 3.35, 3.25);
    keyLight.target.position.set(-0.78, 0.12, -1.08);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight, keyLight.target);

    const accentLight = new THREE.PointLight("#ff68c6", 5.2, 7.8, 1.6);
    accentLight.position.set(1.84, 1.18, 1.64);
    scene.add(accentLight);

    const edgeLight = new THREE.PointLight("#ffd18a", 2.4, 5.8, 1.7);
    edgeLight.position.set(-2.75, 0.52, 1.65);
    scene.add(edgeLight);

    const plasterMaterial = new THREE.MeshStandardMaterial({
      color: "#4a2a55",
      metalness: 0.04,
      roughness: 0.88,
    });
    const sideMaterial = new THREE.MeshStandardMaterial({
      color: "#2b1a32",
      metalness: 0.04,
      roughness: 0.9,
    });
    const floorMaterial = new THREE.MeshStandardMaterial({
      color: "#171018",
      metalness: 0.2,
      roughness: 0.52,
    });
    const creamMaterial = new THREE.MeshStandardMaterial({
      color: "#e8cfaa",
      metalness: 0.1,
      roughness: 0.5,
      clearcoat: 0.32,
      clearcoatRoughness: 0.32,
    });
    const walnutMaterial = new THREE.MeshStandardMaterial({
      color: "#6d3e22",
      metalness: 0.08,
      roughness: 0.62,
    });
    const darkWalnutMaterial = new THREE.MeshStandardMaterial({
      color: "#351d13",
      metalness: 0.06,
      roughness: 0.66,
    });
    const brassMaterial = new THREE.MeshStandardMaterial({
      color: "#b8904a",
      metalness: 0.78,
      roughness: 0.3,
    });
    const paperMaterial = new THREE.MeshStandardMaterial({
      color: "#efe0c9",
      metalness: 0.02,
      roughness: 0.78,
      emissive: "#fff1d8",
      emissiveIntensity: 0.012,
    });
    const matteBlackMaterial = new THREE.MeshStandardMaterial({
      color: "#100c0d",
      metalness: 0.26,
      roughness: 0.58,
    });
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: "#ead8bd",
      metalness: 0.08,
      roughness: 0.18,
      transmission: 0.14,
      transparent: true,
      opacity: 0.28,
      clearcoat: 0.48,
      clearcoatRoughness: 0.18,
    });
    const detailLineMaterial = new THREE.MeshBasicMaterial({
      color: "#f8e7ca",
      transparent: true,
      opacity: 0.07,
      depthWrite: false,
    });
    const beamMaterial = new THREE.MeshBasicMaterial({
      color: "#ffd18a",
      transparent: true,
      opacity: 0.052,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const skyPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.7, 4.52),
      new THREE.MeshBasicMaterial({ map: skyTexture || undefined, color: skyTexture ? "#ffffff" : "#a43b95" }),
    );
    skyPlane.position.set(-1.72, 0.96, -1.69);
    scene.add(skyPlane);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(3.75, 4.5), plasterMaterial);
    rightWall.position.set(1.88, 0.95, -1.64);
    rightWall.receiveShadow = true;
    scene.add(rightWall);

    const lintelMaterial = new THREE.MeshStandardMaterial({ color: "#d4a869", metalness: 0.16, roughness: 0.44 });
    const windowPost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.55, 0.08), lintelMaterial);
    windowPost.position.set(-0.38, 0.96, -1.55);
    windowPost.castShadow = true;
    scene.add(windowPost);

    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.5), sideMaterial);
    leftWall.position.set(-3.78, 0.95, 0.55);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.receiveShadow = true;
    scene.add(leftWall);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 6.2), floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.02;
    floor.receiveShadow = true;
    scene.add(floor);

    const rug = new THREE.Mesh(
      new THREE.CylinderGeometry(1.0, 1.0, 0.025, 72),
      new THREE.MeshStandardMaterial({ color: "#4d2c58", roughness: 0.82, metalness: 0.02 }),
    );
    rug.position.set(-1.76, -0.995, 0.86);
    rug.scale.set(1.28, 1, 0.72);
    rug.castShadow = true;
    rug.receiveShadow = true;
    scene.add(rug);

    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(4.86, 0.38, 0.82), creamMaterial);
    cabinet.position.set(0.56, -0.78, -0.04);
    cabinet.castShadow = true;
    cabinet.receiveShadow = true;
    scene.add(cabinet);

    const cabinetLeft = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.56, 0.78), walnutMaterial);
    cabinetLeft.position.set(-1.92, -0.71, -0.06);
    cabinetLeft.castShadow = true;
    cabinetLeft.receiveShadow = true;
    scene.add(cabinetLeft);

    const cabinetTop = new THREE.Mesh(new THREE.BoxGeometry(5.15, 0.04, 0.94), glassMaterial);
    cabinetTop.position.set(0.35, -0.535, -0.04);
    scene.add(cabinetTop);

    const drawerFace = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.18, 0.045), paperMaterial);
    drawerFace.position.set(0.12, -0.72, 0.39);
    drawerFace.rotation.z = -0.04;
    scene.add(drawerFace);

    const railMaterial = brassMaterial;
    const ceilingRail = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.035, 0.065), railMaterial);
    ceilingRail.position.set(1.0, 2.76, -1.1);
    scene.add(ceilingRail);

    [0.05, 1.28, 2.28].forEach((x, index) => {
      const lamp = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.07, 0.16, 24),
        brassMaterial,
      );
      lamp.position.set(x, 2.66, -1.06);
      lamp.rotation.x = Math.PI / 2;
      scene.add(lamp);

      const beam = new THREE.Mesh(new THREE.ConeGeometry(0.55 + index * 0.08, 1.65, 32, 1, true), beamMaterial.clone());
      beam.position.set(x + 0.24, 1.92, -0.95);
      beam.rotation.x = Math.PI;
      beam.rotation.z = -0.12 + index * 0.1;
      scene.add(beam);
    });

    [-1.64, -0.62, 0.46, 1.42, 2.34].forEach((x) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.42, 0.86), brassMaterial);
      rail.position.set(x, -0.78, -0.06);
      scene.add(rail);
    });

    const dustGeometry = new THREE.BufferGeometry();
    const dustPositions = [];
    for (let index = 0; index < 220; index += 1) {
      dustPositions.push(
        (Math.random() - 0.5) * 7.2,
        -0.6 + Math.random() * 3.2,
        -1.45 + Math.random() * 2.8,
      );
    }
    dustGeometry.setAttribute("position", new THREE.Float32BufferAttribute(dustPositions, 3));
    const dustMaterial = new THREE.PointsMaterial({
      color: "#ffe5b5",
      size: 0.013,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
    });
    const dust = new THREE.Points(dustGeometry, dustMaterial);
    scene.add(dust);

    const createSlotMaterial = (accent, base = "#eadac5") =>
      new THREE.MeshPhysicalMaterial({
        color: base,
        metalness: 0.04,
        roughness: 0.74,
        clearcoat: 0.16,
        clearcoatRoughness: 0.5,
        emissive: new THREE.Color(accent || "#ff6da1"),
        emissiveIntensity: 0.006,
      });

    const createFrameMaterial = (accent, opacity = 0.24) =>
      new THREE.MeshBasicMaterial({
        color: accent || "#ff6da1",
        transparent: true,
        opacity,
        depthWrite: false,
      });

    const register = ({ id, type, group, object, material, haloMaterial, focusOffset, labelOffset, baseScale = 1 }) => {
      const focus = group.position.clone().add(focusOffset);
      const labelPosition = group.position.clone().add(labelOffset || new THREE.Vector3(0, 0.55, 0.04));
      const record = { id, type, group, object, material, haloMaterial, focus, labelPosition, baseScale };
      records.set(id, record);
      group.traverse((child) => {
        child.userData = { targetId: id };
      });
      interactive.push(object);
    };

    const addFrameTrim = (group, width, height, z, material) => {
      const top = new THREE.Mesh(new THREE.BoxGeometry(width, 0.035, 0.04), material);
      const bottom = top.clone();
      top.position.set(0, height / 2, z);
      bottom.position.set(0, -height / 2, z);
      const left = new THREE.Mesh(new THREE.BoxGeometry(0.035, height, 0.04), material);
      const right = left.clone();
      left.position.set(-width / 2, 0, z);
      right.position.set(width / 2, 0, z);
      group.add(top, bottom, left, right);
    };

    const addVinylVortex = () => {
      const group = new THREE.Group();
      group.position.set(-0.88, -0.42, -0.02);
      group.rotation.set(-0.18, -0.18, -0.08);

      const recordMaterial = new THREE.MeshStandardMaterial({
        color: "#0b080b",
        metalness: 0.5,
        roughness: 0.28,
        clearcoat: 0.76,
        clearcoatRoughness: 0.18,
      });
      for (let index = 0; index < 7; index += 1) {
        const record = new THREE.Mesh(new THREE.CylinderGeometry(0.56 - index * 0.02, 0.56 - index * 0.02, 0.018, 80), recordMaterial);
        record.rotation.x = Math.PI / 2;
        record.position.set(index * 0.02, index * 0.018, index * 0.012);
        record.castShadow = true;
        group.add(record);
      }

      const label = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.13, 0.021, 48),
        new THREE.MeshStandardMaterial({ color: "#d1a548", metalness: 0.26, roughness: 0.46 }),
      );
      label.rotation.x = Math.PI / 2;
      label.position.set(0.05, 0.14, 0.11);
      group.add(label);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.88, 0.012, 12, 96),
        new THREE.MeshBasicMaterial({ color: "#f1d284", transparent: true, opacity: 0.85 }),
      );
      ring.rotation.set(1.15, 0.35, -0.24);
      group.add(ring);

      const pinkRing = ring.clone();
      pinkRing.material = new THREE.MeshBasicMaterial({ color: "#ff68c6", transparent: true, opacity: 0.48 });
      pinkRing.scale.setScalar(0.66);
      pinkRing.rotation.set(1.25, -0.2, 0.28);
      group.add(pinkRing);

      scene.add(group);
      animatedFloaters.push({ group, speed: 0.28, lift: 0.012 });
    };

    const addBearMascot = () => {
      const group = new THREE.Group();
      group.position.set(-2.32, 0.92, 0.42);
      group.rotation.set(0.12, -0.35, -0.2);
      group.scale.setScalar(0.72);

      const fur = new THREE.MeshStandardMaterial({ color: "#a86b38", roughness: 0.5, metalness: 0.02, clearcoat: 0.18 });
      const muzzle = new THREE.MeshStandardMaterial({ color: "#e5bd8f", roughness: 0.62 });
      const jacket = new THREE.MeshStandardMaterial({ color: "#f3efe5", roughness: 0.46, metalness: 0.04, clearcoat: 0.22 });
      const denim = new THREE.MeshStandardMaterial({ color: "#284f74", roughness: 0.64 });
      const black = new THREE.MeshStandardMaterial({ color: "#130b0b", roughness: 0.32, metalness: 0.1 });
      const eyeMaterial = new THREE.MeshPhysicalMaterial({ color: "#f7edf6", roughness: 0.08, metalness: 0.04, clearcoat: 1, clearcoatRoughness: 0.05 });
      const irisMaterial = new THREE.MeshBasicMaterial({ color: "#49d4ff" });

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 40, 28), fur);
      head.castShadow = true;
      group.add(head);
      [
        [-0.24, 0.24, -0.02],
        [0.24, 0.24, -0.02],
      ].forEach(([x, y, z]) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.105, 28, 18), fur);
        ear.position.set(x, y, z);
        ear.castShadow = true;
        group.add(ear);
      });
      const snout = new THREE.Mesh(new THREE.SphereGeometry(0.15, 28, 18), muzzle);
      snout.scale.set(1.24, 0.78, 0.72);
      snout.position.set(0, -0.05, 0.29);
      group.add(snout);

      [
        [-0.12, 0.08, 0.3],
        [0.13, 0.09, 0.29],
      ].forEach(([x, y, z], index) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 24, 16), eyeMaterial);
        eye.scale.set(0.82, 1.18, 0.3);
        eye.position.set(x, y, z);
        group.add(eye);
        const iris = new THREE.Mesh(new THREE.SphereGeometry(0.03, 18, 10), irisMaterial);
        iris.position.set(x + (index === 0 ? -0.008 : 0.01), y - 0.002, z + 0.035);
        iris.scale.set(0.9, 1.15, 0.25);
        group.add(iris);
      });

      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.038, 18, 12), black);
      nose.scale.set(1.25, 0.78, 0.9);
      nose.position.set(0, -0.04, 0.41);
      group.add(nose);

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 32, 20), jacket);
      body.scale.set(1.05, 1.18, 0.8);
      body.position.set(0, -0.47, 0.02);
      body.castShadow = true;
      group.add(body);
      const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 10, 42), new THREE.MeshStandardMaterial({ color: "#2f8791", roughness: 0.54 }));
      scarf.position.set(0.02, -0.28, 0.06);
      scarf.rotation.x = Math.PI / 2;
      group.add(scarf);

      [
        [-0.24, -0.44, 0.03, 0.42],
        [0.27, -0.42, 0.05, -0.55],
      ].forEach(([x, y, z, rot]) => {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.42, 18), jacket);
        arm.position.set(x, y, z);
        arm.rotation.z = rot;
        arm.rotation.x = 0.32;
        arm.castShadow = true;
        group.add(arm);
      });
      [
        [-0.1, -0.77, 0.02, 0.2],
        [0.16, -0.76, 0.04, -0.24],
      ].forEach(([x, y, z, rot]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.34, 18), denim);
        leg.position.set(x, y, z);
        leg.rotation.z = rot;
        leg.castShadow = true;
        group.add(leg);
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.18), new THREE.MeshStandardMaterial({ color: "#f0e9dc", roughness: 0.44 }));
        shoe.position.set(x + rot * 0.05, y - 0.2, z + 0.08);
        shoe.rotation.z = rot * 0.5;
        shoe.castShadow = true;
        group.add(shoe);
      });

      scene.add(group);
      animatedFloaters.push({ group, speed: 0.42, lift: 0.032, spin: 0.012 });
    };

    const addSkyDebris = () => {
      const debrisMaterial = new THREE.MeshStandardMaterial({ color: "#1d1222", metalness: 0.38, roughness: 0.34 });
      const accentDebrisMaterial = new THREE.MeshStandardMaterial({ color: "#d8a64a", metalness: 0.45, roughness: 0.38 });
      [
        [-2.85, 0.08, 0.18, 0.24],
        [-1.62, -0.02, -0.35, 0.16],
        [-0.1, 1.1, -0.88, 0.12],
        [0.58, 0.82, -0.92, 0.16],
        [-0.68, 0.3, 0.22, 0.12],
      ].forEach(([x, y, z, size], index) => {
        const shard = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.64, 0.025), index % 2 ? accentDebrisMaterial : debrisMaterial);
        shard.position.set(x, y, z);
        shard.rotation.set(index * 0.25, index * -0.34, index * 0.48);
        shard.castShadow = true;
        scene.add(shard);
        animatedFloaters.push({ group: shard, speed: 0.18 + index * 0.04, lift: 0.01 });
      });
    };

    addVinylVortex();
    addBearMascot();
    addSkyDebris();

    const posterLayouts = [
      { x: 0.38, y: 1.58, w: 0.76, h: 0.76, rot: -0.025, frame: "wood" },
      { x: 1.48, y: 1.44, w: 0.9, h: 1.42, rot: 0.012, frame: "brass" },
      { x: 2.58, y: 1.52, w: 0.74, h: 0.78, rot: 0.04, frame: "wood" },
    ];

    musicPosters.forEach((poster, index) => {
      const group = new THREE.Group();
      const layout = posterLayouts[index] || posterLayouts[0];
      const outerMaterial = layout.frame === "brass" ? brassMaterial : walnutMaterial;
      const material = createSlotMaterial(poster.accent, "#eadbc7");
      const posterMesh = new THREE.Mesh(new THREE.BoxGeometry(layout.w * 0.72, layout.h * 0.72, 0.035), material);
      posterMesh.castShadow = true;
      posterMesh.receiveShadow = true;
      posterMesh.position.z = 0.038;
      group.add(posterMesh);

      const mat = new THREE.Mesh(new THREE.BoxGeometry(layout.w * 0.86, layout.h * 0.86, 0.025), paperMaterial);
      mat.position.z = 0.012;
      group.add(mat);
      addFrameTrim(group, layout.w, layout.h, 0.04, outerMaterial);

      const hoverPlane = new THREE.Mesh(new THREE.PlaneGeometry(layout.w * 1.08, layout.h * 1.08), createFrameMaterial(poster.accent, 0));
      hoverPlane.position.z = 0.04;
      group.add(hoverPlane);

      const pin = new THREE.Mesh(
        new THREE.SphereGeometry(0.025, 18, 12),
        brassMaterial,
      );
      pin.position.set(-layout.w * 0.28, layout.h * 0.31, 0.062);
      group.add(pin);

      group.position.set(layout.x, layout.y, -1.37);
      group.rotation.z = layout.rot;
      scene.add(group);
      register({
        id: `poster:${poster.id}`,
        type: "poster",
        group,
        object: posterMesh,
        material,
        haloMaterial: hoverPlane.material,
        focusOffset: new THREE.Vector3(0.08, -0.02, 2.1),
        labelOffset: new THREE.Vector3(0.02, layout.h * 0.52, 0.12),
      });
    });

    const albumLayouts = [
      { x: -1.72, y: -0.13, z: 0.28, rotY: -0.34, rotZ: -0.17, base: "wood", scale: 1.04 },
      { x: -0.95, y: -0.25, z: 0.42, rotY: -0.18, rotZ: 0.08, base: "brass", scale: 1.12 },
      { x: -0.18, y: -0.18, z: 0.22, rotY: -0.05, rotZ: -0.06, base: "wood", scale: 1.0 },
      { x: 0.68, y: -0.11, z: 0.34, rotY: 0.14, rotZ: 0.07, base: "brass", scale: 1.08 },
      { x: 1.52, y: -0.27, z: 0.42, rotY: 0.26, rotZ: -0.09, base: "wood", scale: 0.98 },
      { x: 2.25, y: -0.04, z: 0.25, rotY: 0.36, rotZ: 0.16, base: "brass", scale: 0.92 },
    ];

    musicAlbums.forEach((album, index) => {
      const group = new THREE.Group();
      const layout = albumLayouts[index] || albumLayouts[0];
      const outerMaterial = layout.base === "brass" ? brassMaterial : walnutMaterial;
      const material = createSlotMaterial(album.accent, "#eadbc7");
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.04), material);
      sleeve.position.z = 0.045;
      sleeve.castShadow = true;
      sleeve.receiveShadow = true;
      group.add(sleeve);

      const mat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.028), paperMaterial);
      mat.position.z = 0.02;
      group.add(mat);
      addFrameTrim(group, 0.58, 0.58, 0.052, outerMaterial);

      const clip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.025, 0.02), brassMaterial);
      clip.position.set(-0.15, 0.24, 0.075);
      group.add(clip);

      const stand = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.035, 0.22),
        new THREE.MeshStandardMaterial({ color: layout.base === "brass" ? "#72542a" : "#4c2b1b", metalness: 0.28, roughness: 0.42 }),
      );
      stand.position.set(0, -0.34, -0.035);
      stand.rotation.x = -0.18;
      group.add(stand);

      const hoverPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), createFrameMaterial(album.accent, 0));
      hoverPlane.position.z = 0.08;
      group.add(hoverPlane);

      group.position.set(layout.x, layout.y, layout.z);
      group.rotation.y = layout.rotY;
      group.rotation.z = layout.rotZ + Number.parseFloat(album.tilt) * (Math.PI / 180) * 0.18;
      group.scale.setScalar(layout.scale);
      scene.add(group);
      register({
        id: `album:${album.id}`,
        type: "album",
        group,
        object: sleeve,
        material,
        haloMaterial: hoverPlane.material,
        focusOffset: new THREE.Vector3(0.04, 0.28, 2.1),
        labelOffset: new THREE.Vector3(0.02, 0.46, 0.14),
        baseScale: layout.scale,
      });
    });

    const crate = new THREE.Group();
    crate.position.set(2.5, -0.62, 0.72);
    crate.rotation.y = -0.34;
    const crateBox = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.42, 0.48), darkWalnutMaterial);
    crateBox.castShadow = true;
    crate.add(crateBox);
    for (let index = 0; index < 6; index += 1) {
      const record = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.02), index % 2 ? brassMaterial : matteBlackMaterial);
      record.position.set(-0.22 + index * 0.08, 0.18, 0.04 - index * 0.018);
      record.rotation.y = -0.2;
      crate.add(record);
    }
    scene.add(crate);

    const artBooks = new THREE.Group();
    artBooks.position.set(-2.0, -0.48, 0.58);
    [
      ["#eadac5", 0],
      ["#6d3e22", 0.045],
      ["#c5a15c", 0.09],
    ].forEach(([color, y], index) => {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.68 - index * 0.06, 0.04, 0.32),
        new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: index === 2 ? 0.28 : 0.04 }),
      );
      book.position.y = y;
      book.rotation.y = -0.12;
      artBooks.add(book);
    });
    scene.add(artBooks);

    const setCameraFocus = (targetId) => {
      const record = targetId ? records.get(targetId) : null;
      if (!record) {
        selectedId = null;
        cameraGoal.copy(defaultCamera);
        lookGoal.copy(defaultLook);
        return;
      }
      selectedId = targetId;
      cameraGoal.copy(record.focus);
      cameraGoal.x += record.type === "poster" ? 0.18 : 0.08;
      cameraGoal.y += record.type === "poster" ? 0.08 : 0.16;
      lookGoal.copy(record.group.position);
      lookGoal.z -= 0.1;
    };
    sceneApiRef.current.focusTarget = setCameraFocus;

    const updatePointer = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      if (orbit.dragging) {
        const dx = event.clientX - orbit.lastX;
        const dy = event.clientY - orbit.lastY;
        if (Math.abs(dx) + Math.abs(dy) > 2) orbit.moved = true;
        orbit.yaw = clamp(orbit.yaw - dx * 0.0032, -0.42, 0.42);
        orbit.pitch = clamp(orbit.pitch - dy * 0.0024, -0.22, 0.24);
        orbit.lastX = event.clientX;
        orbit.lastY = event.clientY;
      }
    };

    const handlePointerDown = (event) => {
      orbit.dragging = true;
      orbit.moved = false;
      orbit.lastX = event.clientX;
      orbit.lastY = event.clientY;
      try {
        renderer.domElement.setPointerCapture?.(event.pointerId);
      } catch {
        // Synthetic QA pointer events do not always create a browser pointer-capture slot.
      }
    };

    const handlePointerUp = (event) => {
      orbit.dragging = false;
      try {
        renderer.domElement.releasePointerCapture?.(event.pointerId);
      } catch {
        // Ignore release calls for synthetic pointers that were never captured.
      }
    };

    const handleWheel = (event) => {
      event.preventDefault();
      orbit.distance = clamp(orbit.distance + event.deltaY * 0.0013, -0.5, 0.68);
    };

    const clearPointer = () => {
      pointer.set(10, 10);
      orbit.dragging = false;
      hoverId = null;
      renderer.domElement.style.cursor = "";
      callbackRef.current.onHoverTarget?.(null);
    };

    const handleClick = () => {
      if (orbit.moved) {
        orbit.moved = false;
        return;
      }
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(interactive, false)[0]?.object;
      const targetId = hit?.userData?.targetId;
      if (!targetId) {
        renderer.domElement.dataset.directSelectTarget = "";
        setCameraFocus(null);
        callbackRef.current.onSelectTarget?.(null);
        return;
      }
      renderer.domElement.dataset.directSelectTarget = targetId;
      setCameraFocus(targetId);
      callbackRef.current.onSelectTarget?.(targetId);
    };

    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("pointermove", updatePointer);
    renderer.domElement.addEventListener("pointerup", handlePointerUp);
    renderer.domElement.addEventListener("pointercancel", handlePointerUp);
    renderer.domElement.addEventListener("pointerleave", clearPointer);
    renderer.domElement.addEventListener("wheel", handleWheel, { passive: false });
    renderer.domElement.addEventListener("click", handleClick);

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      camera.aspect = width / height;
      camera.fov = width / height < 0.72 ? 50 : 36;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    const render = (now) => {
      const time = now / 1000;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(interactive, false)[0]?.object;
      const nextHoverId = hit?.userData?.targetId || null;
      if (nextHoverId !== hoverId) {
        hoverId = nextHoverId;
        renderer.domElement.style.cursor = hoverId ? "pointer" : "";
        renderer.domElement.dataset.hoverTarget = hoverId || "";
        callbackRef.current.onHoverTarget?.(hoverId);
      }

      records.forEach((record) => {
        const isActive = record.id === selectedId;
        const isHover = record.id === hoverId;
        const targetScale = isActive ? 1.12 : isHover ? 1.07 : record.baseScale;
        record.group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.15);
        record.material.emissiveIntensity = THREE.MathUtils.lerp(
          record.material.emissiveIntensity,
          isActive ? 0.08 : isHover ? 0.045 : 0.006,
          0.12,
        );
        if (record.haloMaterial) {
          record.haloMaterial.opacity = THREE.MathUtils.lerp(record.haloMaterial.opacity, isActive ? 0.2 : isHover ? 0.12 : 0, 0.15);
        }
        if (record.type === "album") {
          record.group.rotation.x = Math.sin(time * 0.52 + record.group.position.x) * 0.016;
        }
      });

      animatedFloaters.forEach((item, index) => {
        item.group.position.y += Math.sin(time * item.speed + index) * item.lift * 0.012;
        if (item.spin) item.group.rotation.y += item.spin * 0.01;
      });
      dust.rotation.y = Math.sin(time * 0.12) * 0.018;
      dust.rotation.x = Math.cos(time * 0.1) * 0.012;
      const driftX = pointer.x > 2 ? 0 : pointer.x * (selectedId ? 0.055 : 0.18);
      const driftY = pointer.y > 2 ? 0 : pointer.y * (selectedId ? 0.035 : 0.1);
      const orbitStrength = selectedId ? 0.56 : 1;
      const idleX = selectedId || orbit.dragging ? 0 : Math.sin(time * 0.18) * 0.08;
      const idleY = selectedId || orbit.dragging ? 0 : Math.cos(time * 0.16) * 0.035;
      const cameraPosition = new THREE.Vector3(
        cameraGoal.x + driftX + idleX + Math.sin(orbit.yaw) * 0.92 * orbitStrength,
        cameraGoal.y + driftY + idleY + orbit.pitch * 0.74 * orbitStrength,
        cameraGoal.z + orbit.distance + Math.abs(Math.sin(orbit.yaw)) * 0.36,
      );
      camera.position.lerp(cameraPosition, 0.075);
      lookCurrent.lerp(lookGoal, 0.08);
      camera.lookAt(lookCurrent);

      accentLight.intensity = 5.7 + Math.sin(time * 1.35) * 0.62;
      renderer.render(scene, camera);

      if (now - lastProjectionAt > 90) {
        lastProjectionAt = now;
        const targets = Array.from(records.values()).map((record) => {
          tempProject.copy(record.labelPosition).project(camera);
          return {
            id: record.id,
            type: record.type,
            x: Number((((tempProject.x + 1) / 2) * 100).toFixed(2)),
            y: Number((((-tempProject.y + 1) / 2) * 100).toFixed(2)),
            visible: tempProject.z > -1 && tempProject.z < 1,
          };
        });
        callbackRef.current.onSceneFrame?.(targets);
      }

      if (!hasCalledReady) {
        hasCalledReady = true;
        callbackRef.current.onReady?.();
      }

      if (!reducedMotion) frame = window.requestAnimationFrame(render);
    };

    frame = window.requestAnimationFrame(render);
    if (reducedMotion) render(performance.now());

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      renderer.domElement.removeEventListener("pointermove", updatePointer);
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointerup", handlePointerUp);
      renderer.domElement.removeEventListener("pointercancel", handlePointerUp);
      renderer.domElement.removeEventListener("pointerleave", clearPointer);
      renderer.domElement.removeEventListener("wheel", handleWheel);
      renderer.domElement.removeEventListener("click", handleClick);
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      textures.forEach((texture) => texture.dispose());
      renderer.dispose();
      renderer.domElement.remove();
      sceneApiRef.current.focusTarget = () => {};
    };
  }, []);

  return <div className="music-world-scene" ref={hostRef} />;
}

function MusicWorldSceneV2({ focusTargetId, onReady, onHoverTarget, onSceneFrame, onSelectTarget }) {
  const hostRef = useRef(null);
  const sceneApiRef = useRef({ focusTarget: () => {} });
  const callbackRef = useRef({ onReady, onHoverTarget, onSceneFrame, onSelectTarget });

  useEffect(() => {
    callbackRef.current = { onReady, onHoverTarget, onSceneFrame, onSelectTarget };
  }, [onReady, onHoverTarget, onSceneFrame, onSelectTarget]);

  useEffect(() => {
    sceneApiRef.current.focusTarget(focusTargetId);
  }, [focusTargetId]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#21102c");
    scene.fog = new THREE.Fog("#21102c", 5.8, 12.2);

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
    camera.position.set(0.18, 1.16, 5.55);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true,
    });
    renderer.setClearColor("#080508", 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.36;
    renderer.domElement.className = "music-world-canvas";
    renderer.domElement.setAttribute("aria-label", "Interactive 3D music wall, cabinet, album, and poster scene");
    host.appendChild(renderer.domElement);

    const interactive = [];
    const records = new Map();
    const textures = [];
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(10, 10);
    const defaultCamera = new THREE.Vector3(0.18, 1.16, 5.55);
    const defaultLook = new THREE.Vector3(0.02, 0.35, -0.92);
    const cameraGoal = defaultCamera.clone();
    const lookGoal = defaultLook.clone();
    const lookCurrent = defaultLook.clone();
    const tempProject = new THREE.Vector3();
    const orbit = { dragging: false, moved: false, yaw: 0, pitch: 0, distance: 0, lastX: 0, lastY: 0 };
    let width = 1;
    let height = 1;
    let frame = 0;
    let hoverId = null;
    let selectedId = null;
    let hasCalledReady = false;
    let lastProjectionAt = 0;

    const makeTexture = (textureWidth, textureHeight, draw) => {
      const canvas = document.createElement("canvas");
      canvas.width = textureWidth;
      canvas.height = textureHeight;
      const context = canvas.getContext("2d");
      if (!context) return null;
      draw(context, textureWidth, textureHeight);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      textures.push(texture);
      return texture;
    };

    const skyTexture = makeTexture(1400, 900, (context, textureWidth, textureHeight) => {
      const gradient = context.createLinearGradient(0, 0, 0, textureHeight);
      gradient.addColorStop(0, "#4f2874");
      gradient.addColorStop(0.4, "#8f3f87");
      gradient.addColorStop(0.74, "#d46970");
      gradient.addColorStop(1, "#f1a66d");
      context.fillStyle = gradient;
      context.fillRect(0, 0, textureWidth, textureHeight);
      context.globalCompositeOperation = "screen";
      for (let index = 0; index < 19; index += 1) {
        const x = textureWidth * (((index * 73) % 100) / 100);
        const y = textureHeight * (0.1 + (((index * 41) % 70) / 100));
        const radius = textureWidth * (0.08 + ((index % 5) * 0.018));
        const cloud = context.createRadialGradient(x, y, radius * 0.1, x, y, radius);
        cloud.addColorStop(0, "rgba(255,222,222,0.28)");
        cloud.addColorStop(0.55, "rgba(255,190,210,0.12)");
        cloud.addColorStop(1, "rgba(255,255,255,0)");
        context.fillStyle = cloud;
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
      }
      context.globalCompositeOperation = "source-over";
      for (let index = 0; index < 110; index += 1) {
        context.globalAlpha = index % 7 === 0 ? 0.55 : 0.2;
        context.fillStyle = "rgba(255,240,230,0.7)";
        context.fillRect((index * 131) % textureWidth, (index * 59) % Math.round(textureHeight * 0.54), index % 9 === 0 ? 2.4 : 1.2, 1.2);
      }
      context.globalAlpha = 1;
    });

    const plasterTexture = makeTexture(700, 700, (context, textureWidth, textureHeight) => {
      context.fillStyle = "#d7c7b0";
      context.fillRect(0, 0, textureWidth, textureHeight);
      for (let index = 0; index < 5600; index += 1) {
        const tone = 188 + ((index * 17) % 48);
        context.fillStyle = `rgba(${tone},${tone - 12},${tone - 34},${0.045 + (index % 4) * 0.012})`;
        context.fillRect((index * 37) % textureWidth, (index * 71) % textureHeight, 1.4, 1.4);
      }
    });
    if (plasterTexture) {
      plasterTexture.wrapS = THREE.RepeatWrapping;
      plasterTexture.wrapT = THREE.RepeatWrapping;
      plasterTexture.repeat.set(2.8, 1.4);
    }

    const woodTexture = makeTexture(900, 520, (context, textureWidth, textureHeight) => {
      const gradient = context.createLinearGradient(0, 0, textureWidth, 0);
      gradient.addColorStop(0, "#4a2c1f");
      gradient.addColorStop(0.42, "#8b5836");
      gradient.addColorStop(1, "#2b170f");
      context.fillStyle = gradient;
      context.fillRect(0, 0, textureWidth, textureHeight);
      for (let y = 0; y < textureHeight; y += 9) {
        context.strokeStyle = `rgba(255,211,156,${0.045 + ((y / 9) % 3) * 0.012})`;
        context.lineWidth = 1 + ((y / 9) % 4);
        context.beginPath();
        context.moveTo(0, y + Math.sin(y * 0.04) * 5);
        context.bezierCurveTo(textureWidth * 0.28, y - 12, textureWidth * 0.58, y + 18, textureWidth, y - 3);
        context.stroke();
      }
    });
    if (woodTexture) {
      woodTexture.wrapS = THREE.RepeatWrapping;
      woodTexture.wrapT = THREE.RepeatWrapping;
      woodTexture.repeat.set(2.4, 0.8);
    }

    const paperTexture = makeTexture(800, 800, (context, textureWidth, textureHeight) => {
      context.fillStyle = "#eadbc3";
      context.fillRect(0, 0, textureWidth, textureHeight);
      for (let index = 0; index < 6200; index += 1) {
        const shade = 206 + ((index * 11) % 38);
        context.fillStyle = `rgba(${shade},${Math.max(184, shade - 18)},${Math.max(146, shade - 48)},0.07)`;
        context.fillRect((index * 47) % textureWidth, (index * 83) % textureHeight, 1, 1);
      }
      context.strokeStyle = "rgba(117,80,55,0.13)";
      context.lineWidth = 2;
      context.strokeRect(textureWidth * 0.08, textureHeight * 0.08, textureWidth * 0.84, textureHeight * 0.84);
    });

    const albumSlotTexture = makeTexture(900, 900, (context, textureWidth, textureHeight) => {
      context.fillStyle = "#ece1cd";
      context.fillRect(0, 0, textureWidth, textureHeight);
      const gradient = context.createRadialGradient(
        textureWidth * 0.48,
        textureHeight * 0.4,
        textureWidth * 0.08,
        textureWidth * 0.52,
        textureHeight * 0.54,
        textureWidth * 0.7,
      );
      gradient.addColorStop(0, "rgba(255,255,255,0.3)");
      gradient.addColorStop(1, "rgba(98,63,45,0.15)");
      context.fillStyle = gradient;
      context.fillRect(0, 0, textureWidth, textureHeight);
      context.strokeStyle = "rgba(91,55,36,0.22)";
      context.lineWidth = 4;
      context.strokeRect(textureWidth * 0.075, textureHeight * 0.075, textureWidth * 0.85, textureHeight * 0.85);
      context.fillStyle = "rgba(91,55,36,0.18)";
      context.fillRect(textureWidth * 0.12, textureHeight * 0.82, textureWidth * 0.26, 7);
      for (let index = 0; index < 3500; index += 1) {
        context.fillStyle = index % 4 === 0 ? "rgba(73,48,33,0.08)" : "rgba(255,255,255,0.08)";
        context.fillRect((index * 37) % textureWidth, (index * 61) % textureHeight, 1, 1);
      }
    });

    scene.add(new THREE.HemisphereLight("#fff4df", "#2a0d1e", 1.14));

    const keyLight = new THREE.SpotLight("#ffe6c8", 132, 13, Math.PI * 0.22, 0.48, 1.25);
    keyLight.position.set(-2.8, 3.65, 3.2);
    keyLight.target.position.set(-0.15, 0.18, -1.15);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.radius = 4;
    keyLight.shadow.bias = -0.00015;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight, keyLight.target);

    const sunsetLight = new THREE.PointLight("#ff7c9f", 13.5, 8.5, 1.45);
    sunsetLight.position.set(1.85, 1.42, 1.35);
    scene.add(sunsetLight);

    const violetLight = new THREE.PointLight("#8d55ff", 4.6, 6.5, 1.7);
    violetLight.position.set(-2.45, 1.0, 1.28);
    scene.add(violetLight);

    const cabinetGlow = new THREE.PointLight("#f5bd73", 3.4, 5.2, 1.6);
    cabinetGlow.position.set(0.35, -0.28, 1.05);
    scene.add(cabinetGlow);

    const wallMaterial = new THREE.MeshStandardMaterial({
      color: "#d2c1ac",
      map: plasterTexture || undefined,
      metalness: 0.02,
      roughness: 0.92,
    });
    const sideMaterial = new THREE.MeshStandardMaterial({ color: "#181016", metalness: 0.04, roughness: 0.9 });
    const floorMaterial = new THREE.MeshStandardMaterial({
      color: "#22140e",
      map: woodTexture || undefined,
      metalness: 0.12,
      roughness: 0.56,
    });
    const walnutMaterial = new THREE.MeshStandardMaterial({
      color: "#6b3d25",
      map: woodTexture || undefined,
      metalness: 0.1,
      roughness: 0.48,
      clearcoat: 0.18,
      clearcoatRoughness: 0.38,
    });
    const darkWalnutMaterial = new THREE.MeshStandardMaterial({
      color: "#2f1a12",
      map: woodTexture || undefined,
      metalness: 0.08,
      roughness: 0.52,
    });
    const brassMaterial = new THREE.MeshStandardMaterial({ color: "#b98a44", metalness: 0.82, roughness: 0.22 });
    const agedBrassMaterial = new THREE.MeshStandardMaterial({ color: "#7f6032", metalness: 0.72, roughness: 0.34 });
    const paperMaterial = new THREE.MeshStandardMaterial({
      color: "#eadbc3",
      map: paperTexture || undefined,
      metalness: 0.02,
      roughness: 0.78,
    });
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: "#f2dbc0",
      metalness: 0.04,
      roughness: 0.12,
      transmission: 0.2,
      transparent: true,
      opacity: 0.24,
      clearcoat: 0.7,
      clearcoatRoughness: 0.16,
    });

    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 4.65), wallMaterial);
    backWall.position.set(0, 0.98, -1.78);
    backWall.receiveShadow = true;
    scene.add(backWall);

    const skyMaterial = new THREE.MeshBasicMaterial({ map: skyTexture || undefined, color: skyTexture ? "#ffffff" : "#9a4a83" });
    skyMaterial.toneMapped = false;
    const skyPanel = new THREE.Mesh(new THREE.PlaneGeometry(7.25, 3.5), skyMaterial);
    skyPanel.position.set(0, 1.25, -1.56);
    scene.add(skyPanel);

    const trimMaterial = new THREE.MeshBasicMaterial({ color: "#1a1014", transparent: true, opacity: 0.22 });
    [
      { x: 0, y: 3.02, w: 7.45, h: 0.06 },
      { x: 0, y: -0.54, w: 7.45, h: 0.06 },
      { x: -3.74, y: 1.24, w: 0.06, h: 3.56 },
      { x: 3.74, y: 1.24, w: 0.06, h: 3.56 },
    ].forEach((bar) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(bar.w, bar.h, 0.035), trimMaterial);
      mesh.position.set(bar.x, bar.y, -1.71);
      scene.add(mesh);
    });

    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.6), sideMaterial);
    leftWall.position.set(-4.08, 0.94, 0.32);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.receiveShadow = true;
    scene.add(leftWall);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 6.6), floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.02;
    floor.receiveShadow = true;
    scene.add(floor);

    const cabinetGroup = new THREE.Group();
    const cabinetBody = new THREE.Mesh(new THREE.BoxGeometry(5.95, 0.5, 0.94), walnutMaterial);
    cabinetBody.castShadow = true;
    cabinetBody.receiveShadow = true;
    cabinetGroup.add(cabinetBody);

    const cabinetTop = new THREE.Mesh(new THREE.BoxGeometry(6.12, 0.055, 1.02), glassMaterial);
    cabinetTop.position.set(0, 0.282, 0);
    cabinetGroup.add(cabinetTop);

    const cabinetBackRail = new THREE.Mesh(new THREE.BoxGeometry(6.05, 0.14, 0.12), darkWalnutMaterial);
    cabinetBackRail.position.set(0, 0.38, -0.49);
    cabinetGroup.add(cabinetBackRail);

    [-2.34, -1.16, 0.04, 1.28, 2.46].forEach((x, index) => {
      const divider = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.44, 0.98), agedBrassMaterial);
      divider.position.set(x, -0.01, 0.01);
      cabinetGroup.add(divider);

      if (index < 4) {
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.026, 0.026), brassMaterial);
        handle.position.set(x + 0.58, 0.03, 0.5);
        cabinetGroup.add(handle);
      }
    });

    [-2.72, 2.72].forEach((x) => {
      [-0.36, 0.36].forEach((z) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.052, 0.55, 18), brassMaterial);
        leg.position.set(x, -0.48, z);
        leg.castShadow = true;
        cabinetGroup.add(leg);
      });
    });

    cabinetGroup.position.set(0.25, -0.76, -0.02);
    scene.add(cabinetGroup);

    const createGlowMaterial = (accent, opacity = 0) =>
      new THREE.MeshBasicMaterial({
        color: accent || "#ff6da1",
        transparent: true,
        opacity,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

    const createFrameStrips = (group, frameWidth, frameHeight, depth, material, z = 0.02, thickness = 0.055) => {
      [
        { x: 0, y: frameHeight / 2 + thickness / 2, w: frameWidth + thickness * 2, h: thickness },
        { x: 0, y: -frameHeight / 2 - thickness / 2, w: frameWidth + thickness * 2, h: thickness },
        { x: -frameWidth / 2 - thickness / 2, y: 0, w: thickness, h: frameHeight },
        { x: frameWidth / 2 + thickness / 2, y: 0, w: thickness, h: frameHeight },
      ].forEach((strip) => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(strip.w, strip.h, depth), material);
        mesh.position.set(strip.x, strip.y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
      });
    };

    const register = ({ id, type, group, object, glowMaterials, focusOffset, labelOffset, baseScale = 1 }) => {
      const record = {
        id,
        type,
        group,
        object,
        glowMaterials: glowMaterials || [],
        focus: group.position.clone().add(focusOffset),
        labelPosition: group.position.clone().add(labelOffset || new THREE.Vector3(0, 0.55, 0.08)),
        baseScale,
        baseY: group.position.y,
        baseRotationX: group.rotation.x,
        baseRotationY: group.rotation.y,
        baseRotationZ: group.rotation.z,
      };
      records.set(id, record);
      group.traverse((child) => {
        child.userData = { targetId: id };
      });
      object.userData = { targetId: id };
      interactive.push(object);
    };

    const posterLayouts = [
      { id: "star-map", x: -2.46, y: 1.02, w: 1.0, h: 1.32, rot: -0.05, frame: "#4f2b21" },
      { id: "red-flyer", x: 1.48, y: 1.18, w: 0.92, h: 1.18, rot: 0.045, frame: "#352019" },
      { id: "black-field", x: 2.63, y: 1.74, w: 0.66, h: 0.88, rot: -0.08, frame: "#6a4428" },
    ];

    posterLayouts.forEach((layout, index) => {
      const poster = musicPosters.find((item) => item.id === layout.id) || musicPosters[index];
      const group = new THREE.Group();
      const frameMaterial = new THREE.MeshStandardMaterial({
        color: layout.frame,
        map: woodTexture || undefined,
        metalness: 0.06,
        roughness: 0.5,
        clearcoat: 0.18,
        clearcoatRoughness: 0.28,
      });
      const mat = new THREE.Mesh(
        new THREE.BoxGeometry(layout.w, layout.h, 0.025),
        new THREE.MeshStandardMaterial({
          color: "#eadbc3",
          map: paperTexture || undefined,
          metalness: 0.02,
          roughness: 0.82,
          emissive: new THREE.Color(poster.accent),
          emissiveIntensity: 0.01,
        }),
      );
      mat.position.z = 0.028;
      mat.castShadow = true;
      mat.receiveShadow = true;
      group.add(mat);
      createFrameStrips(group, layout.w, layout.h, 0.085, frameMaterial, 0.032, 0.07);

      const brassLabel = new THREE.Mesh(new THREE.BoxGeometry(layout.w * 0.34, 0.035, 0.018), brassMaterial);
      brassLabel.position.set(-layout.w * 0.22, -layout.h * 0.39, 0.08);
      group.add(brassLabel);

      [
        [-layout.w * 0.38, layout.h * 0.39],
        [layout.w * 0.38, layout.h * 0.39],
      ].forEach(([x, y]) => {
        const pin = new THREE.Mesh(
          new THREE.SphereGeometry(0.026, 18, 12),
          new THREE.MeshStandardMaterial({ color: poster.accent, metalness: 0.42, roughness: 0.3, emissive: poster.accent, emissiveIntensity: 0.08 }),
        );
        pin.position.set(x, y, 0.088);
        group.add(pin);
      });

      const halo = new THREE.Mesh(new THREE.PlaneGeometry(layout.w + 0.32, layout.h + 0.34), createGlowMaterial(poster.accent, 0));
      halo.position.z = 0.012;
      group.add(halo);

      const hitPlane = new THREE.Mesh(new THREE.PlaneGeometry(layout.w + 0.26, layout.h + 0.26), createGlowMaterial(poster.accent, 0));
      hitPlane.position.z = 0.12;
      group.add(hitPlane);

      group.position.set(layout.x, layout.y, -1.38);
      group.rotation.z = layout.rot;
      scene.add(group);
      register({
        id: `poster:${poster.id}`,
        type: "poster",
        group,
        object: hitPlane,
        glowMaterials: [mat.material, halo.material],
        focusOffset: new THREE.Vector3(0.08, -0.02, 2.02),
        labelOffset: new THREE.Vector3(0.03, layout.h * 0.55, 0.18),
      });
    });

    const createAlbumSlot = (album, layout) => {
      const group = new THREE.Group();
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.055), darkWalnutMaterial);
      back.castShadow = true;
      back.receiveShadow = true;
      group.add(back);

      const sleeve = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.54, 0.026),
        new THREE.MeshStandardMaterial({
          color: "#eadbc3",
          map: albumSlotTexture || undefined,
          metalness: 0.02,
          roughness: 0.72,
          emissive: new THREE.Color(album.accent),
          emissiveIntensity: 0.008,
        }),
      );
      sleeve.position.z = 0.045;
      sleeve.castShadow = true;
      sleeve.receiveShadow = true;
      group.add(sleeve);

      const innerShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(0.46, 0.46),
        new THREE.MeshBasicMaterial({ color: album.shadow, transparent: true, opacity: 0.08, depthWrite: false }),
      );
      innerShadow.position.z = 0.061;
      group.add(innerShadow);

      createFrameStrips(
        group,
        0.58,
        0.58,
        0.07,
        new THREE.MeshStandardMaterial({
          color: layout.frame || "#6b3d25",
          map: woodTexture || undefined,
          metalness: 0.08,
          roughness: 0.48,
        }),
        0.07,
        0.055,
      );

      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.026, 0.02), brassMaterial);
      strip.position.set(-0.12, -0.245, 0.112);
      group.add(strip);

      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.045, 0.19), agedBrassMaterial);
      stand.position.set(0, -0.39, -0.04);
      stand.rotation.x = -0.2;
      group.add(stand);

      const hoverPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.88), createGlowMaterial(album.accent, 0));
      hoverPlane.position.z = 0.13;
      group.add(hoverPlane);

      group.position.set(layout.x, layout.y, layout.z);
      group.rotation.x = layout.rotX || 0;
      group.rotation.y = layout.rotY || 0;
      group.rotation.z = layout.rotZ || 0;
      group.scale.setScalar(layout.scale || 1);
      scene.add(group);

      register({
        id: `album:${album.id}`,
        type: "album",
        group,
        object: hoverPlane,
        glowMaterials: [sleeve.material, hoverPlane.material],
        focusOffset: new THREE.Vector3(0.05, 0.24, 1.92),
        labelOffset: new THREE.Vector3(0.02, 0.48, 0.16),
        baseScale: layout.scale || 1,
      });
    };

    const albumLayouts = [
      { x: -2.48, y: -0.3, z: 0.2, rotY: -0.36, rotZ: -0.1, scale: 0.92, frame: "#7d4c2d" },
      { x: -1.55, y: -0.05, z: 0.08, rotY: -0.21, rotZ: 0.095, scale: 1.08, frame: "#3f251b" },
      { x: -0.48, y: -0.4, z: 0.27, rotY: -0.14, rotZ: -0.04, scale: 0.9, frame: "#8b5836" },
      { x: 0.62, y: -0.14, z: 0.05, rotY: 0.14, rotZ: 0.12, scale: 1.04, frame: "#4f2b21" },
      { x: 1.5, y: -0.44, z: 0.3, rotY: 0.24, rotZ: -0.08, scale: 0.88, frame: "#744329" },
      { x: 2.36, y: -0.2, z: 0.16, rotY: 0.39, rotZ: 0.055, scale: 0.98, frame: "#352019" },
    ];
    musicAlbums.forEach((album, index) => createAlbumSlot(album, albumLayouts[index] || albumLayouts[0]));

    const vortexGroup = new THREE.Group();
    const vinylMaterial = new THREE.MeshStandardMaterial({
      color: "#070707",
      metalness: 0.28,
      roughness: 0.34,
      clearcoat: 0.74,
      clearcoatRoughness: 0.18,
    });
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.034, 96), vinylMaterial);
    disc.rotation.x = Math.PI / 2;
    disc.castShadow = true;
    disc.receiveShadow = true;
    vortexGroup.add(disc);

    const label = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.038, 64),
      new THREE.MeshStandardMaterial({ color: "#f06676", emissive: "#c14569", emissiveIntensity: 0.18, roughness: 0.52 }),
    );
    label.rotation.x = Math.PI / 2;
    label.position.z = 0.006;
    vortexGroup.add(label);

    [0.44, 0.72, 0.98].forEach((radius, index) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.012, 12, 110),
        new THREE.MeshBasicMaterial({ color: index === 1 ? "#f8f5ef" : "#ff6da1", transparent: true, opacity: index === 1 ? 0.88 : 0.52 }),
      );
      ring.rotation.x = Math.PI / 2 + index * 0.16;
      ring.rotation.y = -0.18 + index * 0.24;
      vortexGroup.add(ring);
    });

    const shardMaterial = new THREE.MeshStandardMaterial({
      color: "#ff674f",
      metalness: 0.04,
      roughness: 0.5,
      emissive: "#ff3148",
      emissiveIntensity: 0.08,
    });
    for (let index = 0; index < 9; index += 1) {
      const shard = new THREE.Mesh(new THREE.TetrahedronGeometry(0.08 + (index % 3) * 0.025, 0), shardMaterial);
      const angle = index * 0.72;
      shard.position.set(Math.cos(angle) * (0.68 + index * 0.035), Math.sin(angle) * (0.36 + index * 0.018), 0.04 + (index % 2) * 0.08);
      shard.rotation.set(index * 0.3, index * 0.5, index * 0.2);
      vortexGroup.add(shard);
    }
    vortexGroup.position.set(0.04, 0.18, -0.86);
    vortexGroup.rotation.set(-0.24, 0.08, -0.1);
    scene.add(vortexGroup);

    const buildMascot = () => {
      const group = new THREE.Group();
      const furMaterial = new THREE.MeshStandardMaterial({ color: "#8b765a", metalness: 0.02, roughness: 0.64 });
      const muzzleMaterial = new THREE.MeshStandardMaterial({ color: "#c2a987", metalness: 0.02, roughness: 0.58 });
      const creamMaterial = new THREE.MeshStandardMaterial({ color: "#f2eadf", metalness: 0.03, roughness: 0.52 });
      const denimMaterial = new THREE.MeshStandardMaterial({ color: "#3d90b0", metalness: 0.04, roughness: 0.48, clearcoat: 0.2, clearcoatRoughness: 0.3 });
      const soleMaterial = new THREE.MeshStandardMaterial({ color: "#d7e7ec", metalness: 0.02, roughness: 0.45 });
      const blackMaterial = new THREE.MeshStandardMaterial({ color: "#111111", metalness: 0.1, roughness: 0.4 });
      const pinkMaterial = new THREE.MeshStandardMaterial({ color: "#ff6da1", emissive: "#ff3e91", emissiveIntensity: 0.08, roughness: 0.42 });

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.25, 32, 24), creamMaterial);
      body.scale.set(0.88, 1.2, 0.62);
      body.position.set(0, -0.12, 0);
      group.add(body);

      const jacket = new THREE.Mesh(new THREE.SphereGeometry(0.23, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.72), denimMaterial);
      jacket.scale.set(0.9, 1.08, 0.62);
      jacket.position.set(0, -0.12, 0.026);
      group.add(jacket);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 24), furMaterial);
      head.position.set(0.02, 0.2, 0.02);
      group.add(head);

      [-0.11, 0.15].forEach((x) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.068, 22, 16), furMaterial);
        ear.position.set(x, 0.35, 0.02);
        group.add(ear);
        const inner = new THREE.Mesh(new THREE.SphereGeometry(0.038, 18, 12), muzzleMaterial);
        inner.position.set(x, 0.35, 0.038);
        inner.scale.set(0.75, 0.75, 0.38);
        group.add(inner);
      });

      const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.116, 28, 18), muzzleMaterial);
      muzzle.position.set(-0.03, 0.17, 0.16);
      muzzle.scale.set(1.38, 0.84, 0.65);
      group.add(muzzle);

      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 18, 12), blackMaterial);
      nose.position.set(-0.08, 0.19, 0.23);
      group.add(nose);

      [
        [-0.05, 0.255],
        [0.085, 0.252],
      ].forEach(([x, y]) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 18, 12), blackMaterial);
        eye.position.set(x, y, 0.19);
        group.add(eye);
        const shine = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ color: "#9be7ff" }));
        shine.position.set(x + 0.006, y + 0.006, 0.212);
        group.add(shine);
      });

      [
        { x: -0.24, y: -0.06, rz: 0.78 },
        { x: 0.25, y: -0.04, rz: -0.88 },
      ].forEach((part) => {
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.24, 12, 18), furMaterial);
        arm.position.set(part.x, part.y, 0.02);
        arm.rotation.z = part.rz;
        group.add(arm);
        const cuff = new THREE.Mesh(new THREE.SphereGeometry(0.045, 18, 12), creamMaterial);
        cuff.position.set(part.x + (part.rz > 0 ? -0.1 : 0.1), part.y - 0.1, 0.03);
        group.add(cuff);
      });

      [
        { x: -0.095, rz: 0.18 },
        { x: 0.105, rz: -0.14 },
      ].forEach((part) => {
        const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.22, 12, 18), denimMaterial);
        leg.position.set(part.x, -0.42, 0.02);
        leg.rotation.z = part.rz;
        group.add(leg);
        const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 14), soleMaterial);
        shoe.scale.set(1.35, 0.55, 0.75);
        shoe.position.set(part.x + (part.rz > 0 ? -0.035 : 0.035), -0.56, 0.08);
        group.add(shoe);
      });

      const cord = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.004, 8, 60), pinkMaterial);
      cord.position.set(0.02, 0.055, 0.17);
      cord.rotation.x = Math.PI / 2;
      cord.rotation.z = -0.18;
      group.add(cord);

      group.traverse((object) => {
        if (object.isMesh) {
          object.castShadow = true;
          object.receiveShadow = true;
        }
      });
      group.position.set(-1.48, 1.92, -0.66);
      group.rotation.set(-0.12, 0.26, -0.26);
      group.scale.setScalar(1.05);
      return group;
    };

    const mascotGroup = buildMascot();
    scene.add(mascotGroup);

    const mascotHit = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), createGlowMaterial("#ff6da1", 0));
    mascotHit.position.copy(mascotGroup.position).add(new THREE.Vector3(0, -0.08, 0.05));
    mascotHit.userData = { targetId: "poster:star-map" };
    scene.add(mascotHit);
    interactive.push(mascotHit);

    const floatingCards = new THREE.Group();
    const cardMaterial = new THREE.MeshStandardMaterial({ color: "#201721", metalness: 0.08, roughness: 0.56, emissive: "#4d1f58", emissiveIntensity: 0.04 });
    [
      { x: 1.72, y: 2.2, z: -0.68, rx: 0.35, ry: -0.22, rz: 0.42, s: 0.16 },
      { x: 2.15, y: 1.85, z: -0.48, rx: -0.2, ry: 0.34, rz: -0.24, s: 0.12 },
      { x: 2.48, y: 2.32, z: -0.92, rx: 0.12, ry: 0.55, rz: -0.6, s: 0.1 },
      { x: 1.25, y: 2.0, z: -0.84, rx: -0.26, ry: -0.4, rz: 0.22, s: 0.11 },
    ].forEach((card) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(card.s, card.s * 1.32, 0.018), cardMaterial);
      mesh.position.set(card.x, card.y, card.z);
      mesh.rotation.set(card.rx, card.ry, card.rz);
      mesh.castShadow = true;
      floatingCards.add(mesh);
    });
    scene.add(floatingCards);

    const dustGeometry = new THREE.BufferGeometry();
    const dustPositions = [];
    for (let index = 0; index < 240; index += 1) {
      dustPositions.push((Math.random() - 0.5) * 7.6, -0.7 + Math.random() * 3.45, -1.35 + Math.random() * 2.9);
    }
    dustGeometry.setAttribute("position", new THREE.Float32BufferAttribute(dustPositions, 3));
    const dust = new THREE.Points(
      dustGeometry,
      new THREE.PointsMaterial({ color: "#fff0dc", size: 0.014, transparent: true, opacity: 0.26, depthWrite: false }),
    );
    scene.add(dust);

    const setCameraFocus = (targetId) => {
      const record = targetId ? records.get(targetId) : null;
      if (!record) {
        selectedId = null;
        cameraGoal.copy(defaultCamera);
        lookGoal.copy(defaultLook);
        return;
      }
      selectedId = targetId;
      cameraGoal.copy(record.focus);
      cameraGoal.x += record.type === "poster" ? 0.16 : 0.06;
      cameraGoal.y += record.type === "poster" ? 0.05 : 0.14;
      lookGoal.copy(record.group.position);
      lookGoal.z -= 0.1;
    };
    sceneApiRef.current.focusTarget = setCameraFocus;

    const updatePointer = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      if (orbit.dragging) {
        const dx = event.clientX - orbit.lastX;
        const dy = event.clientY - orbit.lastY;
        if (Math.abs(dx) + Math.abs(dy) > 2) orbit.moved = true;
        orbit.yaw = clamp(orbit.yaw - dx * 0.0032, -0.42, 0.42);
        orbit.pitch = clamp(orbit.pitch - dy * 0.0024, -0.22, 0.24);
        orbit.lastX = event.clientX;
        orbit.lastY = event.clientY;
      }
    };

    const handlePointerDown = (event) => {
      orbit.dragging = true;
      orbit.moved = false;
      orbit.lastX = event.clientX;
      orbit.lastY = event.clientY;
      try {
        renderer.domElement.setPointerCapture?.(event.pointerId);
      } catch {
        // Synthetic QA pointer events do not always create a browser pointer-capture slot.
      }
    };

    const handlePointerUp = (event) => {
      orbit.dragging = false;
      try {
        renderer.domElement.releasePointerCapture?.(event.pointerId);
      } catch {
        // Ignore release calls for synthetic pointers that were never captured.
      }
    };

    const handleWheel = (event) => {
      event.preventDefault();
      orbit.distance = clamp(orbit.distance + event.deltaY * 0.0013, -0.5, 0.68);
    };

    const clearPointer = () => {
      pointer.set(10, 10);
      orbit.dragging = false;
      hoverId = null;
      renderer.domElement.style.cursor = "";
      callbackRef.current.onHoverTarget?.(null);
    };

    const handleClick = () => {
      if (orbit.moved) {
        orbit.moved = false;
        return;
      }
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(interactive, false)[0]?.object;
      const targetId = hit?.userData?.targetId;
      if (!targetId) {
        renderer.domElement.dataset.directSelectTarget = "";
        setCameraFocus(null);
        callbackRef.current.onSelectTarget?.(null);
        return;
      }
      renderer.domElement.dataset.directSelectTarget = targetId;
      setCameraFocus(targetId);
      callbackRef.current.onSelectTarget?.(targetId);
    };

    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("pointermove", updatePointer);
    renderer.domElement.addEventListener("pointerup", handlePointerUp);
    renderer.domElement.addEventListener("pointercancel", handlePointerUp);
    renderer.domElement.addEventListener("pointerleave", clearPointer);
    renderer.domElement.addEventListener("wheel", handleWheel, { passive: false });
    renderer.domElement.addEventListener("click", handleClick);

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    const render = (now) => {
      const time = now / 1000;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(interactive, false)[0]?.object;
      const nextHoverId = hit?.userData?.targetId || null;
      if (nextHoverId !== hoverId) {
        hoverId = nextHoverId;
        renderer.domElement.style.cursor = hoverId ? "pointer" : "";
        renderer.domElement.dataset.hoverTarget = hoverId || "";
        callbackRef.current.onHoverTarget?.(hoverId);
      }

      records.forEach((record) => {
        const isActive = record.id === selectedId;
        const isHover = record.id === hoverId;
        const targetScale = isActive ? record.baseScale * 1.11 : isHover ? record.baseScale * 1.055 : record.baseScale;
        record.group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.15);
        record.glowMaterials.forEach((material) => {
          if ("emissiveIntensity" in material) {
            material.emissiveIntensity = THREE.MathUtils.lerp(material.emissiveIntensity, isActive ? 0.13 : isHover ? 0.055 : 0.008, 0.12);
          }
          if ("opacity" in material && material.transparent) {
            material.opacity = THREE.MathUtils.lerp(material.opacity, isActive ? 0.2 : isHover ? 0.12 : 0, 0.15);
          }
        });
        if (record.type === "album") {
          record.group.rotation.x = record.baseRotationX + Math.sin(time * 0.5 + record.group.position.x) * 0.014;
          record.group.position.y = record.baseY + Math.sin(time * 0.34 + record.group.position.x) * 0.012;
        }
      });

      vortexGroup.rotation.z = -0.1 + time * 0.08;
      vortexGroup.children.forEach((child, index) => {
        if (child.geometry?.type === "TorusGeometry") {
          child.rotation.y += 0.002 + index * 0.00035;
        }
      });
      mascotGroup.position.y = 1.92 + Math.sin(time * 0.86) * 0.035;
      mascotGroup.rotation.z = -0.26 + Math.sin(time * 0.64) * 0.025;
      mascotHit.position.copy(mascotGroup.position).add(new THREE.Vector3(0, -0.08, 0.05));
      floatingCards.children.forEach((card, index) => {
        card.rotation.x += 0.0018 + index * 0.0002;
        card.rotation.y += 0.0012 + index * 0.00015;
      });
      dust.rotation.y = Math.sin(time * 0.12) * 0.018;
      dust.rotation.x = Math.cos(time * 0.1) * 0.012;

      const driftX = pointer.x > 2 ? 0 : pointer.x * (selectedId ? 0.055 : 0.18);
      const driftY = pointer.y > 2 ? 0 : pointer.y * (selectedId ? 0.035 : 0.1);
      const orbitStrength = selectedId ? 0.56 : 1;
      const idleX = selectedId || orbit.dragging ? 0 : Math.sin(time * 0.18) * 0.08;
      const idleY = selectedId || orbit.dragging ? 0 : Math.cos(time * 0.16) * 0.035;
      const cameraPosition = new THREE.Vector3(
        cameraGoal.x + driftX + idleX + Math.sin(orbit.yaw) * 0.92 * orbitStrength,
        cameraGoal.y + driftY + idleY + orbit.pitch * 0.74 * orbitStrength,
        cameraGoal.z + orbit.distance + Math.abs(Math.sin(orbit.yaw)) * 0.36,
      );
      camera.position.lerp(cameraPosition, 0.075);
      lookCurrent.lerp(lookGoal, 0.08);
      camera.lookAt(lookCurrent);

      sunsetLight.intensity = 12.4 + Math.sin(time * 1.35) * 1.1;
      cabinetGlow.intensity = 3.1 + Math.sin(time * 0.8) * 0.32;
      renderer.render(scene, camera);

      if (now - lastProjectionAt > 90) {
        lastProjectionAt = now;
        const targets = Array.from(records.values()).map((record) => {
          tempProject.copy(record.labelPosition).project(camera);
          const labelX = Number((((tempProject.x + 1) / 2) * 100).toFixed(2));
          const labelY = Number((((-tempProject.y + 1) / 2) * 100).toFixed(2));
          const labelVisible = tempProject.z > -1 && tempProject.z < 1;
          tempProject.copy(record.object.position).project(camera);
          return {
            id: record.id,
            type: record.type,
            x: labelX,
            y: labelY,
            hitX: Number((((tempProject.x + 1) / 2) * 100).toFixed(2)),
            hitY: Number((((-tempProject.y + 1) / 2) * 100).toFixed(2)),
            hitVisible: tempProject.z > -1 && tempProject.z < 1,
            visible: labelVisible,
          };
        });
        callbackRef.current.onSceneFrame?.(targets);
      }

      if (!hasCalledReady) {
        hasCalledReady = true;
        callbackRef.current.onReady?.();
      }

      if (!reducedMotion) frame = window.requestAnimationFrame(render);
    };

    frame = window.requestAnimationFrame(render);
    if (reducedMotion) render(performance.now());

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      renderer.domElement.removeEventListener("pointermove", updatePointer);
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointerup", handlePointerUp);
      renderer.domElement.removeEventListener("pointercancel", handlePointerUp);
      renderer.domElement.removeEventListener("pointerleave", clearPointer);
      renderer.domElement.removeEventListener("wheel", handleWheel);
      renderer.domElement.removeEventListener("click", handleClick);
      textures.forEach((texture) => texture.dispose());
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
      sceneApiRef.current.focusTarget = () => {};
    };
  }, []);

  return <div className="music-world-scene" ref={hostRef} />;
}

function MusicWorldSceneV3({
  focusTargetId,
  deepInspectTargetId,
  onReady,
  onHoverTarget,
  onSceneFrame,
  onSelectTarget,
  onDeepInspectTarget,
}) {
  const hostRef = useRef(null);
  const sceneApiRef = useRef({ focusTarget: () => {}, deepInspectTarget: () => {} });
  const callbackRef = useRef({ onReady, onHoverTarget, onSceneFrame, onSelectTarget, onDeepInspectTarget });

  useEffect(() => {
    callbackRef.current = { onReady, onHoverTarget, onSceneFrame, onSelectTarget, onDeepInspectTarget };
  }, [onReady, onHoverTarget, onSceneFrame, onSelectTarget, onDeepInspectTarget]);

  useEffect(() => {
    sceneApiRef.current.focusTarget(focusTargetId);
  }, [focusTargetId]);

  useEffect(() => {
    if (deepInspectTargetId) sceneApiRef.current.focusTarget(deepInspectTargetId);
    sceneApiRef.current.deepInspectTarget(deepInspectTargetId);
  }, [deepInspectTargetId]);

  useEffect(() => {
    let cleanup = () => {};
    let cancelled = false;

    loadThreeGltfRuntime().then(({ THREE, GLTFLoader }) => {
      if (cancelled) return;

      const host = hostRef.current;
      if (!host) return;

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const scene = new THREE.Scene();
      scene.background = new THREE.Color("#1b101b");
      scene.fog = new THREE.Fog("#1b101b", 10.2, 20.5);

      const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 90);
      camera.position.set(0.04, 1.42, 7.72);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true,
    });
    renderer.setClearColor("#1b101b", 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    renderer.domElement.className = "music-world-canvas";
    renderer.domElement.dataset.cameraBookmark = "wide-cabinet";
    renderer.domElement.dataset.entranceReady = "false";
    renderer.domElement.dataset.skyAssetLoaded = "false";
    renderer.domElement.dataset.visibleTextSuppressed = "true";
    renderer.domElement.dataset.closeUpActive = "false";
    renderer.domElement.dataset.windowFrameRestored = "false";
    renderer.domElement.dataset.graphicPlaqueOnly = "true";
    renderer.domElement.dataset.skyTone = "deep-purple";
    renderer.domElement.dataset.galleryMaterialPass = "8";
    renderer.domElement.dataset.placeholderHierarchy = "hero-secondary-background";
    renderer.domElement.dataset.prototypeOverlay = "suppressed";
    renderer.domElement.dataset.closeupLanguage = "camera-material-motion";
    renderer.domElement.dataset.roomReadabilityPass = "8";
    renderer.domElement.dataset.windowScale = "full-height-left";
    renderer.domElement.dataset.mascotPresence = "featured-cameo";
    renderer.domElement.dataset.compositionPass = "8";
    renderer.domElement.dataset.defaultComposition = "split-sky-gallery";
    renderer.domElement.dataset.mascotAnchor = "left-sky-flight";
    renderer.domElement.dataset.windowRole = "left-architectural-aperture";
    renderer.domElement.dataset.placeholderArtLoaded = "0";
    renderer.domElement.dataset.strongInteractionTarget = "";
    renderer.domElement.dataset.interactionPhase = "idle";
    renderer.domElement.dataset.shotProgress = "0";
    renderer.domElement.dataset.shotTarget = "";
    renderer.domElement.dataset.strongChoreography = "";
    renderer.domElement.dataset.albumPulloutDepth = "0";
    renderer.domElement.dataset.albumInspectionPhase = "idle";
    renderer.domElement.dataset.albumLabelReveal = "0";
    renderer.domElement.dataset.cabinetDrawerDepth = "0";
    renderer.domElement.dataset.skyParallaxDepth = "0";
    renderer.domElement.dataset.slotArtLoaded = "0";
    renderer.domElement.dataset.slotArtTargets = "";
    renderer.domElement.dataset.slotArtFit = "[]";
    renderer.domElement.dataset.inspectionReticle = "false";
    renderer.domElement.dataset.inspectionReticleTarget = "";
    renderer.domElement.dataset.surfaceMotion = "false";
    renderer.domElement.dataset.surfaceMotionTarget = "";
    renderer.domElement.dataset.surfaceMotionMode = "";
    renderer.domElement.dataset.hoverResponse = "false";
    renderer.domElement.dataset.hoverResponseTarget = "";
    renderer.domElement.dataset.hoverResponseMode = "";
    renderer.domElement.dataset.objectMotion = "false";
    renderer.domElement.dataset.objectMotionTarget = "";
    renderer.domElement.dataset.objectMotionMode = "";
    renderer.domElement.dataset.detailMarker = "false";
    renderer.domElement.dataset.detailMarkerTarget = "";
    renderer.domElement.dataset.detailMarkerMode = "";
    renderer.domElement.dataset.objectDetail = "false";
    renderer.domElement.dataset.objectDetailTarget = "";
    renderer.domElement.dataset.objectDetailMode = "";
    renderer.domElement.dataset.deepInspection = "false";
    renderer.domElement.dataset.deepInspectionTarget = "";
    renderer.domElement.dataset.deepInspectionMode = "";
    renderer.domElement.dataset.deepMeasurement = "false";
    renderer.domElement.dataset.deepMeasurementTarget = "";
    renderer.domElement.dataset.deepMeasurementMode = "";
    renderer.domElement.setAttribute("aria-label", "Interactive 3D sky cabinet music room built from Blender assets");
    host.appendChild(renderer.domElement);

    const interactive = [];
    const records = new Map();
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(10, 10);
    const defaultCamera = new THREE.Vector3(0.04, 1.34, 7.78);
    const defaultLook = new THREE.Vector3(-0.04, 1.13, 0.2);
    const cameraBookmarks = {
      "wide-cabinet": {
        camera: defaultCamera.clone(),
        look: defaultLook.clone(),
      },
      "album-close": {
        camera: new THREE.Vector3(0, 1.04, 2.22),
        look: new THREE.Vector3(0, 0.86, 0.98),
      },
      "poster-close": {
        camera: new THREE.Vector3(0.12, 1.48, 1.38),
        look: new THREE.Vector3(0.12, 1.46, -0.52),
      },
      "mascot-close": {
        camera: new THREE.Vector3(-2.04, 1.78, 3.42),
        look: new THREE.Vector3(-2.38, 1.68, 0.5),
      },
      "sky-cameo": {
        camera: new THREE.Vector3(-1.86, 1.8, 5.08),
        look: new THREE.Vector3(-2.62, 1.58, -0.88),
      },
    };
    const smoothStep = (edge0, edge1, value) => {
      const x = clamp((value - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
      return x * x * (3 - 2 * x);
    };
    const shotDurationFor = (targetId) => {
      if (targetId?.startsWith("album:")) return 1.68;
      if (targetId?.startsWith("poster:")) return 1.02;
      return (
        {
          "object:cabinet": 1.16,
          "object:sky-window": 1.24,
          "object:mascot": 1.08,
        }[targetId] || 0.86
      );
    };
    const cameraGoal = defaultCamera.clone();
    const lookGoal = defaultLook.clone();
    const lookCurrent = defaultLook.clone();
    const tempProject = new THREE.Vector3();
    const directedCameraOffset = new THREE.Vector3();
    const directedLookOffset = new THREE.Vector3();
    const directedLookGoal = new THREE.Vector3();
    const orbit = { dragging: false, moved: false, yaw: 0, pitch: 0, distance: 0, lastX: 0, lastY: 0 };
    const animated = {
      mascot: null,
      cabinetDrawers: [],
      cabinetHandles: [],
      skyPlane: null,
      skyBits: [],
    };
    const generatedTextures = [];
    const slotTextures = [];
    const slotArtReports = [];
    let width = 1;
    let height = 1;
    let frame = 0;
    let hoverId = null;
    let selectedId = null;
    let selectedByCanvasId = null;
    let selectedAt = 0;
    let shotTargetId = "";
    let shotBookmark = "wide-cabinet";
    let selectionPulse = 0;
    let selectionPulseTargetId = null;
    let deepInspectId = null;
    let deepInspectionPulse = 0;
    let deepInspectionPulseTargetId = null;
    let hasCalledReady = false;
    let lastProjectionAt = 0;
    let lastRenderTime = 0;
    let assetRoot = null;
    let skyAssetReady = false;
    let disposed = false;
    const markReadyIfPossible = () => {
      if (!hasCalledReady && assetRoot && skyAssetReady) {
        hasCalledReady = true;
        renderer.domElement.dataset.entranceReady = "true";
        callbackRef.current.onReady?.();
      }
    };

    const hemiLight = new THREE.HemisphereLight("#eadfd5", "#261224", 1.62);
    scene.add(hemiLight);

    const keyLight = new THREE.SpotLight("#ead7c2", 70, 15, Math.PI * 0.24, 0.62, 1.18);
    keyLight.position.set(-3.4, 4.5, 5.2);
    keyLight.target.position.set(0.1, 0.92, -0.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    scene.add(keyLight, keyLight.target);

    const magentaLight = new THREE.PointLight("#a14d83", 6.8, 7.6, 1.72);
    magentaLight.position.set(-2.2, 1.5, 0.9);
    scene.add(magentaLight);

    const cabinetWarmGlow = new THREE.PointLight("#c49470", 2.8, 5.6, 1.55);
    cabinetWarmGlow.position.set(0.62, 1.12, 1.45);
    scene.add(cabinetWarmGlow);
    const cabinetEdgeLight = new THREE.PointLight("#d4c5b2", 1.8, 4.8, 1.7);
    cabinetEdgeLight.position.set(2.3, 1.08, 2.05);
    scene.add(cabinetEdgeLight);
    const plumWallWash = new THREE.PointLight("#9f5f92", 7.4, 7.2, 1.72);
    plumWallWash.position.set(2.2, 2.05, 1.45);
    scene.add(plumWallWash);

    const createSelectionSpotTexture = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 512;
      const context = canvas.getContext("2d");
      const glow = context.createRadialGradient(256, 256, 8, 256, 256, 252);
      glow.addColorStop(0, "rgba(255,255,255,0.58)");
      glow.addColorStop(0.22, "rgba(255,255,255,0.34)");
      glow.addColorStop(0.58, "rgba(255,255,255,0.08)");
      glow.addColorStop(1, "rgba(255,255,255,0)");
      context.fillStyle = glow;
      context.fillRect(0, 0, canvas.width, canvas.height);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      generatedTextures.push(texture);
      return texture;
    };

    const selectionStageFloorMaterial = new THREE.MeshBasicMaterial({
      map: createSelectionSpotTexture(),
      color: "#ff6da1",
      transparent: true,
      opacity: 0,
      depthWrite: false,
      toneMapped: false,
      blending: THREE.AdditiveBlending,
    });
    const selectionStageWallMaterial = selectionStageFloorMaterial.clone();
    selectionStageWallMaterial.map = createSelectionSpotTexture();
    const selectionStageFloor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), selectionStageFloorMaterial);
    selectionStageFloor.name = "runtime_selection_stage_floor";
    selectionStageFloor.rotation.x = -Math.PI / 2;
    selectionStageFloor.position.set(0, 0.052, 0);
    selectionStageFloor.renderOrder = 7;
    selectionStageFloor.visible = false;
    scene.add(selectionStageFloor);
    const selectionStageWall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), selectionStageWallMaterial);
    selectionStageWall.name = "runtime_selection_stage_wall";
    selectionStageWall.position.set(0, 1.2, -0.64);
    selectionStageWall.renderOrder = 6;
    selectionStageWall.visible = false;
    scene.add(selectionStageWall);

    const focusBeaconMaterial = new THREE.MeshBasicMaterial({
      color: "#ff6da1",
      transparent: true,
      opacity: 0,
      depthWrite: false,
      toneMapped: false,
    });
    const focusBeaconInnerMaterial = focusBeaconMaterial.clone();
    const focusBeaconGroup = new THREE.Group();
    focusBeaconGroup.name = "runtime_object_focus_beacon";
    focusBeaconGroup.visible = false;
    const focusBeaconRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.006, 12, 96), focusBeaconMaterial);
    const focusBeaconInnerRing = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.0035, 10, 72), focusBeaconInnerMaterial);
    const focusBeaconNeedle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.82, 12),
      new THREE.MeshBasicMaterial({
        color: "#ff6da1",
        transparent: true,
        opacity: 0,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    focusBeaconNeedle.rotation.z = Math.PI / 2;
    focusBeaconGroup.add(focusBeaconRing, focusBeaconInnerRing, focusBeaconNeedle);
    scene.add(focusBeaconGroup);

    const focusBeaconLight = new THREE.PointLight("#ff6da1", 0, 2.8, 1.6);
    scene.add(focusBeaconLight);

    const inspectionFillLight = new THREE.PointLight("#ff6da1", 0, 3.6, 1.45);
    scene.add(inspectionFillLight);

    const inspectionReticleMaterial = new THREE.MeshBasicMaterial({
      color: "#f8d6a0",
      transparent: true,
      opacity: 0,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
      blending: THREE.AdditiveBlending,
    });
    const inspectionReticleAccentMaterial = inspectionReticleMaterial.clone();
    const inspectionReticleLineMaterial = new THREE.LineBasicMaterial({
      color: "#f8d6a0",
      transparent: true,
      opacity: 0,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
      blending: THREE.AdditiveBlending,
    });
    const inspectionReticleGroup = new THREE.Group();
    inspectionReticleGroup.name = "runtime_inspection_reticle";
    inspectionReticleGroup.visible = false;
    const reticleHalo = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.0035, 10, 48), inspectionReticleAccentMaterial);
    reticleHalo.position.set(-0.08, 0.03, 0);
    const reticleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.38, 10), inspectionReticleMaterial);
    reticleBar.rotation.z = Math.PI / 2;
    reticleBar.position.set(0.15, 0.03, 0);
    const reticleTickA = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 10), inspectionReticleMaterial);
    reticleTickA.position.set(-0.04, 0.03, 0);
    const reticleTickB = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 10), inspectionReticleMaterial);
    reticleTickB.position.set(0.34, 0.03, 0);
    const reticleBead = new THREE.Mesh(new THREE.SphereGeometry(0.024, 18, 10), inspectionReticleAccentMaterial);
    reticleBead.position.set(-0.11, 0.03, 0);
    const reticlePin = new THREE.Mesh(new THREE.SphereGeometry(0.012, 14, 8), inspectionReticleAccentMaterial);
    reticlePin.position.set(0.4, 0.03, 0);
    inspectionReticleGroup.add(reticleHalo, reticleBar, reticleTickA, reticleTickB, reticleBead, reticlePin);
    scene.add(inspectionReticleGroup);
    const inspectionReticleLinePositions = new Float32Array(6);
    const inspectionReticleLineGeometry = new THREE.BufferGeometry();
    inspectionReticleLineGeometry.setAttribute("position", new THREE.BufferAttribute(inspectionReticleLinePositions, 3));
    const inspectionReticleLine = new THREE.Line(inspectionReticleLineGeometry, inspectionReticleLineMaterial);
    inspectionReticleLine.name = "runtime_inspection_reticle_thread";
    inspectionReticleLine.renderOrder = 24;
    inspectionReticleLine.visible = false;
    scene.add(inspectionReticleLine);

    const detailMarkerPaperMaterial = new THREE.MeshStandardMaterial({
      color: "#ead0ad",
      roughness: 0.82,
      metalness: 0.02,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const detailMarkerPaperShadowMaterial = new THREE.MeshBasicMaterial({
      color: "#3b1f18",
      transparent: true,
      opacity: 0,
      depthWrite: false,
      toneMapped: false,
    });
    const detailMarkerBrassMaterial = new THREE.MeshStandardMaterial({
      color: "#6c675d",
      roughness: 0.78,
      metalness: 0.32,
      emissive: "#191715",
      emissiveIntensity: 0,
      transparent: true,
      opacity: 0,
    });
    const detailMarkerThreadMaterial = new THREE.LineBasicMaterial({
      color: "#8f887a",
      transparent: true,
      opacity: 0,
      depthWrite: false,
      toneMapped: false,
    });
    const detailMarkerGroup = new THREE.Group();
    detailMarkerGroup.name = "runtime_diegetic_detail_marker";
    detailMarkerGroup.visible = false;
    const detailMarkerShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.065), detailMarkerPaperShadowMaterial);
    detailMarkerShadow.name = "runtime_detail_marker_paper_shadow";
    detailMarkerShadow.position.set(0.009, -0.008, -0.006);
    const detailMarkerPaper = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.065), detailMarkerPaperMaterial);
    detailMarkerPaper.name = "runtime_detail_marker_paper_tag";
    const detailMarkerPin = new THREE.Mesh(new THREE.SphereGeometry(0.014, 18, 10), detailMarkerBrassMaterial);
    detailMarkerPin.name = "runtime_detail_marker_brass_pin";
    detailMarkerPin.position.set(-0.039, 0.02, 0.018);
    const detailMarkerBead = new THREE.Mesh(new THREE.SphereGeometry(0.009, 16, 8), detailMarkerBrassMaterial);
    detailMarkerBead.name = "runtime_detail_marker_brass_bead";
    detailMarkerBead.position.set(0.039, -0.018, 0.018);
    detailMarkerGroup.add(detailMarkerShadow, detailMarkerPaper, detailMarkerPin, detailMarkerBead);
    detailMarkerGroup.renderOrder = 23;
    scene.add(detailMarkerGroup);
    const detailMarkerThreadPositions = new Float32Array(6);
    const detailMarkerThreadGeometry = new THREE.BufferGeometry();
    detailMarkerThreadGeometry.setAttribute("position", new THREE.BufferAttribute(detailMarkerThreadPositions, 3));
    const detailMarkerThread = new THREE.Line(detailMarkerThreadGeometry, detailMarkerThreadMaterial);
    detailMarkerThread.name = "runtime_diegetic_detail_marker_thread";
    detailMarkerThread.renderOrder = 22;
    detailMarkerThread.visible = false;
    scene.add(detailMarkerThread);

    const objectDetailGlassMaterial = new THREE.MeshStandardMaterial({
      color: "#ffd1ef",
      roughness: 0.16,
      metalness: 0.02,
      emissive: "#ff4fb0",
      emissiveIntensity: 0,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const objectDetailBrassMaterial = new THREE.MeshStandardMaterial({
      color: "#6f6b64",
      roughness: 0.86,
      metalness: 0.22,
      emissive: "#151412",
      emissiveIntensity: 0,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const objectDetailThreadMaterial = new THREE.LineBasicMaterial({
      color: "#7d776b",
      transparent: true,
      opacity: 0,
      depthWrite: false,
      toneMapped: false,
    });
    const objectDetailGroup = new THREE.Group();
    objectDetailGroup.name = "runtime_object_micro_detail_rig";
    objectDetailGroup.visible = false;
    const objectDetailOuterRing = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.0032, 10, 64), objectDetailGlassMaterial);
    objectDetailOuterRing.name = "runtime_object_detail_outer_ring";
    const objectDetailInnerRing = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.0024, 8, 48), objectDetailBrassMaterial);
    objectDetailInnerRing.name = "runtime_object_detail_inner_ring";
    const objectDetailNeedle = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.22, 8), objectDetailBrassMaterial);
    objectDetailNeedle.name = "runtime_object_detail_needle";
    objectDetailNeedle.rotation.z = Math.PI / 2;
    objectDetailNeedle.position.set(0.08, 0.0, 0.004);
    const objectDetailBeads = [0, 1, 2].map((index) => {
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.008 + index * 0.0015, 14, 8), objectDetailBrassMaterial);
      bead.name = `runtime_object_detail_bead_${index}`;
      bead.position.set(-0.058 + index * 0.054, -0.047 + index * 0.016, 0.016);
      return bead;
    });
    objectDetailGroup.add(objectDetailOuterRing, objectDetailInnerRing, objectDetailNeedle, ...objectDetailBeads);
    objectDetailGroup.renderOrder = 25;
    scene.add(objectDetailGroup);
    const objectDetailThreadPositions = new Float32Array(6);
    const objectDetailThreadGeometry = new THREE.BufferGeometry();
    objectDetailThreadGeometry.setAttribute("position", new THREE.BufferAttribute(objectDetailThreadPositions, 3));
    const objectDetailThread = new THREE.Line(objectDetailThreadGeometry, objectDetailThreadMaterial);
    objectDetailThread.name = "runtime_object_micro_detail_thread";
    objectDetailThread.renderOrder = 24;
    objectDetailThread.visible = false;
    scene.add(objectDetailThread);

    const deepInspectionGlassMaterial = new THREE.MeshStandardMaterial({
      color: "#ffd9f4",
      roughness: 0.08,
      metalness: 0.02,
      emissive: "#ff5eb8",
      emissiveIntensity: 0,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const deepInspectionBrassMaterial = new THREE.MeshStandardMaterial({
      color: "#6a665e",
      roughness: 0.82,
      metalness: 0.28,
      emissive: "#151412",
      emissiveIntensity: 0,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const deepMeasurementMaterial = new THREE.MeshStandardMaterial({
      color: "#767064",
      roughness: 0.86,
      metalness: 0.24,
      emissive: "#151412",
      emissiveIntensity: 0,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const deepInspectionThreadMaterial = new THREE.LineBasicMaterial({
      color: "#7d776b",
      transparent: true,
      opacity: 0,
      depthWrite: false,
      toneMapped: false,
    });
    const deepInspectionGroup = new THREE.Group();
    deepInspectionGroup.name = "runtime_deep_inspection_loupe";
    deepInspectionGroup.visible = false;
    const deepInspectionLens = new THREE.Mesh(new THREE.CircleGeometry(0.17, 72), deepInspectionGlassMaterial);
    deepInspectionLens.name = "runtime_deep_inspection_glass_lens";
    const deepInspectionOuterRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.006, 12, 72), deepInspectionBrassMaterial);
    deepInspectionOuterRing.name = "runtime_deep_inspection_brass_outer_ring";
    const deepInspectionInnerRing = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.003, 10, 56), deepInspectionBrassMaterial);
    deepInspectionInnerRing.name = "runtime_deep_inspection_brass_inner_ring";
    const deepInspectionNeedle = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.43, 10), deepInspectionBrassMaterial);
    deepInspectionNeedle.name = "runtime_deep_inspection_needle";
    deepInspectionNeedle.rotation.z = Math.PI / 2;
    const deepInspectionTickA = new THREE.Mesh(new THREE.CylinderGeometry(0.0026, 0.0026, 0.18, 8), deepInspectionBrassMaterial);
    deepInspectionTickA.name = "runtime_deep_inspection_vertical_tick";
    deepInspectionTickA.position.set(-0.085, 0, 0.012);
    const deepInspectionTickB = new THREE.Mesh(new THREE.CylinderGeometry(0.0026, 0.0026, 0.18, 8), deepInspectionBrassMaterial);
    deepInspectionTickB.name = "runtime_deep_inspection_horizontal_tick";
    deepInspectionTickB.rotation.z = Math.PI / 2;
    deepInspectionTickB.position.set(0.085, 0, 0.012);
    const deepInspectionBeads = [0, 1, 2, 3].map((index) => {
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.01 + index * 0.001, 16, 8), deepInspectionBrassMaterial);
      bead.name = `runtime_deep_inspection_brass_bead_${index}`;
      bead.position.set(-0.11 + index * 0.072, -0.145 + Math.sin(index) * 0.012, 0.026);
      return bead;
    });
    const deepMeasurementGroup = new THREE.Group();
    deepMeasurementGroup.name = "runtime_deep_inspection_measurement_rig";
    deepMeasurementGroup.visible = false;
    const deepMeasurementRailX = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.42, 8), deepMeasurementMaterial);
    deepMeasurementRailX.name = "runtime_deep_measurement_horizontal_rail";
    deepMeasurementRailX.rotation.z = Math.PI / 2;
    deepMeasurementRailX.position.set(0.018, -0.238, 0.036);
    const deepMeasurementRailY = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.34, 8), deepMeasurementMaterial);
    deepMeasurementRailY.name = "runtime_deep_measurement_vertical_rail";
    deepMeasurementRailY.position.set(-0.216, -0.078, 0.036);
    const deepMeasurementTicks = [
      [-0.192, -0.238, 0.047],
      [0.228, -0.238, 0.047],
      [-0.216, -0.248, 0.047],
      [-0.216, 0.092, 0.047],
    ].map((position, index) => {
      const tick = new THREE.Mesh(new THREE.SphereGeometry(0.008 + (index % 2) * 0.002, 14, 8), deepMeasurementMaterial);
      tick.name = `runtime_deep_measurement_brass_tick_${index}`;
      tick.position.set(position[0], position[1], position[2]);
      return tick;
    });
    deepMeasurementGroup.add(deepMeasurementRailX, deepMeasurementRailY, ...deepMeasurementTicks);
    deepInspectionGroup.add(
      deepInspectionLens,
      deepInspectionOuterRing,
      deepInspectionInnerRing,
      deepInspectionNeedle,
      deepInspectionTickA,
      deepInspectionTickB,
      ...deepInspectionBeads,
      deepMeasurementGroup,
    );
    deepInspectionGroup.renderOrder = 28;
    scene.add(deepInspectionGroup);
    const deepInspectionThreadPositions = new Float32Array(6);
    const deepInspectionThreadGeometry = new THREE.BufferGeometry();
    deepInspectionThreadGeometry.setAttribute("position", new THREE.BufferAttribute(deepInspectionThreadPositions, 3));
    const deepInspectionThread = new THREE.Line(deepInspectionThreadGeometry, deepInspectionThreadMaterial);
    deepInspectionThread.name = "runtime_deep_inspection_thread";
    deepInspectionThread.renderOrder = 27;
    deepInspectionThread.visible = false;
    scene.add(deepInspectionThread);
    const deepInspectionLight = new THREE.PointLight("#ff6da1", 0, 2.6, 1.5);
    scene.add(deepInspectionLight);

    const createCanvasTexture = (draw, repeatX = 1, repeatY = 1) => {
      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = 1024;
      const context = canvas.getContext("2d");
      draw(context, canvas.width, canvas.height);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(repeatX, repeatY);
      texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      generatedTextures.push(texture);
      return texture;
    };

    const skyTexture = createCanvasTexture((context, w, h) => {
      context.fillStyle = "#08070b";
      context.fillRect(0, 0, w, h);

      const drawWindowPath = () => {
        context.beginPath();
        context.moveTo(w * 0.055, h * 0.86);
        context.lineTo(w * 0.055, h * 0.52);
        context.quadraticCurveTo(w * 0.055, h * 0.38, w * 0.13, h * 0.34);
        context.lineTo(w * 0.25, h * 0.34);
        context.quadraticCurveTo(w * 0.31, h * 0.34, w * 0.34, h * 0.23);
        context.lineTo(w * 0.39, h * 0.12);
        context.quadraticCurveTo(w * 0.405, h * 0.085, w * 0.46, h * 0.085);
        context.lineTo(w * 0.91, h * 0.085);
        context.quadraticCurveTo(w * 0.975, h * 0.085, w * 0.975, h * 0.19);
        context.lineTo(w * 0.975, h * 0.78);
        context.quadraticCurveTo(w * 0.975, h * 0.86, w * 0.92, h * 0.86);
        context.closePath();
      };

      context.save();
      drawWindowPath();
      context.clip();

      const gradient = context.createLinearGradient(0, 0, w, h);
      gradient.addColorStop(0, "#5b285d");
      gradient.addColorStop(0.42, "#332b6d");
      gradient.addColorStop(1, "#071426");
      context.fillStyle = gradient;
      context.fillRect(0, 0, w, h);

      const horizon = context.createRadialGradient(w * 0.22, h * 0.74, 0, w * 0.22, h * 0.74, w * 0.56);
      horizon.addColorStop(0, "rgba(190, 96, 129, 0.36)");
      horizon.addColorStop(0.46, "rgba(97, 48, 103, 0.2)");
      horizon.addColorStop(1, "rgba(9, 13, 32, 0)");
      context.fillStyle = horizon;
      context.fillRect(0, 0, w, h);

      const paintCloud = (x, y, scale, tint, shadow) => {
        context.save();
        context.translate(x, y);
        context.scale(scale, scale * 0.5);
        const cloud = context.createRadialGradient(0, 0, 10, 0, 0, 300);
        cloud.addColorStop(0, tint);
        cloud.addColorStop(0.58, shadow);
        cloud.addColorStop(1, "rgba(255,255,255,0)");
        context.fillStyle = cloud;
        for (let i = 0; i < 7; i += 1) {
          context.beginPath();
          context.ellipse((i - 3) * 86, Math.sin(i * 1.3) * 30, 152 - i * 7, 78 + (i % 2) * 24, 0, 0, Math.PI * 2);
          context.fill();
        }
        context.restore();
      };
      paintCloud(w * 0.22, h * 0.62, 0.68, "rgba(178, 118, 156, 0.24)", "rgba(55, 34, 91, 0.18)");
      paintCloud(w * 0.7, h * 0.34, 0.54, "rgba(111, 92, 160, 0.22)", "rgba(12, 18, 48, 0.18)");
      paintCloud(w * 0.52, h * 0.78, 0.58, "rgba(188, 94, 128, 0.18)", "rgba(44, 24, 70, 0.14)");

      context.fillStyle = "rgba(7, 10, 23, 0.42)";
      for (let i = 0; i < 12; i += 1) {
        const x = w * (0.08 + i * 0.055 + Math.sin(i) * 0.012);
        const y = h * (0.63 + (i % 4) * 0.055);
        context.fillRect(x, y, 10 + (i % 5) * 10, h - y);
      }

      context.fillStyle = "rgba(236,238,255,0.78)";
      for (let i = 0; i < 74; i += 1) {
        const x = w * (0.11 + ((Math.sin(i * 18.7) * 0.5 + 0.5) * 0.78));
        const y = h * (0.12 + ((Math.cos(i * 9.3) * 0.5 + 0.5) * 0.48));
        context.globalAlpha = 0.08 + (i % 5) * 0.026;
        context.fillRect(x, y, 1.4, 1.4);
      }
      context.globalAlpha = 1;
      context.restore();

      context.save();
      drawWindowPath();
      context.lineWidth = 18;
      context.strokeStyle = "rgba(16, 14, 18, 0.88)";
      context.stroke();
      context.lineWidth = 2;
      context.strokeStyle = "rgba(120, 127, 130, 0.13)";
      context.stroke();
      context.restore();

      context.fillStyle = "rgba(18, 16, 20, 0.82)";
      context.fillRect(0, h * 0.84, w, h * 0.16);
      context.strokeStyle = "rgba(150, 154, 156, 0.06)";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(w * 0.04, h * 0.84);
      context.lineTo(w * 0.96, h * 0.84);
      context.stroke();
    });

    const wallTexture = createCanvasTexture((context, w, h) => {
      context.fillStyle = "#19141d";
      context.fillRect(0, 0, w, h);
      for (let i = 0; i < 220; i += 1) {
        const shade = 26 + (i % 18);
        context.fillStyle = `rgba(${shade + 10}, ${shade + 6}, ${shade + 16}, ${0.008 + (i % 5) * 0.002})`;
        context.fillRect((Math.sin(i * 19.17) * 0.5 + 0.5) * w, (Math.cos(i * 7.41) * 0.5 + 0.5) * h, 1 + (i % 2), 1 + (i % 2));
      }
      context.strokeStyle = "rgba(188, 180, 204, 0.012)";
      context.lineWidth = 1;
      for (let i = 0; i < 6; i += 1) {
        context.beginPath();
        context.moveTo((i / 6) * w, 0);
        context.bezierCurveTo(w * 0.3, h * 0.22 + i * 6, w * 0.72, h * 0.58 - i * 5, w, h * 0.86);
        context.stroke();
      }
    }, 1.35, 1);

    const woodTexture = createCanvasTexture((context, w, h) => {
      context.fillStyle = "#171214";
      context.fillRect(0, 0, w, h);
      for (let plank = 0; plank < 7; plank += 1) {
        const x = (plank / 7) * w;
        const plankGradient = context.createLinearGradient(x, 0, x + w / 7, h);
        plankGradient.addColorStop(0, "rgba(62, 52, 48, 0.08)");
        plankGradient.addColorStop(0.5, "rgba(76, 64, 58, 0.055)");
        plankGradient.addColorStop(1, "rgba(18, 14, 15, 0.22)");
        context.fillStyle = plankGradient;
        context.fillRect(x, 0, w / 7, h);
        context.strokeStyle = "rgba(7, 6, 7, 0.18)";
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x + Math.sin(plank) * 4, h);
        context.stroke();
      }
      context.strokeStyle = "rgba(180, 160, 146, 0.018)";
      context.lineWidth = 1;
      for (let i = 0; i < 18; i += 1) {
        const y = (i / 18) * h;
        context.beginPath();
        for (let x = 0; x <= w; x += 44) {
          const wave = Math.sin(x * 0.014 + i * 0.7) * 3;
          if (x === 0) context.moveTo(x, y + wave);
          else context.lineTo(x, y + wave);
        }
        context.stroke();
      }
    }, 2.4, 1.35);

    const createWindowArchitecture = () => {
      const group = new THREE.Group();
      group.name = "runtime_left_window_architecture";
      const walnutTrimMaterial = new THREE.MeshStandardMaterial({
        map: woodTexture,
        color: "#4b2d20",
        roughness: 0.62,
        metalness: 0.01,
      });
      const shadowMaterial = new THREE.MeshStandardMaterial({
        color: "#171016",
        roughness: 0.96,
        metalness: 0,
      });
      const brassMaterial = new THREE.MeshStandardMaterial({
        color: "#9a7040",
        roughness: 0.36,
        metalness: 0.7,
      });
      const addBox = (name, size, position, material = walnutTrimMaterial) => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), material);
        mesh.name = name;
        mesh.position.set(position[0], position[1], position[2]);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        return mesh;
      };
      addBox("runtime_architectural_window_mask", [0.12, 2.96, 0.24], [-0.88, 1.53, -0.86], shadowMaterial);
      addBox("runtime_window_right_pillar", [0.2, 3.08, 0.34], [-0.98, 1.54, -0.74], walnutTrimMaterial);
      addBox("runtime_window_left_reveal", [0.16, 3.08, 0.32], [-4.42, 1.54, -0.78], shadowMaterial);
      addBox("runtime_window_top_reveal", [3.62, 0.18, 0.34], [-2.7, 3.02, -0.76], walnutTrimMaterial);
      addBox("runtime_window_bottom_sill", [3.68, 0.2, 0.48], [-2.7, 0.16, -0.62], walnutTrimMaterial);
      addBox("runtime_window_bottom_shadow", [3.46, 0.055, 0.36], [-2.7, 0.055, -0.48], shadowMaterial);
      addBox("runtime_window_right_brass_reveal", [0.022, 2.72, 0.04], [-1.1, 1.52, -0.54], brassMaterial);
      addBox("runtime_window_top_brass_reveal", [3.18, 0.022, 0.04], [-2.68, 2.88, -0.54], brassMaterial);
      renderer.domElement.dataset.windowScale = "full-height-left";
      renderer.domElement.dataset.windowFrameRestored = "true";
      renderer.domElement.dataset.windowRole = "left-architectural-aperture";
      renderer.domElement.dataset.compositionPass = "8";
      renderer.domElement.dataset.defaultComposition = "split-sky-gallery";
      renderer.domElement.dataset.mascotAnchor = "left-sky-flight";
      scene.add(group);
      return group;
    };

    const createGalleryCabinetPass4 = () => {
      const group = new THREE.Group();
      group.name = "runtime_gallery_cabinet_pass5";
      const darkWoodMaterial = new THREE.MeshStandardMaterial({
        map: woodTexture,
        color: "#372821",
        roughness: 0.965,
        metalness: 0.015,
      });
      const shadowWoodMaterial = new THREE.MeshStandardMaterial({
        map: woodTexture,
        color: "#251b18",
        roughness: 0.985,
        metalness: 0,
      });
      const blackInsetMaterial = new THREE.MeshStandardMaterial({
        color: "#191719",
        roughness: 0.96,
        metalness: 0.02,
      });
      const satinTrimMaterial = new THREE.MeshStandardMaterial({
        color: "#535250",
        roughness: 0.96,
        metalness: 0.12,
      });
      const softClothMaterial = new THREE.MeshStandardMaterial({
        color: "#282727",
        roughness: 0.99,
        metalness: 0,
      });
      const addBox = (name, size, position, material = darkWoodMaterial) => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), material);
        mesh.name = name;
        mesh.position.set(position[0], position[1], position[2]);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        return mesh;
      };

      addBox("runtime_gallery_low_horizontal_case", [6.62, 0.34, 0.46], [0.04, 0.27, 1.04], darkWoodMaterial);
      addBox("runtime_gallery_low_case_shadow_inset", [6.28, 0.18, 0.055], [0.05, 0.32, 1.285], blackInsetMaterial);
      addBox("runtime_gallery_low_top_satin_slab", [6.86, 0.052, 0.58], [0.04, 0.5, 1.04], shadowWoodMaterial);
      addBox("runtime_gallery_low_front_satin_trim", [6.7, 0.026, 0.035], [0.04, 0.51, 1.34], satinTrimMaterial);
      addBox("runtime_gallery_low_warm_shelf_edge", [5.82, 0.018, 0.024], [-0.08, 0.486, 1.355], new THREE.MeshBasicMaterial({
        color: "#8a7d68",
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        toneMapped: false,
      }));
      addBox("runtime_gallery_low_midtone_lift", [5.66, 0.13, 0.018], [-0.08, 0.355, 1.372], new THREE.MeshBasicMaterial({
        color: "#7b6858",
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        toneMapped: false,
      }));
      addBox("runtime_gallery_room_floor_contact_shadow", [6.82, 0.012, 0.42], [0.06, 0.064, 1.5], new THREE.MeshBasicMaterial({
        color: "#100d0f",
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
        toneMapped: false,
      }));

      addBox("runtime_gallery_record_bay_left", [0.72, 0.42, 0.36], [-3.02, 0.28, 1.16], blackInsetMaterial);
      for (let index = 0; index < 9; index += 1) {
        addBox(
          `runtime_gallery_record_spine_${index}`,
          [0.018, 0.36 + (index % 3) * 0.018, 0.28],
          [-3.28 + index * 0.055, 0.3, 1.28],
          index % 3 === 0 ? satinTrimMaterial : softClothMaterial,
        );
      }

      [
        [-1.08, 0.31, 1.33, 0.76, 0.18],
        [-0.22, 0.31, 1.33, 0.76, 0.18],
        [0.72, 0.31, 1.33, 0.9, 0.2],
        [1.76, 0.32, 1.33, 0.78, 0.22],
      ].forEach(([x, y, z, w, h], index) => {
        addBox(`runtime_gallery_drawer_front_${index}`, [w, h, 0.044], [x, y, z], index === 2 ? shadowWoodMaterial : blackInsetMaterial);
        addBox(`runtime_gallery_drawer_pull_${index}`, [w * 0.32, 0.022, 0.028], [x, y + 0.012, z + 0.03], satinTrimMaterial);
        addBox(`runtime_gallery_drawer_top_read_line_${index}`, [w * 0.88, 0.01, 0.02], [x, y + h * 0.48, z + 0.034], new THREE.MeshBasicMaterial({
          color: "#8c806d",
          transparent: true,
          opacity: 0.12,
          depthWrite: false,
          toneMapped: false,
        }));
      });

      addBox("runtime_gallery_right_raised_case", [1.08, 0.72, 0.5], [2.88, 0.46, 1.06], darkWoodMaterial);
      addBox("runtime_gallery_right_black_speaker_panel", [0.72, 0.34, 0.05], [3.16, 0.32, 1.34], softClothMaterial);
      addBox("runtime_gallery_right_lower_case", [0.76, 0.46, 0.42], [3.62, 0.32, 1.12], shadowWoodMaterial);
      addBox("runtime_gallery_right_case_satin_lip", [1.22, 0.035, 0.045], [2.94, 0.84, 1.32], satinTrimMaterial);
      addBox("runtime_gallery_right_case_vertical_edge", [0.028, 0.62, 0.032], [2.42, 0.46, 1.34], new THREE.MeshBasicMaterial({
        color: "#807564",
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
        toneMapped: false,
      }));
      addBox("runtime_gallery_floor_dark_reflection", [7.3, 0.012, 0.62], [0.18, 0.035, 1.16], new THREE.MeshBasicMaterial({
        color: "#08070a",
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
        toneMapped: false,
      }));

      scene.add(group);
      return group;
    };

    const skyToneTexture = createCanvasTexture((context, w, h) => {
      const depth = context.createLinearGradient(0, 0, w, h);
      depth.addColorStop(0, "rgba(6, 9, 29, 0.72)");
      depth.addColorStop(0.36, "rgba(20, 17, 58, 0.58)");
      depth.addColorStop(0.68, "rgba(34, 19, 49, 0.5)");
      depth.addColorStop(1, "rgba(7, 8, 15, 0.76)");
      context.fillStyle = depth;
      context.fillRect(0, 0, w, h);
      const horizon = context.createRadialGradient(w * 0.16, h * 0.74, 0, w * 0.16, h * 0.74, w * 0.62);
      horizon.addColorStop(0, "rgba(136, 74, 116, 0.26)");
      horizon.addColorStop(0.44, "rgba(45, 28, 70, 0.16)");
      horizon.addColorStop(1, "rgba(0, 0, 0, 0)");
      context.fillStyle = horizon;
      context.fillRect(0, 0, w, h);
      const vignette = context.createRadialGradient(w * 0.56, h * 0.46, w * 0.08, w * 0.56, h * 0.46, w * 0.72);
      vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
      vignette.addColorStop(0.52, "rgba(0, 0, 0, 0.1)");
      vignette.addColorStop(1, "rgba(0, 0, 0, 0.5)");
      context.fillStyle = vignette;
      context.fillRect(0, 0, w, h);
    });
    const skyMaterial = new THREE.MeshBasicMaterial({ map: skyTexture, transparent: true, opacity: 0.96 });
    const skyArtPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.18, 3.48),
      skyMaterial,
    );
    skyArtPlane.name = "runtime_sunset_sky_art_plane";
    skyArtPlane.position.set(-2.62, 1.56, -1.28);
    skyArtPlane.renderOrder = -10;
    scene.add(skyArtPlane);
    animated.skyPlane = skyArtPlane;
    const skyTonePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.18, 3.48),
      new THREE.MeshBasicMaterial({
        map: skyToneTexture,
        transparent: true,
        opacity: 0.44,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    skyTonePlane.name = "runtime_deep_purple_sky_tone";
    skyTonePlane.position.set(-2.62, 1.56, -1.26);
    skyTonePlane.renderOrder = -9;
    scene.add(skyTonePlane);
    const galleryBackdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(9.6, 4.5),
      new THREE.MeshStandardMaterial({
        map: wallTexture,
        color: "#4c2947",
        roughness: 0.96,
        metalness: 0,
      }),
    );
    galleryBackdrop.name = "runtime_gallery_backdrop";
    galleryBackdrop.position.set(0, 1.72, -1.52);
    galleryBackdrop.receiveShadow = true;
    galleryBackdrop.renderOrder = -12;
    scene.add(galleryBackdrop);
    renderer.domElement.dataset.windowScale = "full-height-left";
    renderer.domElement.dataset.windowFrameRestored = "true";
    renderer.domElement.dataset.windowRole = "left-architectural-aperture";
    const skyTextureLoader = new THREE.TextureLoader();
    skyTextureLoader.load(
      "/assets/music-sky-pink-twilight-v1.png",
      (texture) => {
        if (disposed) {
          texture.dispose();
          return;
        }
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.wrapS = THREE.ClampToEdgeWrapping;
        texture.wrapT = THREE.ClampToEdgeWrapping;
        texture.repeat.set(1, 0.92);
        texture.offset.set(0, 0.04);
        texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        texture.needsUpdate = true;
        generatedTextures.push(texture);
        skyMaterial.map = texture;
        skyMaterial.needsUpdate = true;
        renderer.domElement.dataset.skyAssetLoaded = "true";
        skyAssetReady = true;
        markReadyIfPossible();
      },
      undefined,
      () => {
        renderer.domElement.dataset.skyAssetLoaded = "fallback";
        skyAssetReady = true;
        markReadyIfPossible();
      },
    );

    const hitMaterial = new THREE.MeshBasicMaterial({
      color: "#ff6da1",
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    const focusRecords = [
      { id: "poster:star-map", type: "poster", pos: [1.16, 1.72, -0.68], size: [0.9, 1.3, 0.16], label: [1.16, 2.46, -0.58], accent: "#b49055", focus: [1.16, 1.82, 2.08], targetNames: ["wall_frame_tall_gold"] },
      { id: "poster:red-flyer", type: "poster", pos: [2.18, 1.82, -0.67], size: [0.86, 1.22, 0.16], label: [2.18, 2.5, -0.57], accent: "#6b4654", focus: [2.18, 1.9, 2.08], targetNames: ["wall_frame_tall_dark"] },
      { id: "poster:black-field", type: "poster", pos: [3.12, 1.0, -0.66], size: [1.08, 0.82, 0.16], label: [3.12, 1.5, -0.56], accent: "#8d7559", focus: [3.12, 1.18, 2.18], targetNames: ["wall_frame_right_wide"] },
      { id: "album:yeezus", type: "album", pos: [-1.52, 0.75, 0.89], size: [0.7, 0.7, 0.2], label: [-1.52, 1.18, 0.98], accent: "#d8d1c7", focus: [-1.52, 0.98, 2.62], targetNames: ["cabinet_frame_left"] },
      { id: "album:die-lit", type: "album", pos: [-0.68, 0.54, 1.16], size: [0.7, 0.7, 0.2], label: [-0.68, 0.97, 1.25], accent: "#9a8a7a", focus: [-0.68, 0.8, 2.78], targetNames: ["cabinet_frame_front"] },
      { id: "album:whole-lotta-red", type: "album", pos: [0.18, 0.74, 1.02], size: [0.7, 0.7, 0.2], label: [0.18, 1.17, 1.11], accent: "#8d5a52", focus: [0.18, 0.96, 2.7], targetNames: ["loose_album_stack"] },
      { id: "album:pink-tape", type: "album", pos: [1.05, 0.52, 1.11], size: [0.7, 0.7, 0.2], label: [1.05, 0.95, 1.2], accent: "#9c708d", focus: [1.05, 0.8, 2.74], targetNames: ["small_round_table_frame"] },
      { id: "album:luv-is-rage-2", type: "album", pos: [1.94, 0.76, 0.9], size: [0.7, 0.7, 0.2], label: [1.94, 1.19, 0.99], accent: "#8d829c", focus: [1.94, 0.98, 2.64], targetNames: ["crate_frame_right"] },
      { id: "album:donda", type: "album", pos: [2.86, 0.58, 1.14], size: [0.7, 0.7, 0.2], label: [2.86, 1.01, 1.23], accent: "#87827c", focus: [2.86, 0.84, 2.82], targetNames: ["record_crate_3_album"] },
      { id: "object:mascot", type: "object", pos: [-2.38, 1.68, 0.5], size: [1.46, 1.82, 0.3], label: [-2.38, 2.66, 0.62], accent: "#d8c18c", focus: [-2.38, 1.76, 3.18], targetNames: ["graduation_inspired_original_mascot"] },
      { id: "object:cabinet", type: "object", pos: [0.62, 0.19, 0.2], size: [0.34, 0.32, 0.42], label: [0.62, 0.54, 0.32], accent: "#8b6e53", focus: [0.62, 0.76, 4.28], targetNames: ["cream_curved_cabinet_body", "cabinet_drawer_", "cabinet_handle_", "cabinet_brass_top_rail"] },
      { id: "object:sky-window", type: "object", pos: [-3.82, 2.72, -0.92], size: [0.42, 0.32, 0.16], label: [-3.82, 2.94, -0.76], accent: "#8f6e95", focus: [-2.42, 1.62, 4.24], targetNames: ["runtime_sunset_sky_art_plane", "gallery_sky_window_frame_right", "gallery_sky_window_frame_top"] },
    ];
    const objectReactionModes = {
      "object:mascot": "floating-mascot",
      "object:cabinet": "cabinet-drawers",
      "object:sky-window": "sky-window",
    };
    const reactionModeFor = (targetId) => {
      if (!targetId) return "";
      if (targetId.startsWith("album:")) return "album-slot";
      if (targetId.startsWith("poster:")) return "poster-frame";
      return objectReactionModes[targetId] || "object-focus";
    };
    const cameraBookmarkFor = (record) => {
      if (!record || record.id === "object:cabinet") return "wide-cabinet";
      if (record.id === "object:mascot") return "mascot-close";
      if (record.id === "object:sky-window") return "sky-cameo";
      if (record.type === "album") return "album-close";
      if (record.type === "poster") return "poster-close";
      return "wide-cabinet";
    };
    const strongInteractionFor = (record) =>
      record && (["object:cabinet", "object:sky-window", "object:mascot"].includes(record.id) || record.type === "album" || record.type === "poster") ? record.id : "";
    const objectMotionModes = {
      "object:mascot": "mascot-flight",
      "object:cabinet": "drawer-pull",
      "object:sky-window": "sky-parallax",
    };
    const objectDetailModes = {
      "object:mascot": "flight-trace-rig",
      "object:cabinet": "drawer-index-rig",
      "object:sky-window": "sky-fragment-rig",
    };
    const objectHoverResponseModes = {
      "object:mascot": "mascot-hover-float",
      "object:cabinet": "cabinet-hover-drawer",
      "object:sky-window": "sky-hover-parallax",
    };
    const objectDeepInspectionModes = {
      "object:mascot": "mascot-close-read",
      "object:cabinet": "cabinet-drawer-close",
      "object:sky-window": "sky-fragment-close",
    };
    const surfaceMotionModeFor = (record) => {
      if (record?.type === "album") return "album-pullout";
      if (record?.type === "poster") return "poster-peel";
      return "";
    };
    const objectMotionModeFor = (record) => objectMotionModes[record?.id] || "";
    const objectDetailModeFor = (record) => objectDetailModes[record?.id] || "";
    const deepInspectionModeFor = (record) => {
      if (record?.type === "album") return "album-sleeve-close";
      if (record?.type === "poster") return "poster-paper-close";
      return objectDeepInspectionModes[record?.id] || "";
    };
    const deepMeasurementModeFor = (record, deepInspectionMode) => {
      if (record?.type === "album") return "sleeve-caliper";
      if (record?.type === "poster") return "paper-pin-caliper";
      const objectMeasurementModes = {
        "mascot-close-read": "flight-arc-caliper",
        "cabinet-drawer-close": "drawer-depth-caliper",
        "sky-fragment-close": "fragment-drift-caliper",
      };
      return objectMeasurementModes[deepInspectionMode] || "";
    };
    const hoverResponseModeFor = (record) => {
      if (record?.type === "album") return "album-hover-lift";
      if (record?.type === "poster") return "poster-hover-peel";
      return objectHoverResponseModes[record?.id] || "";
    };
    const detailMarkerModeFor = (record) => {
      if (record?.type === "album") return "album-material-tag";
      if (record?.type === "poster") return "poster-hanging-pin";
      if (record?.type === "object") return "object-inspection-pin";
      return "";
    };

    const registerHitbox = ({ id, type, pos, size, label }) => {
      const config = focusRecords.find((record) => record.id === id);
      const object = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), hitMaterial.clone());
      object.position.set(pos[0], pos[1], pos[2]);
      object.userData = { targetId: id };
      scene.add(object);
      interactive.push(object);
      const glowMaterial = new THREE.MeshBasicMaterial({
        color: new THREE.Color(config?.accent || "#ff6da1"),
        transparent: true,
        opacity: 0,
        wireframe: true,
        depthWrite: false,
        toneMapped: false,
      });
      const glow = new THREE.Mesh(new THREE.BoxGeometry(size[0] * 1.045, size[1] * 1.045, size[2] * 1.045), glowMaterial);
      glow.name = `${id.replace(":", "_")}_runtime_focus_wire`;
      glow.position.copy(object.position);
      glow.renderOrder = 20;
      scene.add(glow);
      records.set(id, {
        id,
        type,
        object,
        glow,
        accent: config?.accent || "#ff6da1",
        targetNames: config?.targetNames || [],
        targetObjects: [],
        focus: new THREE.Vector3(
          ...(config?.focus || [pos[0] + (type === "poster" ? 0.12 : 0.08), pos[1] + (type === "object" ? 0.18 : 0.08), pos[2] + 2.25]),
        ),
        look: new THREE.Vector3(pos[0], pos[1], pos[2]),
        labelPosition: new THREE.Vector3(label[0], label[1], label[2]),
        baseScale: 1,
        beaconRadius: Math.min(
          Math.max(size[0], size[1]) * (type === "poster" ? 0.56 : type === "object" ? 0.45 : 0.52),
          type === "object" ? 0.48 : 0.82,
        ),
      });
    };
    focusRecords.forEach(registerHitbox);

    const mascotOutlineMaterial = new THREE.MeshBasicMaterial({
      color: 0x130b06,
      side: THREE.BackSide,
      transparent: true,
      opacity: 0.82,
      depthWrite: true,
    });
    const toonGradient = new THREE.DataTexture(new Uint8Array([35, 86, 150, 220]), 4, 1, THREE.RedFormat);
    toonGradient.minFilter = THREE.NearestFilter;
    toonGradient.magFilter = THREE.NearestFilter;
    toonGradient.generateMipmaps = false;
    toonGradient.needsUpdate = true;
    const mascotOutlineNames = [
      "head_big_round",
      "head_lower_shadow",
      "snout_large_oval",
      "snout_lower_puff",
      "ear_outer",
      "jacket_barrel_body",
      "jacket_lower_shadow",
      "sleeve_flying",
      "paw",
      "denim_shorts_round",
      "denim_leg",
      "sneaker_body",
      "sneaker_sole",
      "pose_assist_",
    ];
    const keepMascotStandardMaterial = (name) =>
      name.includes("reference_cutout") ||
      name.includes("necklace") ||
      name.includes("chain") ||
      name.includes("jacket_button");
    const applyMascotToonMaterial = (root) => {
      root.traverse((node) => {
        if (
          !node.isMesh ||
          !node.name.startsWith("graduation_inspired_original_mascot_") ||
          keepMascotStandardMaterial(node.name)
        ) {
          return;
        }
        const sourceMaterial = Array.isArray(node.material) ? node.material[0] : node.material;
        const color = sourceMaterial?.color ? sourceMaterial.color.clone() : new THREE.Color(0xffffff);
        const toonMaterial = new THREE.MeshToonMaterial({
          color,
          gradientMap: toonGradient,
          map: sourceMaterial?.map || null,
          transparent: Boolean(sourceMaterial?.transparent),
          opacity: sourceMaterial?.opacity ?? 1,
          side: sourceMaterial?.side ?? THREE.FrontSide,
        });
        toonMaterial.name = `${sourceMaterial?.name || node.name}_runtime_toon_material`;
        toonMaterial.needsUpdate = true;
        node.material = toonMaterial;
      });
    };
    const addMascotRuntimeOutline = (root) => {
      const outlineTargets = [];
      root.traverse((node) => {
        if (
          node.isMesh &&
          node.name.startsWith("graduation_inspired_original_mascot_") &&
          mascotOutlineNames.some((partName) => node.name.includes(partName))
        ) {
          outlineTargets.push(node);
        }
      });
      outlineTargets.forEach((source) => {
        if (!source.parent) return;
        const outline = new THREE.Mesh(source.geometry, mascotOutlineMaterial);
        outline.name = `${source.name}_runtime_toon_outline`;
        outline.position.copy(source.position);
        outline.quaternion.copy(source.quaternion);
        outline.scale.copy(source.scale).multiplyScalar(source.name.includes("head_big_round") ? 1.032 : 1.045);
        outline.castShadow = false;
        outline.receiveShadow = false;
        outline.renderOrder = -1;
        source.parent.add(outline);
      });
    };
    const rememberTransform = (object) => {
      if (!object || object.userData.runtimeBase) return;
      object.userData.runtimeBase = {
        position: object.position.clone(),
        rotation: object.rotation.clone(),
        scale: object.scale.clone(),
      };
    };
    const collectAssetObjects = (root, predicate) => {
      const matches = [];
      root.traverse((node) => {
        if (predicate(node)) {
          rememberTransform(node);
          matches.push(node);
        }
      });
      return matches;
    };
    const collectNamedTargets = (root, names) => {
      const seen = new Set();
      const matches = [];
      names.forEach((name) => {
        const exact = root.getObjectByName(name);
        if (exact && !seen.has(exact.uuid)) {
          rememberTransform(exact);
          seen.add(exact.uuid);
          matches.push(exact);
          return;
        }
        root.traverse((node) => {
          if (!node.name.startsWith(name) || seen.has(node.uuid)) return;
          rememberTransform(node);
          seen.add(node.uuid);
          matches.push(node);
        });
      });
      return matches;
    };
    const materialBaseFor = (material) => {
      if (!material.userData.runtimeResponseBase) {
        material.userData.runtimeResponseBase = {
          color: material.color?.clone(),
          emissive: material.emissive?.clone(),
          emissiveIntensity: material.emissiveIntensity ?? 0,
          opacity: material.opacity ?? 1,
          roughness: material.roughness,
          metalness: material.metalness,
        };
      }
      return material.userData.runtimeResponseBase;
    };
    const cloneInteractiveMaterials = (object) => {
      object.traverse((node) => {
        if (!node.isMesh || !node.material || node.userData.runtimeInteractiveMaterialCloned) return;
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        const clones = materials.map((material) => {
          const clone = material.clone();
          clone.name = `${material.name || node.name}_runtime_interactive`;
          materialBaseFor(clone);
          return clone;
        });
        node.material = Array.isArray(node.material) ? clones : clones[0];
        node.userData.runtimeInteractiveMaterialCloned = true;
      });
    };
    const applyMaterialResponse = (object, record, isActive, isHover, time, pulse = 0) => {
      const accent = new THREE.Color(record.accent);
      const strength = isActive ? 1 : isHover ? 0.42 : 0;
      const inspectionStrength = Math.min(1.35, strength + pulse * 0.35);
      object.traverse((node) => {
        if (!node.isMesh || !node.material) return;
        const isSlotArt = node.name.includes("_slot_art");
        const isGlassDetail = node.name.includes("_glass_") || node.name.includes("_glass") || String(node.material.name || "").includes("glass");
        const isPinOrMetalDetail = node.name.includes("_pin_") || node.name.includes("_inner_lip") || node.name.includes("_brass_label");
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        materials.forEach((material) => {
          const base = materialBaseFor(material);
          if (!isSlotArt && material.emissive && base.emissive) {
            const targetEmissive = base.emissive.clone().lerp(accent, inspectionStrength * (isGlassDetail ? 0.36 : isPinOrMetalDetail ? 0.24 : 0.16));
            material.emissive.lerp(targetEmissive, 0.12);
            const shimmer = isActive ? Math.sin(time * 1.5) * 0.018 : 0;
            const targetIntensity = base.emissiveIntensity + inspectionStrength * (isGlassDetail ? 0.38 : isPinOrMetalDetail ? 0.22 : 0.1) + shimmer + pulse * 0.055;
            material.emissiveIntensity += (targetIntensity - material.emissiveIntensity) * 0.12;
          }
          if (!isSlotArt && material.color && base.color && isPinOrMetalDetail) {
            const targetColor = base.color.clone().lerp(accent, inspectionStrength * 0.08);
            material.color.lerp(targetColor, 0.08);
          }
          if (isGlassDetail && material.transparent && base.opacity !== undefined) {
            const targetOpacity = Math.min(0.68, base.opacity + inspectionStrength * 0.24);
            material.opacity += (targetOpacity - material.opacity) * 0.14;
          } else if (material.transparent && base.opacity !== undefined) {
            material.opacity += (base.opacity - material.opacity) * 0.1;
          }
          if (!isSlotArt && material.roughness !== undefined && base.roughness !== undefined) {
            const targetRoughness = Math.max(0.08, base.roughness - inspectionStrength * (isGlassDetail ? 0.04 : 0.025));
            material.roughness += (targetRoughness - material.roughness) * 0.1;
          }
        });
      });
    };
    const resolveSlotImageUrl = (manifest, image) => {
      if (!image || typeof image !== "string") return null;
      if (/^(https?:)?\/\//.test(image) || image.startsWith("/") || image.startsWith("data:") || image.startsWith("blob:")) return image;
      const basePath = typeof manifest?.basePath === "string" && manifest.basePath ? manifest.basePath : "/assets/music-slots/";
      return `${basePath.replace(/\/?$/, "/")}${image.replace(/^\//, "")}`;
    };
    const updateSlotArtDataset = () => {
      renderer.domElement.dataset.slotArtLoaded = String(slotArtReports.length);
      renderer.domElement.dataset.slotArtTargets = slotArtReports.flatMap((report) => report.targetNames).join(",");
      renderer.domElement.dataset.slotArtFit = JSON.stringify(slotArtReports);
    };
    const fitSlotTexture = (texture, slot) => {
      const displayAspect = Number(slot?.displayAspect);
      const imageWidth = texture.image?.width || 0;
      const imageHeight = texture.image?.height || 0;
      const imageAspect = imageWidth > 0 && imageHeight > 0 ? imageWidth / imageHeight : Number(slot?.sourceAspect);
      if (!Number.isFinite(displayAspect) || displayAspect <= 0 || !Number.isFinite(imageAspect) || imageAspect <= 0) return null;
      texture.wrapS = THREE.ClampToEdgeWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      texture.repeat.set(1, 1);
      texture.offset.set(0, 0);
      let cropAxis = "none";
      if (imageAspect > displayAspect) {
        const repeatX = displayAspect / imageAspect;
        texture.repeat.x = repeatX;
        texture.offset.x = (1 - repeatX) * 0.5;
        cropAxis = "x";
      } else {
        const repeatY = imageAspect / displayAspect;
        texture.repeat.y = repeatY;
        texture.offset.y = (1 - repeatY) * 0.5;
        cropAxis = imageAspect < displayAspect ? "y" : "none";
      }
      return {
        displayAspect: Number(displayAspect.toFixed(4)),
        imageAspect: Number(imageAspect.toFixed(4)),
        cropAxis,
        repeatX: Number(texture.repeat.x.toFixed(4)),
        repeatY: Number(texture.repeat.y.toFixed(4)),
        offsetX: Number(texture.offset.x.toFixed(4)),
        offsetY: Number(texture.offset.y.toFixed(4)),
      };
    };
    const archivePlaceholderThemes = {
      "album-slot-01": {
        label: "",
        tier: "hero",
        motif: "none",
        weight: 0.24,
        base: ["#eee7dc", "#d8cdbd", "#b8a997"],
        accent: "#8f7456",
      },
      "album-slot-02": {
        label: "",
        tier: "secondary",
        motif: "none",
        weight: 0.2,
        base: ["#e5ded4", "#cfc4b7", "#a99c8e"],
        accent: "#75695b",
      },
      "album-slot-03": {
        label: "",
        tier: "secondary",
        motif: "none",
        weight: 0.22,
        base: ["#ede3d6", "#d4c6b4", "#ad9d88"],
        accent: "#8d6e55",
      },
      "album-slot-04": {
        label: "",
        tier: "secondary",
        motif: "none",
        weight: 0.2,
        base: ["#e9e1d7", "#d0c3b6", "#aa9a8c"],
        accent: "#806b65",
      },
      "album-slot-05": {
        label: "",
        tier: "secondary",
        motif: "none",
        weight: 0.22,
        base: ["#e4ddd4", "#c9bfb4", "#a3988e"],
        accent: "#756e68",
      },
      "album-slot-06": {
        label: "",
        tier: "secondary",
        motif: "none",
        weight: 0.18,
        base: ["#ded7cf", "#c5bbb1", "#9d9289"],
        accent: "#6e655e",
      },
      "poster-slot-01": {
        label: "",
        tier: "hero",
        motif: "none",
        weight: 0.22,
        base: ["#f0e8dc", "#d9ccba", "#b5a48f"],
        accent: "#9a7748",
      },
      "poster-slot-02": {
        label: "",
        tier: "hero",
        motif: "none",
        weight: 0.2,
        base: ["#e8e0d6", "#cfc2b5", "#aa9b8f"],
        accent: "#716156",
      },
      "poster-slot-03": {
        label: "",
        tier: "hero",
        motif: "none",
        weight: 0.2,
        base: ["#ece4da", "#d2c5b7", "#aa9a8b"],
        accent: "#7d6a58",
      },
    };
    const placeholderTierWeights = {
      hero: 1,
      secondary: 0.68,
      background: 0.42,
    };
    const placeholderSurfaceConfig = {
      hero: { color: 0xffffff, roughness: 0.84, metalness: 0, emissive: 0x100b08, emissiveIntensity: 0.012 },
      secondary: { color: 0xf6f0e8, roughness: 0.88, metalness: 0, emissive: 0x080605, emissiveIntensity: 0.008 },
      background: { color: 0xe8e1d8, roughness: 0.92, metalness: 0, emissive: 0x000000, emissiveIntensity: 0 },
    };
    const placeholderWeightFor = (theme) => theme.weight ?? placeholderTierWeights[theme.tier || "secondary"] ?? 0.68;
    const drawPlaceholderText = () => {};
    const createArchivePlaceholderTexture = (slotId) => {
      const theme = archivePlaceholderThemes[slotId] || archivePlaceholderThemes["album-slot-06"];
      const weight = placeholderWeightFor(theme);
      const isAlbumSlot = slotId.startsWith("album-slot");
      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = 1024;
      const context = canvas.getContext("2d");
      const background = context.createLinearGradient(0, 0, 1024, 1024);
      background.addColorStop(0, theme.base[0]);
      background.addColorStop(0.52, theme.base[1]);
      background.addColorStop(1, theme.base[2]);
      context.fillStyle = background;
      context.fillRect(0, 0, 1024, 1024);
      const paperLift = context.createRadialGradient(340, 260, 0, 340, 260, 860);
      paperLift.addColorStop(0, `rgba(255,248,235,${0.24 * weight})`);
      paperLift.addColorStop(0.62, `rgba(255,248,235,${0.05 * weight})`);
      paperLift.addColorStop(1, `rgba(70,48,34,${0.08 * weight})`);
      context.fillStyle = paperLift;
      context.fillRect(0, 0, 1024, 1024);
      context.strokeStyle = `rgba(255,250,240,${(isAlbumSlot ? 0.055 : 0.07) * weight})`;
      context.lineWidth = 1;
      for (let i = 0; i < 72; i += 1) {
        const y = 18 + ((i * 67) % 988);
        const x = 12 + ((i * 109) % 260);
        context.beginPath();
        context.moveTo(x, y);
        context.bezierCurveTo(280, y + Math.sin(i) * 2, 760, y + Math.cos(i * 0.7) * 2, 1012 - x * 0.18, y + Math.sin(i * 0.4));
        context.stroke();
      }
      context.strokeStyle = `rgba(82,61,46,${0.07 * weight})`;
      context.strokeRect(28, 28, 968, 968);
      if (theme.motif === "metal") {
        for (let i = 0; i < 52; i += 1) {
          const y = 70 + i * 16;
          context.strokeStyle = `rgba(255,255,255,${(i % 3 === 0 ? 0.18 : 0.07) * weight})`;
          context.lineWidth = i % 3 === 0 ? 2 : 1;
          context.beginPath();
          context.moveTo(54, y + Math.sin(i) * 8);
          context.lineTo(970, y + Math.cos(i * 0.7) * 10);
          context.stroke();
        }
        context.fillStyle = `rgba(246,238,220,${0.74 * weight})`;
        context.beginPath();
        context.moveTo(640, 120);
        context.lineTo(778, 126);
        context.lineTo(396, 884);
        context.lineTo(264, 870);
        context.closePath();
        context.fill();
      }
      if (theme.motif === "contact") {
        context.fillStyle = "rgba(0,0,0,0.82)";
        for (let row = 0; row < 4; row += 1) {
          for (let col = 0; col < 4; col += 1) {
            const x = 92 + col * 218;
            const y = 96 + row * 178;
            context.globalAlpha = (0.32 + ((row + col) % 2) * 0.12) * weight;
            context.fillRect(x, y, 146, 112);
            context.globalAlpha = 0.22 * weight;
            context.fillStyle = "#ffffff";
            context.fillRect(x + 14, y + 18, 112, 18);
            context.fillStyle = "rgba(0,0,0,0.82)";
          }
        }
        context.globalAlpha = 1;
      }
      if (theme.motif === "red") {
        context.fillStyle = `rgba(255,220,190,${0.13 * weight})`;
        for (let i = 0; i < 34; i += 1) {
          context.save();
          context.translate(90 + ((i * 79) % 840), 70 + ((i * 137) % 820));
          context.rotate((i % 7) * 0.13);
          context.fillRect(-42, -8, 150, 18);
          context.restore();
        }
        context.strokeStyle = `rgba(30,0,0,${0.42 * weight})`;
        context.lineWidth = 9;
        for (let i = 0; i < 10; i += 1) {
          context.beginPath();
          context.moveTo(0, 120 + i * 94);
          context.lineTo(1024, 92 + i * 95 + Math.sin(i) * 38);
          context.stroke();
        }
      }
      if (theme.motif === "tape") {
        for (let i = 0; i < 18; i += 1) {
          context.save();
          context.translate(90 + ((i * 109) % 830), 118 + ((i * 71) % 760));
          context.rotate(-0.55 + (i % 7) * 0.18);
          context.fillStyle = i % 3 === 0 ? `rgba(255,245,255,${0.4 * weight})` : `rgba(255,120,210,${0.5 * weight})`;
          context.fillRect(-64, -14, 190, 28);
          context.restore();
        }
        context.fillStyle = `rgba(255,255,255,${0.46 * weight})`;
        for (let i = 0; i < 26; i += 1) {
          const x = 70 + ((i * 97) % 880);
          const y = 66 + ((i * 131) % 860);
          context.beginPath();
          context.moveTo(x, y - 12);
          context.lineTo(x + 7, y - 2);
          context.lineTo(x + 19, y);
          context.lineTo(x + 8, y + 7);
          context.lineTo(x + 4, y + 20);
          context.lineTo(x - 3, y + 8);
          context.lineTo(x - 16, y + 6);
          context.lineTo(x - 5, y - 2);
          context.closePath();
          context.fill();
        }
      }
      if (theme.motif === "heart") {
        context.strokeStyle = `rgba(255,255,255,${0.28 * weight})`;
        context.lineWidth = 4;
        context.beginPath();
        context.moveTo(206, 480);
        for (let i = 0; i <= 96; i += 1) {
          const t = i / 96;
          const x = 206 + t * 612;
          const y = 506 + Math.sin(t * Math.PI * 2.4) * 42 + Math.sin(t * Math.PI * 12) * 10;
          context.lineTo(x, y);
        }
        context.stroke();
        context.save();
        context.translate(512, 408);
        context.rotate(-0.16);
        context.strokeStyle = `rgba(255,230,251,${0.42 * weight})`;
        context.lineWidth = 10;
        context.beginPath();
        context.moveTo(0, 110);
        context.bezierCurveTo(-170, 0, -104, -140, 0, -54);
        context.bezierCurveTo(104, -140, 170, 0, 0, 110);
        context.stroke();
        context.restore();
      }
      if (theme.motif === "black") {
        const emboss = context.createRadialGradient(512, 500, 40, 512, 500, 520);
        emboss.addColorStop(0, `rgba(255,255,255,${0.055 * weight})`);
        emboss.addColorStop(0.38, `rgba(255,255,255,${0.015 * weight})`);
        emboss.addColorStop(1, "rgba(0,0,0,0)");
        context.fillStyle = emboss;
        context.fillRect(0, 0, 1024, 1024);
        context.strokeStyle = `rgba(255,255,255,${0.035 * weight})`;
        context.lineWidth = 1;
        for (let i = 0; i < 18; i += 1) {
          context.strokeRect(106 + i * 8, 106 + i * 8, 812 - i * 16, 812 - i * 16);
        }
      }
      drawPlaceholderText(context, theme, slotId, weight);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.flipY = false;
      texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      texture.needsUpdate = true;
      slotTextures.push(texture);
      return texture;
    };
    const applyArchivePlaceholders = (root) => {
      let applied = 0;
      Object.entries(musicSlotSurfaces).forEach(([slotId, surfaceNames]) => {
        if (!slotId.startsWith("album-slot") && !slotId.startsWith("poster-slot")) return;
        const targets = collectNamedTargets(root, surfaceNames).filter((object) => object.isMesh);
        if (!targets.length) return;
        const theme = archivePlaceholderThemes[slotId] || archivePlaceholderThemes["album-slot-06"];
        const surfaceConfig = placeholderSurfaceConfig[theme.tier || "secondary"] || placeholderSurfaceConfig.secondary;
        const texture = createArchivePlaceholderTexture(slotId);
        targets.forEach((target) => {
          const sourceMaterial = Array.isArray(target.material) ? target.material[0] : target.material;
          target.material = new THREE.MeshStandardMaterial({
            map: texture,
            color: surfaceConfig.color,
            emissive: surfaceConfig.emissive,
            emissiveIntensity: surfaceConfig.emissiveIntensity,
            roughness: Math.max(surfaceConfig.roughness, sourceMaterial?.roughness ?? surfaceConfig.roughness),
            metalness: surfaceConfig.metalness,
            side: THREE.DoubleSide,
          });
          target.material.name = `${slotId}_runtime_placeholder_material`;
          target.material.needsUpdate = true;
        });
        applied += 1;
      });
      renderer.domElement.dataset.placeholderArtLoaded = String(applied);
    };
    const slotManifestPromise = fetch("/assets/music-slots/manifest.json", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null);
    const applySlotManifest = (root, manifest) => {
      const slots = manifest?.slots || {};
      const textureLoader = new THREE.TextureLoader();
      Object.entries(musicSlotSurfaces).forEach(([slotId, surfaceNames]) => {
        const slot = slots[slotId];
        const imageUrl = resolveSlotImageUrl(manifest, slot?.image);
        if (!imageUrl) return;
        const targets = collectNamedTargets(root, surfaceNames).filter((object) => object.isMesh);
        if (!targets.length) return;
        textureLoader.load(
          imageUrl,
          (texture) => {
            if (disposed) {
              texture.dispose();
              return;
            }
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.flipY = false;
            texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
            const fitReport = fitSlotTexture(texture, slot);
            texture.needsUpdate = true;
            slotTextures.push(texture);
            targets.forEach((target) => {
              const sourceMaterial = Array.isArray(target.material) ? target.material[0] : target.material;
              target.material = new THREE.MeshStandardMaterial({
                map: texture,
                color: 0xffffff,
                roughness: sourceMaterial?.roughness ?? 0.72,
                metalness: sourceMaterial?.metalness ?? 0,
                side: THREE.DoubleSide,
              });
              target.material.name = `${slotId}_runtime_art_material`;
              target.material.needsUpdate = true;
            });
            slotArtReports.push({
              slotId,
              label: slot?.label || slotId,
              targetCount: targets.length,
              targetNames: targets.map((target) => target.name),
              ...(fitReport || {}),
            });
            updateSlotArtDataset();
          },
          undefined,
          () => {},
        );
      });
    };
    const originalSlotSurfaceNames = Object.values(musicSlotSurfaces).flat();
    const originalArchiveDisplayNames = [
      "cabinet_frame_left",
      "cabinet_frame_front",
      "loose_album_stack",
      "small_round_table_frame",
      "crate_frame_right",
      "record_crate_3_album",
      "wall_frame_tall_gold",
      "wall_frame_tall_dark",
      "wall_frame_right_wide",
    ];
    const hideOriginalSlotSurfaces = (root) => {
      root.traverse((node) => {
        if (!node.isMesh || !originalSlotSurfaceNames.some((name) => node.name.startsWith(name))) return;
        node.visible = false;
      });
    };
    const hideOriginalArchiveDisplays = (root) => {
      root.traverse((node) => {
        if (!originalArchiveDisplayNames.some((name) => node.name.startsWith(name))) return;
        node.visible = false;
      });
    };
    const createArchiveFace = ({ slotId, width: faceWidth, height: faceHeight, depth = 0.035, opacity = 1 }) => {
      const theme = archivePlaceholderThemes[slotId] || archivePlaceholderThemes["album-slot-06"];
      const surfaceConfig = placeholderSurfaceConfig[theme.tier || "secondary"] || placeholderSurfaceConfig.secondary;
      const isPosterSlot = slotId.startsWith("poster-slot");
      const group = new THREE.Group();
      const sleeve = new THREE.Mesh(
        new THREE.BoxGeometry(faceWidth, faceHeight, depth),
        new THREE.MeshStandardMaterial({
          map: createArchivePlaceholderTexture(slotId),
          color: surfaceConfig.color,
          emissive: surfaceConfig.emissive,
          emissiveIntensity: surfaceConfig.emissiveIntensity,
          roughness: Math.max(0.88, surfaceConfig.roughness),
          metalness: surfaceConfig.metalness,
          transparent: opacity < 1,
          opacity,
        }),
      );
      sleeve.castShadow = true;
      sleeve.receiveShadow = true;
      const paperShadow = isPosterSlot
        ? new THREE.Mesh(
            new THREE.PlaneGeometry(faceWidth + 0.085, faceHeight + 0.075),
            new THREE.MeshBasicMaterial({
              color: "#080609",
              transparent: true,
              opacity: opacity * 0.34,
              depthWrite: false,
              toneMapped: false,
            }),
          )
        : null;
      if (paperShadow) {
        paperShadow.name = `${slotId}_runtime_archive_paper_shadow`;
        paperShadow.position.set(0.018, -0.016, -depth * 1.64);
      }
      const edge = new THREE.Mesh(
        new THREE.BoxGeometry(faceWidth + (isPosterSlot ? 0.055 : 0.035), faceHeight + (isPosterSlot ? 0.05 : 0.035), depth * (isPosterSlot ? 0.72 : 0.42)),
        new THREE.MeshStandardMaterial({
          color: isPosterSlot ? "#171214" : theme.tier === "hero" ? "#211b17" : theme.tier === "secondary" ? "#171313" : "#0e0d0d",
          roughness: isPosterSlot ? 0.98 : 0.92,
          metalness: isPosterSlot ? 0 : 0.04,
          transparent: opacity < 1,
          opacity: isPosterSlot ? Math.min(0.58, opacity * 0.92) : Math.min(0.82, opacity),
        }),
      );
      edge.position.z = -depth * (isPosterSlot ? 1.02 : 0.74);
      edge.castShadow = true;
      edge.receiveShadow = true;
      if (paperShadow) group.add(paperShadow);
      group.add(edge, sleeve);
      return group;
    };
    const createRuntimeArchiveDisplays = () => {
      const displayGroup = new THREE.Group();
      displayGroup.name = "runtime_sky_archive_front_layout";
      const albumLayouts = {
        "album:yeezus": { slotId: "album-slot-01", position: [-2.12, 0.72, 1.36], rotation: [0, 0.06, -0.028], size: 0.4 },
        "album:whole-lotta-red": { slotId: "album-slot-03", position: [-1.24, 0.58, 1.45], rotation: [0, -0.032, 0.012], size: 0.36 },
        "album:donda": { slotId: "album-slot-06", position: [-0.28, 0.54, 1.48], rotation: [0, 0.018, -0.006], size: 0.34 },
        "album:pink-tape": { slotId: "album-slot-04", position: [0.58, 0.62, 1.4], rotation: [0, -0.05, 0.022], size: 0.32 },
        "album:luv-is-rage-2": { slotId: "album-slot-05", position: [1.42, 0.76, 1.34], rotation: [0, 0.08, -0.034], size: 0.42 },
        "album:die-lit": { slotId: "album-slot-02", position: [2.22, 0.66, 1.42], rotation: [0, -0.06, 0.02], size: 0.34 },
      };
      musicAlbums.forEach((album) => {
        const targetId = `album:${album.id}`;
        const layout = albumLayouts[targetId];
        if (!layout) return;
        const object = createArchiveFace({ slotId: layout.slotId, width: layout.size, height: layout.size, depth: 0.038 });
        object.name = `${targetId.replace(":", "_")}_runtime_blank_sleeve`;
        object.position.set(...layout.position);
        object.rotation.set(...layout.rotation);
        rememberTransform(object);
        displayGroup.add(object);
        const record = records.get(targetId);
        if (record) {
          record.targetObjects = [object];
          record.look.set(...layout.position);
          record.labelPosition.set(layout.position[0], layout.position[1] + layout.size * 0.68, layout.position[2] + 0.08);
          record.focus.set(layout.position[0], layout.position[1] + 0.24, layout.position[2] + 1.08);
        }
      });
      const posterLayouts = {
        "poster:star-map": { slotId: "poster-slot-01", position: [-1.08, 1.2, -0.4], rotation: [0, 0.015, -0.01], width: 0.56, height: 0.54, opacity: 0.4 },
        "poster:black-field": { slotId: "poster-slot-03", position: [0, 1.14, -0.4], rotation: [0, 0, 0.006], width: 0.48, height: 0.54, opacity: 0.34 },
        "poster:red-flyer": { slotId: "poster-slot-02", position: [1.02, 1.18, -0.4], rotation: [0, -0.015, 0.01], width: 0.56, height: 0.48, opacity: 0.38 },
      };
      musicPosters.forEach((poster) => {
        const targetId = `poster:${poster.id}`;
        const layout = posterLayouts[targetId];
        if (!layout) return;
        const object = createArchiveFace({
          slotId: layout.slotId,
          width: layout.width,
          height: layout.height,
          depth: 0.024,
          opacity: layout.opacity,
        });
        object.name = `${targetId.replace(":", "_")}_runtime_rear_archive_poster`;
        object.position.set(...layout.position);
        object.rotation.set(...layout.rotation);
        rememberTransform(object);
        displayGroup.add(object);
        const record = records.get(targetId);
        if (record) {
          record.targetObjects = [object];
          record.look.set(...layout.position);
          record.labelPosition.set(layout.position[0], layout.position[1] + layout.height * 0.58, layout.position[2] + 0.08);
          record.focus.set(layout.position[0], layout.position[1] + 0.18, layout.position[2] + 1.72);
        }
      });
      scene.add(displayGroup);
      return displayGroup;
    };
	    const blendObjectTransform = (object, { position, rotation, scale }, ease = 0.12) => {
	      if (!object?.userData.runtimeBase) return;
	      const base = object.userData.runtimeBase;
      const targetPosition = position ? base.position.clone().add(position) : base.position;
      const targetScale = scale ? base.scale.clone().multiply(scale) : base.scale;
      object.position.lerp(targetPosition, ease);
      object.scale.lerp(targetScale, ease);
      if (rotation) {
        object.rotation.x += (base.rotation.x + rotation.x - object.rotation.x) * ease;
        object.rotation.y += (base.rotation.y + rotation.y - object.rotation.y) * ease;
        object.rotation.z += (base.rotation.z + rotation.z - object.rotation.z) * ease;
      } else {
        object.rotation.x += (base.rotation.x - object.rotation.x) * ease;
        object.rotation.y += (base.rotation.y - object.rotation.y) * ease;
        object.rotation.z += (base.rotation.z - object.rotation.z) * ease;
	      }
	    };

    const galleryTrimColor = new THREE.Color("#a8783f");
    const metalTrimPattern = /(brass|gold|pin|handle|inlay|standoff|rail|clip|corner|hanger|rod|trim|profile)/i;
    const galleryCaseworkColor = new THREE.Color("#65412a");
    const galleryCaseworkPattern = /(cabinet|crate|drawer|case|table|shelf|plinth|body|album_stack|record_crate|walnut|wood)/i;
    const tuneGalleryMaterial = (node) => {
      if (!node.material || node.name.includes("_slot_art")) return;
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      materials.forEach((material) => {
        if (!material) return;
        const materialName = String(material.name || "");
        const protectedSurface = /(paper|linen|gesso|mount|glass|label|thread|plaster|sky|mascot|cutout)/i.test(`${node.name} ${materialName}`);
        const isMetalTrim = !protectedSurface && metalTrimPattern.test(`${node.name} ${materialName}`);
        const isCasework = !protectedSurface && !isMetalTrim && galleryCaseworkPattern.test(`${node.name} ${materialName}`);
        if (isMetalTrim && material.color) {
          material.color.lerp(galleryTrimColor, 0.28);
        }
        if (isCasework && !isMetalTrim && material.color) {
          material.color.lerp(galleryCaseworkColor, 0.24);
        }
        if (isCasework && !isMetalTrim && material.roughness !== undefined) {
          material.roughness = Math.min(0.78, Math.max(material.roughness ?? 0.58, 0.48));
        }
        if (isCasework && !isMetalTrim && material.metalness !== undefined) {
          material.metalness = Math.min(material.metalness ?? 0, 0.035);
        }
        if (isCasework && !isMetalTrim && material.envMapIntensity !== undefined) {
          material.envMapIntensity = Math.max(material.envMapIntensity ?? 1, 0.72);
        }
        if (isMetalTrim && material.roughness !== undefined) {
          material.roughness = Math.min(0.5, Math.max(material.roughness ?? 0.34, 0.26));
        }
        if (isMetalTrim && material.metalness !== undefined) {
          material.metalness = Math.min(Math.max(material.metalness ?? 0.68, 0.58), 0.84);
        }
        if (isMetalTrim && material.emissiveIntensity !== undefined) {
          material.emissiveIntensity *= 0.22;
        }
        if (isMetalTrim && material.envMapIntensity !== undefined) {
          material.envMapIntensity = Math.max(material.envMapIntensity ?? 1, 0.86);
        }
      });
    };

	    const loader = new GLTFLoader();
    loader.load(
      "/assets/music-sky-cabinet-v1.glb?rev=gallery-material-pass8",
      (gltf) => {
        assetRoot = gltf.scene;
        assetRoot.name = "music_sky_cabinet_asset";
        assetRoot.position.set(0, -0.32, 0.02);
        assetRoot.traverse((node) => {
          if (node.isMesh) {
            node.castShadow = true;
            node.receiveShadow = true;
            if (
              node.name.startsWith("room_") ||
              node.name.startsWith("gallery_sky_window_frame_") ||
              node.name.startsWith("gallery_wall_picture_rail") ||
              node.name.startsWith("thin_gallery_rail") ||
              node.name.startsWith("gallery_rail_")
            ) {
              node.castShadow = false;
            }
            if (
              node.name === "room_left_sky_panel_deep" ||
              node.name === "room_left_sky_panel_pink" ||
              node.name === "room_left_sky_panel_gold" ||
              node.name.startsWith("sky_cloud_cluster_")
            ) {
              node.visible = false;
            }
            if (node.name === "room_right_purple_plaster_wall") {
              node.material = new THREE.MeshStandardMaterial({ map: wallTexture, color: "#8d5180", roughness: 0.91, metalness: 0 });
            }
            if (node.name === "room_floor") {
              node.material = new THREE.MeshStandardMaterial({ map: woodTexture, color: "#5b3827", roughness: 0.72, metalness: 0.01 });
            }
            if (node.name === "room_ceiling_plane") {
              node.visible = false;
            }
            if (node.name.includes("reference_cutout")) {
              const sourceMaterial = Array.isArray(node.material) ? node.material[0] : node.material;
              const sourceMap = sourceMaterial?.map || null;
              if (sourceMap) {
                sourceMap.colorSpace = THREE.SRGBColorSpace;
                sourceMap.needsUpdate = true;
              }
              node.material = new THREE.MeshBasicMaterial({
                map: sourceMap,
                color: node.name.includes("reference_cutout_shadow") ? 0x130906 : 0xffffff,
                transparent: true,
                opacity: node.name.includes("reference_cutout_shadow") ? 0.24 : 1,
                side: THREE.DoubleSide,
                depthWrite: false,
                toneMapped: false,
              });
              node.castShadow = false;
              node.receiveShadow = false;
              node.renderOrder = node.name.includes("reference_cutout_shadow") ? 8 : 9;
            }
            if (node.material) {
              tuneGalleryMaterial(node);
              const materials = Array.isArray(node.material) ? node.material : [node.material];
              materials.forEach((material) => {
                material.needsUpdate = true;
              });
            }
          }
        });
        applyMascotToonMaterial(assetRoot);
        addMascotRuntimeOutline(assetRoot);
        animated.mascot = assetRoot.getObjectByName("graduation_inspired_original_mascot");
        if (animated.mascot) {
          animated.mascot.scale.multiplyScalar(1.28);
          animated.mascot.position.set(-2.38, 1.68, 0.5);
          animated.mascot.rotation.z -= 0.075;
          renderer.domElement.dataset.mascotPresence = "featured-cameo";
          renderer.domElement.dataset.mascotAnchor = "left-sky-flight";
        }
        animated.cabinetDrawers = collectAssetObjects(assetRoot, (node) => node.name.startsWith("cabinet_drawer_"));
        animated.cabinetHandles = collectAssetObjects(assetRoot, (node) => node.name.startsWith("cabinet_handle_"));
        animated.skyBits = collectAssetObjects(
          assetRoot,
          (node) => node.name.startsWith("gallery_sky_pin_star_"),
        );
        records.forEach((record) => {
          if (!record.targetNames.length) return;
          record.targetObjects = collectNamedTargets(assetRoot, record.targetNames);
          record.targetObjects.forEach(cloneInteractiveMaterials);
        });
        applyArchivePlaceholders(assetRoot);
        slotManifestPromise.then((manifest) => {
          if (!disposed && assetRoot) applySlotManifest(assetRoot, manifest);
        });
        [
          animated.mascot,
          animated.skyPlane,
          ...animated.skyBits,
        ].forEach(rememberTransform);
        scene.add(assetRoot);
        markReadyIfPossible();
      },
      undefined,
      () => {
        if (!hasCalledReady) {
          hasCalledReady = true;
          renderer.domElement.dataset.entranceReady = "true";
          callbackRef.current.onReady?.();
        }
      },
    );

    const setCameraFocus = (targetId, { fromCanvas = false } = {}) => {
      const record = targetId ? records.get(targetId) : null;
      if (!record) {
        selectedId = null;
        selectedByCanvasId = null;
        selectedAt = 0;
        shotTargetId = "";
        shotBookmark = "wide-cabinet";
        selectionPulse = 0;
        selectionPulseTargetId = null;
        deepInspectId = null;
        deepInspectionPulse = 0;
        deepInspectionPulseTargetId = null;
        callbackRef.current.onDeepInspectTarget?.(null);
        orbit.velocityYaw = 0;
        orbit.velocityPitch = 0;
        orbit.inertiaHold = 0;
        cameraGoal.copy(defaultCamera);
        lookGoal.copy(defaultLook);
        renderer.domElement.dataset.cameraBookmark = "wide-cabinet";
        renderer.domElement.dataset.strongInteractionTarget = "";
        renderer.domElement.dataset.interactionPhase = "idle";
        renderer.domElement.dataset.shotProgress = "0";
        renderer.domElement.dataset.shotTarget = "";
        renderer.domElement.dataset.strongChoreography = "";
        renderer.domElement.dataset.albumPulloutDepth = "0";
        renderer.domElement.dataset.albumInspectionPhase = "idle";
        renderer.domElement.dataset.albumLabelReveal = "0";
        renderer.domElement.dataset.cabinetDrawerDepth = "0";
        renderer.domElement.dataset.skyParallaxDepth = "0";
        renderer.domElement.dataset.closeUpActive = "false";
        return;
      }
      const isNewSelection = selectedId !== targetId;
      selectedId = targetId;
      if (isNewSelection) {
        if (!fromCanvas) {
          selectedByCanvasId = null;
          orbit.distance = 0;
          orbit.yaw *= 0.28;
          orbit.pitch *= 0.28;
        }
        deepInspectId = null;
        deepInspectionPulse = 0;
        deepInspectionPulseTargetId = null;
        callbackRef.current.onDeepInspectTarget?.(null);
      }
      if (isNewSelection && !reducedMotion) {
        selectionPulse = 1;
        selectionPulseTargetId = targetId;
        orbit.yaw *= 0.42;
        orbit.pitch *= 0.42;
        orbit.distance *= 0.58;
        orbit.velocityYaw = 0;
        orbit.velocityPitch = 0;
        orbit.inertiaHold = 0;
      }
      const cameraBookmark = cameraBookmarkFor(record);
      const authoredBookmark = cameraBookmarks[cameraBookmark];
      if (isNewSelection) {
        selectedAt = performance.now() / 1000;
        shotTargetId = targetId;
        shotBookmark = cameraBookmark;
      }
      renderer.domElement.dataset.cameraBookmark = cameraBookmark;
      renderer.domElement.dataset.closeUpActive = ["album-close", "poster-close", "mascot-close"].includes(cameraBookmark) ? "true" : "false";
      renderer.domElement.dataset.strongInteractionTarget = strongInteractionFor(record);
      if ((cameraBookmark === "album-close" && record.type === "album") || (cameraBookmark === "poster-close" && record.type === "poster")) {
        cameraGoal.copy(record.focus);
        lookGoal.copy(record.look);
        return;
      }
      if (authoredBookmark) {
        cameraGoal.copy(authoredBookmark.camera);
        lookGoal.copy(authoredBookmark.look);
        return;
      }
      cameraGoal.copy(record.focus);
      cameraGoal.x += record.type === "poster" ? 0.18 : 0.08;
      cameraGoal.y += record.type === "poster" ? 0.1 : 0.12;
      lookGoal.copy(record.look);
    };
    sceneApiRef.current.focusTarget = (targetId) => setCameraFocus(targetId, { fromCanvas: false });
    const setDeepInspectionFocus = (targetId) => {
      const record = targetId ? records.get(targetId) : null;
      if (!record || selectedId !== targetId) {
        deepInspectId = null;
        deepInspectionPulse = 0;
        deepInspectionPulseTargetId = null;
        callbackRef.current.onDeepInspectTarget?.(null);
        return;
      }
      deepInspectId = targetId;
      deepInspectionPulse = 1;
      deepInspectionPulseTargetId = targetId;
      orbit.distance = clamp(orbit.distance - 0.18, -0.58, 0.72);
      orbit.yaw *= 0.32;
      orbit.pitch *= 0.3;
      orbit.velocityYaw = 0;
      orbit.velocityPitch = 0;
      orbit.inertiaHold = 0;
      callbackRef.current.onDeepInspectTarget?.(targetId);
    };
    sceneApiRef.current.deepInspectTarget = setDeepInspectionFocus;
    const updatePointer = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      if (orbit.dragging) {
        const dx = event.clientX - orbit.lastX;
        const dy = event.clientY - orbit.lastY;
        if (Math.abs(dx) + Math.abs(dy) > 2) orbit.moved = true;
        orbit.yaw = clamp(orbit.yaw - dx * 0.003, -0.38, 0.4);
        orbit.pitch = clamp(orbit.pitch - dy * 0.002, -0.18, 0.22);
        orbit.velocityYaw = reducedMotion ? 0 : -dx * 0.00074;
        orbit.velocityPitch = reducedMotion ? 0 : -dy * 0.00052;
        orbit.inertiaHold = 0;
        orbit.lastX = event.clientX;
        orbit.lastY = event.clientY;
      }
    };

    const handlePointerDown = (event) => {
      orbit.dragging = true;
      orbit.moved = false;
      orbit.velocityYaw = 0;
      orbit.velocityPitch = 0;
      orbit.inertiaHold = 0;
      orbit.lastX = event.clientX;
      orbit.lastY = event.clientY;
      try {
        renderer.domElement.setPointerCapture?.(event.pointerId);
      } catch {
        // Synthetic QA pointer events do not always create a browser pointer-capture slot.
      }
    };

    const handlePointerUp = (event) => {
      orbit.dragging = false;
      orbit.inertiaHold = orbit.moved && !reducedMotion ? 0.42 : 0;
      try {
        renderer.domElement.releasePointerCapture?.(event.pointerId);
      } catch {
        // Ignore release calls for synthetic pointers that were never captured.
      }
    };

    const handleWheel = (event) => {
      event.preventDefault();
      orbit.distance = clamp(orbit.distance + event.deltaY * 0.0012, -0.52, 0.82);
    };

    const clearPointer = () => {
      pointer.set(10, 10);
      orbit.dragging = false;
      orbit.velocityYaw = 0;
      orbit.velocityPitch = 0;
      orbit.inertiaHold = 0;
      hoverId = null;
      renderer.domElement.style.cursor = "";
      renderer.domElement.dataset.hoverTarget = "";
      renderer.domElement.dataset.hoverResponse = "false";
      renderer.domElement.dataset.hoverResponseTarget = "";
      renderer.domElement.dataset.hoverResponseMode = "";
      callbackRef.current.onHoverTarget?.(null);
    };

    const handleClick = () => {
      if (orbit.moved) {
        orbit.moved = false;
        return;
      }
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactive, false);
      const selectedHit = selectedId ? hits.find((entry) => entry.object?.userData?.targetId === selectedId) : null;
      const hit = (selectedHit || hits[0])?.object;
      const targetId = hit?.userData?.targetId;
      if (!targetId) {
        renderer.domElement.dataset.directSelectTarget = "";
        setCameraFocus(null);
        callbackRef.current.onSelectTarget?.(null);
        return;
      }
      const isCanvasRepeatTarget = selectedId === targetId && selectedByCanvasId === targetId;
      renderer.domElement.dataset.directSelectTarget = targetId;
      setCameraFocus(targetId, { fromCanvas: true });
      if (isCanvasRepeatTarget) {
        deepInspectId = deepInspectId === targetId ? null : targetId;
        deepInspectionPulse = deepInspectId ? 1 : 0;
        deepInspectionPulseTargetId = deepInspectId;
        orbit.distance = deepInspectId ? clamp(orbit.distance - 0.18, -0.58, 0.72) : clamp(orbit.distance + 0.08, -0.52, 0.82);
        orbit.yaw *= deepInspectId ? 0.32 : 0.7;
        orbit.pitch *= deepInspectId ? 0.3 : 0.7;
        callbackRef.current.onDeepInspectTarget?.(deepInspectId);
      }
      selectedByCanvasId = targetId;
      callbackRef.current.onSelectTarget?.(targetId);
    };

    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("pointermove", updatePointer);
    renderer.domElement.addEventListener("pointerup", handlePointerUp);
    renderer.domElement.addEventListener("pointercancel", handlePointerUp);
    renderer.domElement.addEventListener("pointerleave", clearPointer);
    renderer.domElement.addEventListener("wheel", handleWheel, { passive: false });
    renderer.domElement.addEventListener("click", handleClick);

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    const render = (now) => {
      const time = now / 1000;
      const delta = lastRenderTime ? Math.min(0.05, Math.max(0, time - lastRenderTime)) : 0.016;
      lastRenderTime = time;
      if (selectionPulse > 0) {
        selectionPulse = Math.max(0, selectionPulse - delta * 1.28);
        if (selectionPulse === 0) selectionPulseTargetId = null;
      }
      if (deepInspectionPulse > 0) {
        deepInspectionPulse = Math.max(0, deepInspectionPulse - delta * 0.92);
        if (deepInspectionPulse === 0) deepInspectionPulseTargetId = null;
      }
      if (!orbit.dragging && !reducedMotion) {
        const velocityMagnitude = Math.abs(orbit.velocityYaw) + Math.abs(orbit.velocityPitch);
        if (velocityMagnitude > 0.00012) {
          orbit.yaw = clamp(orbit.yaw + orbit.velocityYaw, -0.42, 0.44);
          orbit.pitch = clamp(orbit.pitch + orbit.velocityPitch, -0.2, 0.24);
          orbit.velocityYaw *= Math.pow(0.82, delta * 60);
          orbit.velocityPitch *= Math.pow(0.82, delta * 60);
        } else {
          orbit.velocityYaw = 0;
          orbit.velocityPitch = 0;
        }
        orbit.inertiaHold = Math.max(0, orbit.inertiaHold - delta);
      }
      const orbitInertiaActive =
        !reducedMotion &&
        !orbit.dragging &&
        (orbit.inertiaHold > 0 || Math.abs(orbit.velocityYaw) + Math.abs(orbit.velocityPitch) > 0.00035);
      renderer.domElement.dataset.orbitInertia = orbitInertiaActive ? "true" : "false";
      renderer.domElement.dataset.orbitYaw = orbit.yaw.toFixed(4);
      renderer.domElement.dataset.orbitPitch = orbit.pitch.toFixed(4);
      renderer.domElement.dataset.orbitDistance = orbit.distance.toFixed(4);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(interactive, false)[0]?.object;
      const nextHoverId = hit?.userData?.targetId || null;
      if (nextHoverId !== hoverId) {
        hoverId = nextHoverId;
        renderer.domElement.style.cursor = hoverId ? "pointer" : "";
        renderer.domElement.dataset.hoverTarget = hoverId || "";
        callbackRef.current.onHoverTarget?.(hoverId);
      }

      const hoverRecord = hoverId ? records.get(hoverId) : null;
      const hoverResponseMode = hoverResponseModeFor(hoverRecord);
      renderer.domElement.dataset.hoverResponse = hoverResponseMode ? "true" : "false";
      renderer.domElement.dataset.hoverResponseTarget = hoverRecord ? hoverRecord.id : "";
      renderer.domElement.dataset.hoverResponseMode = hoverResponseMode;

      const directorRecord = selectedId ? records.get(selectedId) : null;
      const directorStrongTarget = strongInteractionFor(directorRecord);
      const directorElapsed = selectedId && selectedAt ? Math.max(0, time - selectedAt) : 0;
      const directorDuration = shotDurationFor(selectedId);
      const shotProgress = selectedId ? clamp(directorElapsed / directorDuration, 0, 1) : 0;
      const shotEase = smoothStep(0, 1, shotProgress);
      const shotCue = directorStrongTarget ? smoothStep(0, 0.2, directorElapsed) * (1 - smoothStep(0.42, 0.74, directorElapsed)) : 0;
      const shotPerform = directorStrongTarget ? smoothStep(0.18, 0.86, directorElapsed) : 0;
      const shotSettle = directorStrongTarget ? smoothStep(0.72, 1.08, directorElapsed) : 0;
      const isAlbumInspectionShot = selectedId?.startsWith("album:") && shotTargetId === selectedId;
      const albumInspectionPush = isAlbumInspectionShot ? smoothStep(0, 0.46, directorElapsed) : 0;
      const albumInspectionPull = isAlbumInspectionShot ? smoothStep(0.38, 0.96, directorElapsed) : 0;
      const albumInspectionHold = isAlbumInspectionShot
        ? smoothStep(0.92, 1.16, directorElapsed) * (1 - smoothStep(1.34, 1.62, directorElapsed))
        : 0;
      const albumInspectionLabel = isAlbumInspectionShot ? smoothStep(1.18, 1.58, directorElapsed) : 0;
      const albumInspectionPhase = !isAlbumInspectionShot
        ? "idle"
        : albumInspectionLabel > 0.72
          ? "label-reveal"
          : albumInspectionHold > 0.24
            ? "hold"
            : albumInspectionPull > 0.18
              ? "sleeve-pull"
              : albumInspectionPush > 0.08
                ? "push-in"
                : "cue";
      const interactionPhase = selectedId
        ? shotProgress < 0.18
          ? "cue"
          : shotProgress < 0.72
            ? "perform"
            : shotProgress < 1
              ? "settle"
              : "settled"
        : hoverId
          ? "hint"
          : "idle";
      renderer.domElement.dataset.interactionPhase = interactionPhase;
      renderer.domElement.dataset.shotProgress = selectedId ? shotProgress.toFixed(3) : "0";
      renderer.domElement.dataset.shotTarget = shotTargetId;
      const strongChoreography =
        directorRecord?.type === "album"
          ? "album-edge-pullout"
          : directorRecord?.type === "poster"
            ? "poster-close-drift"
          : {
              "object:cabinet": "cabinet-staggered-depth",
              "object:sky-window": "sky-layer-parallax",
              "object:mascot": "mascot-sky-close",
            }[directorStrongTarget] || "";
      const albumPulloutDepth = isAlbumInspectionShot ? albumInspectionPull : 0;
      renderer.domElement.dataset.strongChoreography = strongChoreography;
      renderer.domElement.dataset.albumPulloutDepth = isAlbumInspectionShot ? albumPulloutDepth.toFixed(3) : "0";
      renderer.domElement.dataset.albumInspectionPhase = albumInspectionPhase;
      renderer.domElement.dataset.albumLabelReveal = isAlbumInspectionShot ? albumInspectionLabel.toFixed(3) : "0";

      let activeSurfaceMotionTarget = "";
      let activeSurfaceMotionMode = "";
      let activeObjectMotionTarget = "";
      let activeObjectMotionMode = "";
      records.forEach((record) => {
        const isActive = record.id === selectedId;
        const isHover = record.id === hoverId;
        const activePulse = isActive && record.id === selectionPulseTargetId ? selectionPulse : 0;
        const isDeepActive = record.id === deepInspectId;
        const deepPulse = isDeepActive ? deepInspectionPulse : 0;
        const deepBoost = isDeepActive ? 0.24 + deepPulse * 0.18 : 0;
        const isDirectedShot = record.id === shotTargetId && Boolean(directorStrongTarget);
        const directedCue = isDirectedShot ? shotCue : 0;
        const directedPerform = isDirectedShot ? shotPerform : 0;
        const directedSettle = isDirectedShot ? shotSettle : 0;
        const pulseLift = activePulse * 0.042 + deepPulse * 0.032;
        if (isActive && record.targetObjects.length && surfaceMotionModeFor(record)) {
          activeSurfaceMotionTarget = record.id;
          activeSurfaceMotionMode = surfaceMotionModeFor(record);
        }
        if (isActive && objectMotionModeFor(record)) {
          activeObjectMotionTarget = record.id;
          activeObjectMotionMode = objectMotionModeFor(record);
        }
        record.object.scale.lerp(
          new THREE.Vector3(
            isActive ? 1.08 + activePulse * 0.022 + deepBoost * 0.045 + directedPerform * 0.01 : isHover ? 1.04 : 1,
            isActive ? 1.08 + activePulse * 0.022 + deepBoost * 0.045 + directedPerform * 0.01 : isHover ? 1.04 : 1,
            1,
          ),
          0.18,
        );
        const glowTarget = isActive
          ? 0.01 + activePulse * 0.004 + deepBoost * 0.006 + directedCue * 0.008 + directedSettle * 0.003
          : isHover
            ? 0.006
            : 0;
        record.glow.material.opacity += (glowTarget - record.glow.material.opacity) * 0.18;
        record.glow.scale.lerp(
          new THREE.Vector3(
            isActive ? 1.075 + activePulse * 0.05 + deepBoost * 0.08 : isHover ? 1.035 : 1,
            isActive ? 1.075 + activePulse * 0.05 + deepBoost * 0.08 : isHover ? 1.035 : 1,
            isActive ? 1.075 + activePulse * 0.04 + deepBoost * 0.06 : 1,
          ),
          0.18,
        );
        record.targetObjects.forEach((object, index) => {
          const isAlbumSurface = record.type === "album";
          const isPosterSurface = record.type === "poster";
          const isInspectionAlbumSurface = isAlbumSurface && record.id === selectedId && isAlbumInspectionShot;
          const selectedAlbumPullout = isInspectionAlbumSurface && isActive ? albumPulloutDepth : 0;
          const strongAlbumBoost = isInspectionAlbumSurface && isActive
            ? 0.36 +
              albumInspectionPush * 0.22 +
              albumInspectionPull * 0.96 +
              albumInspectionHold * 0.2 +
              albumInspectionLabel * 0.28 +
              directedSettle * 0.12 +
              selectedAlbumPullout * 0.16
            : 0;
          const lift = isActive
              ? (isAlbumSurface ? 0.044 : isPosterSurface ? 0.014 : 0.055) +
              strongAlbumBoost * 0.052 +
              selectedAlbumPullout * 0.044 +
              albumInspectionHold * 0.018 +
              pulseLift * (isAlbumSurface || isPosterSurface ? 0.68 : 1) +
              deepBoost * (isAlbumSurface ? 0.028 : isPosterSurface ? 0.018 : 0.034) +
              Math.sin(time * 1.15 + index * 0.43) * (isAlbumSurface || isPosterSurface ? 0.005 : 0.008)
            : isHover
              ? isAlbumSurface
                ? 0.018
                : isPosterSurface
                  ? 0.008
                  : 0.022
              : 0;
          const drift = isActive
            ? isAlbumSurface
              ? 0.064 + activePulse * 0.04 + deepBoost * 0.08 + strongAlbumBoost * 0.12
                + selectedAlbumPullout * 0.16 + albumInspectionHold * 0.045
              : isPosterSurface
                ? 0.042 + activePulse * 0.028 + deepBoost * 0.052
                : 0.028 + activePulse * 0.032 + deepBoost * 0.04
            : isHover
              ? isAlbumSurface
                ? 0.022
                : isPosterSurface
                  ? 0.014
                  : 0.01
              : 0;
          const lateral = isAlbumSurface && isActive
            ? (index % 2 ? -0.012 : 0.012) - strongAlbumBoost * 0.052 - selectedAlbumPullout * 0.038
            : 0;
          const activeTilt = isActive ? 1 : isHover ? 0.42 : 0;
          blendObjectTransform(
            object,
            {
              position: new THREE.Vector3(lateral, lift, drift),
              rotation: new THREE.Euler(
                isPosterSurface
                  ? -0.036 * activeTilt - activePulse * 0.012
                  : isAlbumSurface
                    ? -0.018 * activeTilt - strongAlbumBoost * 0.063 - selectedAlbumPullout * 0.046 - albumInspectionHold * 0.014
                    : 0,
                isPosterSurface
                  ? 0.052 * activeTilt * (index % 2 ? -1 : 1)
                  : isAlbumSurface
                    ? 0.026 * activeTilt * (index % 2 ? -1 : 1) + strongAlbumBoost * 0.075 + selectedAlbumPullout * 0.06
                    : 0,
                ((isActive ? 0.018 + activePulse * 0.014 : isHover ? 0.008 : 0) + strongAlbumBoost * 0.026) *
                  (index % 2 ? -1 : 1),
              ),
              scale: new THREE.Vector3(
                isActive
                  ? (isAlbumSurface || isPosterSurface ? 1.026 : 1.018) + activePulse * 0.012 + strongAlbumBoost * 0.026 + selectedAlbumPullout * 0.012 + albumInspectionLabel * 0.012
                  : isHover
                    ? 1.008
                    : 1,
                isActive
                  ? (isAlbumSurface || isPosterSurface ? 1.026 : 1.018) + activePulse * 0.012 + strongAlbumBoost * 0.026 + selectedAlbumPullout * 0.012 + albumInspectionLabel * 0.012
                  : isHover
                    ? 1.008
                    : 1,
                isActive
                  ? (isAlbumSurface || isPosterSurface ? 1.022 : 1.018) + activePulse * 0.01 + strongAlbumBoost * 0.022 + selectedAlbumPullout * 0.01 + albumInspectionLabel * 0.01
                  : 1,
              ),
            },
            0.12,
          );
          applyMaterialResponse(
            object,
            record,
            isActive,
            isHover,
            time,
            activePulse +
              deepBoost +
              strongAlbumBoost * 0.58 +
              selectedAlbumPullout * 0.26 +
              (isInspectionAlbumSurface && isActive ? albumInspectionLabel * 0.42 : 0),
          );
        });
      });
      renderer.domElement.dataset.surfaceMotion = activeSurfaceMotionTarget ? "true" : "false";
      renderer.domElement.dataset.surfaceMotionTarget = activeSurfaceMotionTarget;
      renderer.domElement.dataset.surfaceMotionMode = activeSurfaceMotionMode;
      renderer.domElement.dataset.objectMotion = activeObjectMotionTarget ? "true" : "false";
      renderer.domElement.dataset.objectMotionTarget = activeObjectMotionTarget;
      renderer.domElement.dataset.objectMotionMode = activeObjectMotionMode;

      const isMascotActive = selectedId === "object:mascot" || hoverId === "object:mascot";
      const isCabinetActive = selectedId === "object:cabinet" || hoverId === "object:cabinet";
      const isSkyActive = selectedId === "object:sky-window" || hoverId === "object:sky-window";
      const isCabinetSelected = selectedId === "object:cabinet";
      const isSkySelected = selectedId === "object:sky-window";
      const cabinetDirectorElapsed = isCabinetSelected ? directorElapsed : 0;
      const skyDirectorStage = isSkySelected ? smoothStep(0.2, 0.96, directorElapsed) : isSkyActive ? 0.62 : 0;
      const cabinetChoreographyDepth = isCabinetSelected
        ? 0.18 + smoothStep(0.1, 0.98, cabinetDirectorElapsed) * 0.82
        : isCabinetActive
          ? 0.42
          : 0;
      const skyParallaxDepth = isSkySelected
        ? 0.74 + skyDirectorStage * 0.72 + shotPerform * 0.18
        : isSkyActive
          ? 0.48
          : 0;
      renderer.domElement.dataset.cabinetDrawerDepth = isCabinetSelected ? cabinetChoreographyDepth.toFixed(3) : "0";
      renderer.domElement.dataset.skyParallaxDepth = isSkyActive ? skyParallaxDepth.toFixed(3) : "0";
	      const beaconRecord = records.get(selectedId || hoverId);
	      const reactionTargetId = selectedId || hoverId || "";
	      renderer.domElement.dataset.reactionTarget = reactionTargetId;
	      renderer.domElement.dataset.reactionMode = reactionModeFor(reactionTargetId);
	      const beaconPulse = beaconRecord && beaconRecord.id === selectionPulseTargetId ? selectionPulse : 0;
      const beaconTargetOpacity = beaconRecord ? (selectedId ? 0.006 + beaconPulse * 0.003 : 0.003) : 0;
      const beaconColor = beaconRecord ? new THREE.Color(beaconRecord.accent) : new THREE.Color("#ff6da1");
      focusBeaconMaterial.color.lerp(beaconColor, 0.16);
      focusBeaconInnerMaterial.color.copy(focusBeaconMaterial.color);
      focusBeaconNeedle.material.color.copy(focusBeaconMaterial.color);
      focusBeaconLight.color.copy(focusBeaconMaterial.color);
      inspectionFillLight.color.copy(focusBeaconMaterial.color);
      focusBeaconMaterial.opacity += (beaconTargetOpacity - focusBeaconMaterial.opacity) * 0.14;
      focusBeaconInnerMaterial.opacity += (beaconTargetOpacity * 0.36 - focusBeaconInnerMaterial.opacity) * 0.14;
      focusBeaconNeedle.material.opacity += (beaconTargetOpacity * 0.1 - focusBeaconNeedle.material.opacity) * 0.14;
      focusBeaconLight.intensity += ((beaconRecord ? (selectedId ? 0.06 + beaconPulse * 0.035 : 0.025) : 0) - focusBeaconLight.intensity) * 0.14;
      inspectionFillLight.intensity += ((beaconRecord ? (selectedId ? 0.12 + beaconPulse * 0.065 : 0.04) : 0) - inspectionFillLight.intensity) * 0.12;
      const aerialSelection = beaconRecord?.id === "object:mascot";
      const wallAnchoredSelection =
        beaconRecord?.type === "poster" || beaconRecord?.id === "object:sky-window";
      const floorStageTarget = beaconRecord && !wallAnchoredSelection ? (selectedId ? 0.007 + beaconPulse * 0.003 : 0.003) : 0;
      const wallStageTarget =
        beaconRecord && (wallAnchoredSelection || aerialSelection) ? (selectedId ? 0.007 + beaconPulse * 0.003 : 0.003) : 0;
      selectionStageFloorMaterial.color.lerp(beaconColor, 0.14);
      selectionStageWallMaterial.color.copy(selectionStageFloorMaterial.color);
      selectionStageFloorMaterial.opacity += (floorStageTarget - selectionStageFloorMaterial.opacity) * 0.12;
      selectionStageWallMaterial.opacity += (wallStageTarget - selectionStageWallMaterial.opacity) * 0.12;
      selectionStageFloor.visible = selectionStageFloorMaterial.opacity > 0.002;
      selectionStageWall.visible = selectionStageWallMaterial.opacity > 0.002;
      renderer.domElement.dataset.selectionStage =
        selectionStageFloor.visible || selectionStageWall.visible ? "true" : "false";
      focusBeaconGroup.visible = focusBeaconMaterial.opacity > 0.002;
      if (beaconRecord) {
        const beaconPosition = beaconRecord.look.clone();
        beaconPosition.y += beaconRecord.type === "poster" ? 0.02 : beaconRecord.type === "album" ? 0.08 : 0.12;
        beaconPosition.z += beaconRecord.type === "poster" ? 0.12 : beaconRecord.type === "album" ? 0.18 : 0.24;
        if (focusBeaconMaterial.opacity < 0.025) focusBeaconGroup.position.copy(beaconPosition);
        else focusBeaconGroup.position.lerp(beaconPosition, 0.16);
        focusBeaconLight.position.copy(focusBeaconGroup.position);
        inspectionFillLight.position.lerp(beaconPosition.clone().add(new THREE.Vector3(0.05, 0.18, 0.58)), 0.16);
        const radius = beaconRecord.beaconRadius * (selectedId ? 0.94 : 0.82) * (1 + beaconPulse * 0.12 + Math.sin(time * 1.35) * 0.02);
        focusBeaconRing.scale.lerp(new THREE.Vector3(radius, radius, radius), 0.16);
        focusBeaconInnerRing.scale.lerp(new THREE.Vector3(radius * 0.72, radius * 0.72, radius * 0.72), 0.16);
        focusBeaconNeedle.scale.lerp(new THREE.Vector3(radius * 0.82, 1, radius * 0.82), 0.16);
        focusBeaconRing.rotation.z = time * (selectedId ? 0.36 : 0.18);
        focusBeaconInnerRing.rotation.z = -time * (selectedId ? 0.28 : 0.12);
        focusBeaconNeedle.rotation.x = Math.sin(time * 0.65) * 0.12 + beaconPulse * 0.2;
        if (!wallAnchoredSelection) {
          const floorPosition = new THREE.Vector3(beaconRecord.look.x, 0.052, beaconRecord.look.z + 0.08);
          if (selectionStageFloorMaterial.opacity < 0.012) selectionStageFloor.position.copy(floorPosition);
          else selectionStageFloor.position.lerp(floorPosition, 0.14);
          const floorScale = Math.max(0.48, Math.min(2.25, beaconRecord.beaconRadius * (beaconRecord.type === "object" ? 3.1 : 2.45)));
          const floorDepth = floorScale * (beaconRecord.type === "album" ? 0.44 : 0.54);
          selectionStageFloor.scale.lerp(
            new THREE.Vector3(floorScale * (1 + beaconPulse * 0.08), floorDepth * (1 + beaconPulse * 0.06), 1),
            0.14,
          );
        }
        if (wallAnchoredSelection || aerialSelection) {
          const wallPosition = new THREE.Vector3(beaconRecord.look.x, beaconRecord.look.y + (aerialSelection ? 0.06 : 0.04), -0.635);
          if (selectionStageWallMaterial.opacity < 0.012) selectionStageWall.position.copy(wallPosition);
          else selectionStageWall.position.lerp(wallPosition, 0.14);
          const wallScaleX = Math.max(0.74, Math.min(2.6, beaconRecord.beaconRadius * (aerialSelection ? 2.35 : 2.6)));
          const wallScaleY = Math.max(0.54, Math.min(2.1, beaconRecord.beaconRadius * (aerialSelection ? 1.55 : 1.75)));
          selectionStageWall.scale.lerp(
            new THREE.Vector3(wallScaleX * (1 + beaconPulse * 0.06), wallScaleY * (1 + beaconPulse * 0.08), 1),
            0.14,
          );
        }
      }
      const reticleActive = Boolean(selectedId && beaconRecord);
      const reticleTargetOpacity = reticleActive ? 0.015 + beaconPulse * 0.006 : 0;
      inspectionReticleMaterial.color.lerp(beaconColor, 0.16);
      inspectionReticleAccentMaterial.color.copy(inspectionReticleMaterial.color);
      inspectionReticleLineMaterial.color.copy(inspectionReticleMaterial.color);
      inspectionReticleMaterial.opacity += (reticleTargetOpacity - inspectionReticleMaterial.opacity) * 0.14;
      inspectionReticleAccentMaterial.opacity += (reticleTargetOpacity * 0.5 - inspectionReticleAccentMaterial.opacity) * 0.14;
      inspectionReticleLineMaterial.opacity += (reticleTargetOpacity * 0.18 - inspectionReticleLineMaterial.opacity) * 0.14;
      inspectionReticleGroup.visible = inspectionReticleMaterial.opacity > 0.003;
      inspectionReticleLine.visible = inspectionReticleLineMaterial.opacity > 0.002;
      renderer.domElement.dataset.inspectionReticle = reticleActive && inspectionReticleGroup.visible ? "true" : "false";
      renderer.domElement.dataset.inspectionReticleTarget = reticleActive ? beaconRecord.id : "";
      if (beaconRecord) {
        const reticlePosition = beaconRecord.look.clone();
        reticlePosition.x += beaconRecord.type === "poster" ? 0.28 : beaconRecord.type === "album" ? 0.22 : -0.28;
        reticlePosition.y += beaconRecord.type === "poster" ? 0.34 : beaconRecord.type === "album" ? 0.28 : 0.1;
        reticlePosition.z += beaconRecord.type === "poster" ? 0.26 : beaconRecord.type === "album" ? 0.38 : 0.12;
        if (inspectionReticleMaterial.opacity < 0.02) inspectionReticleGroup.position.copy(reticlePosition);
        else inspectionReticleGroup.position.lerp(reticlePosition, 0.18);
        inspectionReticleGroup.lookAt(camera.position);
        const reticleScale = beaconRecord.type === "poster" ? 0.82 : beaconRecord.type === "album" ? 0.78 : 0.68;
        const pulseScale = reticleScale * (1 + beaconPulse * 0.08 + Math.sin(time * 1.25) * 0.015);
        inspectionReticleGroup.scale.lerp(new THREE.Vector3(pulseScale, pulseScale, pulseScale), 0.18);
        const threadStart = beaconRecord.look.clone();
        threadStart.y += beaconRecord.type === "poster" ? 0.08 : beaconRecord.type === "album" ? 0.16 : 0.18;
        threadStart.z += beaconRecord.type === "poster" ? 0.12 : beaconRecord.type === "album" ? 0.2 : 0.3;
        const threadEnd = inspectionReticleGroup.position.clone();
        inspectionReticleLinePositions.set([threadStart.x, threadStart.y, threadStart.z, threadEnd.x, threadEnd.y, threadEnd.z]);
        inspectionReticleLineGeometry.attributes.position.needsUpdate = true;
      }
      const detailRecord = selectedId ? records.get(selectedId) : null;
      const detailMarkerMode = detailMarkerModeFor(detailRecord);
      const detailPulse = detailRecord && detailRecord.id === selectionPulseTargetId ? selectionPulse : 0;
      const detailTargetOpacity = detailRecord ? 0.12 + detailPulse * 0.03 : 0;
      const detailPaperFactor = detailRecord?.type === "object" ? 0.05 : detailRecord?.type === "poster" ? 0.18 : 0.2;
      detailMarkerPaperMaterial.opacity += (detailTargetOpacity * detailPaperFactor - detailMarkerPaperMaterial.opacity) * 0.14;
      detailMarkerPaperShadowMaterial.opacity += (detailTargetOpacity * detailPaperFactor * 0.42 - detailMarkerPaperShadowMaterial.opacity) * 0.14;
      detailMarkerBrassMaterial.opacity += (detailTargetOpacity * 0.46 - detailMarkerBrassMaterial.opacity) * 0.14;
      detailMarkerThreadMaterial.opacity += (detailTargetOpacity * 0.08 - detailMarkerThreadMaterial.opacity) * 0.14;
      detailMarkerBrassMaterial.emissive.copy(beaconColor).multiplyScalar(0.035);
      detailMarkerBrassMaterial.emissiveIntensity += ((detailRecord ? 0.04 + detailPulse * 0.035 : 0) - detailMarkerBrassMaterial.emissiveIntensity) * 0.12;
      detailMarkerThreadMaterial.color.lerp(beaconColor, 0.06);
      detailMarkerGroup.visible = detailMarkerPaperMaterial.opacity > 0.006 || detailMarkerBrassMaterial.opacity > 0.006;
      detailMarkerThread.visible = detailMarkerThreadMaterial.opacity > 0.002;
      renderer.domElement.dataset.detailMarker = detailRecord && detailMarkerGroup.visible ? "true" : "false";
      renderer.domElement.dataset.detailMarkerTarget = detailRecord ? detailRecord.id : "";
      renderer.domElement.dataset.detailMarkerMode = detailRecord ? detailMarkerMode : "";
      if (detailRecord) {
        const detailPosition = detailRecord.look.clone();
        if (detailRecord.type === "poster") {
          detailPosition.x += 0.62;
          detailPosition.y += 0.62;
          detailPosition.z += 0.22;
        } else if (detailRecord.type === "album") {
          detailPosition.x += 0.32;
          detailPosition.y += 0.24;
          detailPosition.z += 0.52;
        } else {
          detailPosition.x += detailRecord.id === "object:mascot" ? -0.54 : 0.34;
          detailPosition.y += 0.2;
          detailPosition.z += detailRecord.id === "object:sky-window" ? 0.46 : 0.34;
        }
        detailPosition.y += Math.sin(time * 1.05) * 0.012 + detailPulse * 0.035;
        if (detailMarkerPaperMaterial.opacity < 0.035) detailMarkerGroup.position.copy(detailPosition);
        else detailMarkerGroup.position.lerp(detailPosition, 0.16);
        detailMarkerGroup.lookAt(camera.position);
        const detailScale =
          detailRecord.type === "poster"
            ? 0.76
            : detailRecord.type === "album"
              ? 0.62
              : 0.54;
        const detailPulseScale = detailScale * (1 + detailPulse * 0.08 + Math.sin(time * 1.4) * 0.012);
        detailMarkerGroup.scale.lerp(new THREE.Vector3(detailPulseScale, detailPulseScale, detailPulseScale), 0.16);
        detailMarkerPaper.rotation.z = detailRecord.type === "poster" ? 0.08 : detailRecord.type === "album" ? -0.06 : 0.03;
        detailMarkerShadow.rotation.copy(detailMarkerPaper.rotation);
        detailMarkerPin.position.x = detailRecord.type === "poster" ? -0.042 : -0.034;
        detailMarkerPin.position.y = detailRecord.type === "album" ? 0.016 : 0.02;
        detailMarkerBead.position.x = detailRecord.type === "object" ? 0.034 : 0.04;
        detailMarkerBead.position.y = -0.017 + Math.sin(time * 2.1) * 0.003;
        const detailThreadStart = detailRecord.look.clone();
        detailThreadStart.y += detailRecord.type === "poster" ? 0.24 : detailRecord.type === "album" ? 0.12 : 0.16;
        detailThreadStart.z += detailRecord.type === "poster" ? 0.12 : detailRecord.type === "album" ? 0.24 : 0.28;
        const detailThreadEnd = detailMarkerGroup.position.clone();
        detailMarkerThreadPositions.set([
          detailThreadStart.x,
          detailThreadStart.y,
          detailThreadStart.z,
          detailThreadEnd.x,
          detailThreadEnd.y,
          detailThreadEnd.z,
        ]);
        detailMarkerThreadGeometry.attributes.position.needsUpdate = true;
      }
      const objectDetailRecord = selectedId ? records.get(selectedId) : null;
      const objectDetailMode = objectDetailModeFor(objectDetailRecord);
      const objectDetailPulse = objectDetailRecord && objectDetailRecord.id === selectionPulseTargetId ? selectionPulse : 0;
      const objectDetailTargetOpacity = objectDetailMode ? 0.055 + objectDetailPulse * 0.018 : 0;
      objectDetailGlassMaterial.opacity += (objectDetailTargetOpacity * 0.32 - objectDetailGlassMaterial.opacity) * 0.14;
      objectDetailBrassMaterial.opacity += (objectDetailTargetOpacity * 0.58 - objectDetailBrassMaterial.opacity) * 0.14;
      objectDetailThreadMaterial.opacity += (objectDetailTargetOpacity * 0.08 - objectDetailThreadMaterial.opacity) * 0.14;
      objectDetailGlassMaterial.emissive.copy(beaconColor).multiplyScalar(0.18);
      objectDetailGlassMaterial.emissiveIntensity += ((objectDetailMode ? 0.075 + objectDetailPulse * 0.05 : 0) - objectDetailGlassMaterial.emissiveIntensity) * 0.12;
      objectDetailBrassMaterial.emissive.copy(beaconColor).multiplyScalar(0.045);
      objectDetailBrassMaterial.emissiveIntensity += ((objectDetailMode ? 0.035 + objectDetailPulse * 0.025 : 0) - objectDetailBrassMaterial.emissiveIntensity) * 0.12;
      objectDetailThreadMaterial.color.lerp(beaconColor, 0.06);
      objectDetailGroup.visible = objectDetailGlassMaterial.opacity > 0.004 || objectDetailBrassMaterial.opacity > 0.004;
      objectDetailThread.visible = objectDetailThreadMaterial.opacity > 0.002;
      renderer.domElement.dataset.objectDetail = objectDetailMode && objectDetailGroup.visible ? "true" : "false";
      renderer.domElement.dataset.objectDetailTarget = objectDetailMode ? objectDetailRecord.id : "";
      renderer.domElement.dataset.objectDetailMode = objectDetailMode;
      if (objectDetailMode) {
        const modeOffsets = {
          "flight-trace-rig": [-0.52, 0.05, 0.32, 0.46],
          "drawer-index-rig": [0.34, 0.16, 0.44, 0.5],
          "sky-fragment-rig": [0.38, 0.22, 0.38, 0.56],
        };
        const [offsetX, offsetY, offsetZ, baseScale] = modeOffsets[objectDetailMode] || [0.3, 0.2, 0.35, 0.56];
        const objectDetailPosition = objectDetailRecord.look.clone().add(new THREE.Vector3(offsetX, offsetY, offsetZ));
        objectDetailPosition.y += Math.sin(time * 1.1) * 0.01 + objectDetailPulse * 0.026;
        if (objectDetailGlassMaterial.opacity < 0.025) objectDetailGroup.position.copy(objectDetailPosition);
        else objectDetailGroup.position.lerp(objectDetailPosition, 0.16);
        objectDetailGroup.lookAt(camera.position);
        const objectDetailScale = baseScale * (1 + objectDetailPulse * 0.1 + Math.sin(time * 1.25) * 0.012);
        objectDetailGroup.scale.lerp(new THREE.Vector3(objectDetailScale, objectDetailScale, objectDetailScale), 0.16);
        objectDetailOuterRing.rotation.z = time * 0.38;
        objectDetailInnerRing.rotation.z = -time * 0.28;
        objectDetailNeedle.rotation.x = Math.sin(time * 0.72) * 0.08;
        objectDetailNeedle.rotation.z = Math.PI / 2 + Math.sin(time * 0.64) * 0.08 + objectDetailPulse * 0.08;
        objectDetailBeads.forEach((bead, index) => {
          bead.position.x = -0.058 + index * 0.054;
          bead.position.y = -0.047 + index * 0.016 + Math.cos(time * 1.1 + index) * 0.006;
          bead.position.z = 0.016;
        });
        const objectDetailThreadStart = objectDetailRecord.look.clone();
        objectDetailThreadStart.y += 0.18;
        objectDetailThreadStart.z += objectDetailRecord.id === "object:sky-window" ? 0.16 : 0.28;
        const objectDetailThreadEnd = objectDetailGroup.position.clone();
        objectDetailThreadPositions.set([
          objectDetailThreadStart.x,
          objectDetailThreadStart.y,
          objectDetailThreadStart.z,
          objectDetailThreadEnd.x,
          objectDetailThreadEnd.y,
          objectDetailThreadEnd.z,
        ]);
        objectDetailThreadGeometry.attributes.position.needsUpdate = true;
      }
      const deepInspectionRecord = deepInspectId ? records.get(deepInspectId) : null;
      const deepInspectionMode = deepInspectionModeFor(deepInspectionRecord);
      const deepMeasurementMode = deepMeasurementModeFor(deepInspectionRecord, deepInspectionMode);
      const deepPulse = deepInspectionRecord && deepInspectionRecord.id === deepInspectionPulseTargetId ? deepInspectionPulse : 0;
      const deepTargetOpacity = deepInspectionMode ? 0.15 + deepPulse * 0.045 : 0;
      deepInspectionGlassMaterial.opacity += (deepTargetOpacity * 0.2 - deepInspectionGlassMaterial.opacity) * 0.13;
      deepInspectionBrassMaterial.opacity += (deepTargetOpacity * 0.46 - deepInspectionBrassMaterial.opacity) * 0.13;
      deepMeasurementMaterial.opacity += (deepTargetOpacity * 0.28 - deepMeasurementMaterial.opacity) * 0.13;
      deepInspectionThreadMaterial.opacity += (deepTargetOpacity * 0.08 - deepInspectionThreadMaterial.opacity) * 0.13;
      deepInspectionGlassMaterial.emissive.copy(beaconColor).multiplyScalar(0.18);
      deepInspectionGlassMaterial.emissiveIntensity += ((deepInspectionMode ? 0.09 + deepPulse * 0.075 : 0) - deepInspectionGlassMaterial.emissiveIntensity) * 0.12;
      deepInspectionBrassMaterial.emissive.copy(beaconColor).multiplyScalar(0.025);
      deepInspectionBrassMaterial.emissiveIntensity += ((deepInspectionMode ? 0.035 + deepPulse * 0.028 : 0) - deepInspectionBrassMaterial.emissiveIntensity) * 0.12;
      deepMeasurementMaterial.color.lerp(beaconColor, 0.04);
      deepMeasurementMaterial.emissive.copy(beaconColor).multiplyScalar(0.018);
      deepMeasurementMaterial.emissiveIntensity += ((deepMeasurementMode ? 0.025 + deepPulse * 0.02 : 0) - deepMeasurementMaterial.emissiveIntensity) * 0.12;
      deepInspectionThreadMaterial.color.lerp(beaconColor, 0.045);
      deepInspectionLight.color.copy(beaconColor);
      deepInspectionLight.intensity += ((deepInspectionMode ? 0.32 + deepPulse * 0.18 : 0) - deepInspectionLight.intensity) * 0.13;
      deepInspectionGroup.visible = deepInspectionBrassMaterial.opacity > 0.006 || deepInspectionGlassMaterial.opacity > 0.006;
      deepMeasurementGroup.visible = deepMeasurementMaterial.opacity > 0.005;
      deepInspectionThread.visible = deepInspectionThreadMaterial.opacity > 0.002;
      renderer.domElement.dataset.deepInspection = deepInspectionRecord && deepInspectionGroup.visible ? "true" : "false";
      renderer.domElement.dataset.deepInspectionTarget = deepInspectionRecord ? deepInspectionRecord.id : "";
      renderer.domElement.dataset.deepInspectionMode = deepInspectionMode;
      renderer.domElement.dataset.deepMeasurement =
        deepInspectionRecord && deepMeasurementGroup.visible ? "true" : "false";
      renderer.domElement.dataset.deepMeasurementTarget = deepInspectionRecord ? deepInspectionRecord.id : "";
      renderer.domElement.dataset.deepMeasurementMode = deepInspectionRecord ? deepMeasurementMode : "";
      if (deepInspectionRecord) {
        const deepModeOffsets = {
          "album-sleeve-close": [0.16, 0.34, 0.72, 0.72],
          "poster-paper-close": [0.46, 0.42, 0.28, 0.86],
          "mascot-close-read": [-0.36, 0.22, 0.54, 0.76],
          "cabinet-drawer-close": [0.38, 0.18, 0.56, 0.76],
          "sky-fragment-close": [0.42, 0.26, 0.42, 0.82],
        };
        const [offsetX, offsetY, offsetZ, baseScale] = deepModeOffsets[deepInspectionMode] || [0.3, 0.24, 0.42, 0.78];
        const deepPosition = deepInspectionRecord.look.clone().add(new THREE.Vector3(offsetX, offsetY, offsetZ));
        deepPosition.y += Math.sin(time * 1.18) * 0.012 + deepPulse * 0.042;
        if (deepInspectionBrassMaterial.opacity < 0.026) deepInspectionGroup.position.copy(deepPosition);
        else deepInspectionGroup.position.lerp(deepPosition, 0.16);
        deepInspectionGroup.lookAt(camera.position);
        const deepScale = baseScale * (1 + deepPulse * 0.16 + Math.sin(time * 1.05) * 0.014);
        deepInspectionGroup.scale.lerp(new THREE.Vector3(deepScale, deepScale, deepScale), 0.16);
        deepInspectionOuterRing.rotation.z = time * 0.44;
        deepInspectionInnerRing.rotation.z = -time * 0.3;
        deepInspectionNeedle.rotation.z = Math.PI / 2 + Math.sin(time * 0.72) * 0.1 + deepPulse * 0.14;
        const measurementScaleByMode = {
          "sleeve-caliper": [0.86, 0.68, -0.006],
          "paper-pin-caliper": [0.64, 1.04, 0.012],
          "flight-arc-caliper": [0.72, 0.72, 0.03],
          "drawer-depth-caliper": [0.94, 0.58, 0.01],
          "fragment-drift-caliper": [0.74, 0.82, 0.024],
        };
        const [measureX, measureY, measureZ] = measurementScaleByMode[deepMeasurementMode] || [0.72, 0.72, 0.02];
        deepMeasurementRailX.scale.y += (measureX - deepMeasurementRailX.scale.y) * 0.14;
        deepMeasurementRailY.scale.y += (measureY - deepMeasurementRailY.scale.y) * 0.14;
        deepMeasurementGroup.position.z += (measureZ - deepMeasurementGroup.position.z) * 0.14;
        deepMeasurementGroup.rotation.z = Math.sin(time * 0.48) * 0.018 + deepPulse * 0.035;
        deepInspectionBeads.forEach((bead, index) => {
          bead.position.x = -0.11 + index * 0.072 + Math.sin(time * 1.15 + index) * 0.008;
          bead.position.y = -0.145 + Math.cos(time * 1.05 + index) * 0.009;
          bead.position.z = 0.026 + Math.sin(time * 1.4 + index) * 0.006;
        });
        deepMeasurementTicks.forEach((tick, index) => {
          tick.position.z = 0.047 + Math.sin(time * 1.25 + index) * 0.004 + deepPulse * 0.006;
        });
        deepInspectionLight.position.copy(deepInspectionGroup.position).add(new THREE.Vector3(0.02, 0.08, 0.22));
        const deepThreadStart = deepInspectionRecord.look.clone();
        deepThreadStart.y += deepInspectionRecord.type === "poster" ? 0.16 : deepInspectionRecord.type === "album" ? 0.12 : 0.18;
        deepThreadStart.z += deepInspectionRecord.type === "poster" ? 0.1 : deepInspectionRecord.type === "album" ? 0.22 : 0.28;
        const deepThreadEnd = deepInspectionGroup.position.clone();
        deepInspectionThreadPositions.set([
          deepThreadStart.x,
          deepThreadStart.y,
          deepThreadStart.z,
          deepThreadEnd.x,
          deepThreadEnd.y,
          deepThreadEnd.z,
        ]);
        deepInspectionThreadGeometry.attributes.position.needsUpdate = true;
      }
      if (animated.mascot) {
        if (!animated.mascot.userData.locationBase) {
          animated.mascot.userData.locationBase = animated.mascot.position.clone();
          animated.mascot.userData.rotationBase = animated.mascot.rotation.clone();
        }
        animated.mascot.position.y = animated.mascot.userData.locationBase.y + Math.sin(time * 0.72) * (isMascotActive ? 0.032 : 0.006);
        animated.mascot.rotation.z = animated.mascot.userData.rotationBase.z + Math.sin(time * 0.62) * (isMascotActive ? 0.02 : 0.004);
      }
      animated.cabinetDrawers.forEach((object) => {
        const index = Number(object.name.match(/cabinet_drawer_(\d+)/)?.[1] || 0);
        const baseDepth = [0.26, 0.68, 0.42][index] || 0.26;
        const drawerStage = isCabinetSelected
          ? smoothStep(0.1 + index * 0.08, 0.68 + index * 0.08, cabinetDirectorElapsed)
          : isCabinetActive
            ? 0.58
            : 0;
        const stagger = isCabinetActive
          ? Math.max(0, Math.sin(time * 1.12 + index * 0.58)) * (0.018 + cabinetChoreographyDepth * 0.014) * drawerStage
          : 0;
        const pulseDepth = selectionPulseTargetId === "object:cabinet" ? selectionPulse * (0.035 + index * 0.014) : 0;
        const depth = isCabinetActive ? baseDepth * drawerStage * (isCabinetSelected ? 1.08 : 1) + stagger + pulseDepth : 0;
        blendObjectTransform(object, { position: new THREE.Vector3(0, 0, depth) }, isCabinetSelected ? 0.16 : 0.1);
      });
      animated.cabinetHandles.forEach((object) => {
        const index = Number(object.name.match(/cabinet_handle_(\d+)/)?.[1] || 0);
        const baseDepth = [0.26, 0.68, 0.42][index] || 0.26;
        const drawerStage = isCabinetSelected
          ? smoothStep(0.1 + index * 0.08, 0.68 + index * 0.08, cabinetDirectorElapsed)
          : isCabinetActive
            ? 0.58
            : 0;
        const stagger = isCabinetActive
          ? Math.max(0, Math.sin(time * 1.12 + index * 0.58)) * (0.018 + cabinetChoreographyDepth * 0.014) * drawerStage
          : 0;
        const pulseDepth = selectionPulseTargetId === "object:cabinet" ? selectionPulse * (0.035 + index * 0.014) : 0;
        const depth = isCabinetActive ? baseDepth * drawerStage * (isCabinetSelected ? 1.08 : 1) + stagger + pulseDepth : 0;
        blendObjectTransform(
          object,
          {
            position: new THREE.Vector3(0, 0, depth + drawerStage * 0.012),
            rotation: new THREE.Euler(-0.018 * drawerStage, 0.02 * (index - 1) * drawerStage, 0),
          },
          isCabinetSelected ? 0.16 : 0.1,
        );
      });
      if (animated.skyPlane?.material?.map) {
        animated.skyPlane.material.map.offset.x =
          Math.sin(time * (isSkyActive ? 0.1 : 0.018)) * (isSkyActive ? 0.018 + skyParallaxDepth * 0.035 : 0.006);
        animated.skyPlane.material.map.offset.y =
          Math.cos(time * (isSkyActive ? 0.082 : 0.014)) * (isSkyActive ? 0.012 + skyParallaxDepth * 0.022 : 0.004);
      }
      if (animated.skyPlane) {
        blendObjectTransform(
          animated.skyPlane,
          {
            position: new THREE.Vector3(
              Math.sin(time * 0.16) * 0.012 * skyParallaxDepth,
              Math.cos(time * 0.13) * 0.008 * skyParallaxDepth,
              isSkyActive ? -0.015 * skyParallaxDepth : 0,
            ),
            scale: new THREE.Vector3(1 + skyParallaxDepth * 0.008, 1 + skyParallaxDepth * 0.006, 1),
          },
          0.08,
        );
      }
      animated.skyBits.forEach((object, index) => {
        const base = object.userData.runtimeBase;
        if (!base) return;
        const activeLift = isSkyActive
          ? 0.024 + skyParallaxDepth * 0.05 + Math.sin(time * 1.32 + index) * (0.012 + skyParallaxDepth * 0.016)
          : Math.sin(time * 0.42 + index) * 0.004;
        const activeDrift = isSkyActive ? Math.cos(time * 0.82 + index * 0.31) * (0.012 + skyParallaxDepth * 0.028) : 0;
        blendObjectTransform(
          object,
          {
            position: new THREE.Vector3(activeDrift, activeLift, isSkyActive ? Math.sin(time * 0.64 + index) * 0.012 * skyParallaxDepth : 0),
            rotation: new THREE.Euler(
              Math.sin(time * 0.5 + index) * (isSkyActive ? 0.04 + skyParallaxDepth * 0.05 : 0.012),
              Math.cos(time * 0.38 + index) * (isSkyActive ? 0.04 + skyParallaxDepth * 0.05 : 0.012),
              time * (isSkyActive ? 0.066 + skyParallaxDepth * 0.076 : 0.025) * (index % 2 ? -1 : 1),
            ),
            scale: new THREE.Vector3(1 + skyParallaxDepth * 0.045, 1 + skyParallaxDepth * 0.045, 1 + skyParallaxDepth * 0.02),
          },
          0.1,
        );
      });
      magentaLight.intensity = (isSkySelected ? 8 + skyParallaxDepth * 0.9 : isSkyActive ? 8.25 : 6.8) + Math.sin(time * 1.25) * 0.24;
      cabinetWarmGlow.intensity =
        (isCabinetSelected ? 4.6 + cabinetChoreographyDepth * 0.48 + shotCue * 0.42 + shotPerform * 0.24 : isCabinetActive ? 4.1 : 2.8) +
        Math.sin(time * 0.7) * (isCabinetSelected ? 0.18 : 0.12);

      const deepCameraPull = deepInspectionRecord ? 0.42 + deepPulse * 0.12 : 0;
      const driftX = pointer.x > 2 ? 0 : pointer.x * (deepInspectionRecord ? 0.024 : selectedId ? 0.05 : 0.15);
      const driftY = pointer.y > 2 ? 0 : pointer.y * (deepInspectionRecord ? 0.018 : selectedId ? 0.03 : 0.08);
      const orbitStrength = selectedId ? (deepInspectionRecord ? 0.28 : 0.5) : 1;
      const idleX = selectedId || orbit.dragging ? 0 : Math.sin(time * 0.16) * 0.08;
      const idleY = selectedId || orbit.dragging ? 0 : Math.cos(time * 0.14) * 0.035;
      const cameraPulse = selectedId ? selectionPulse * 0.1 + deepPulse * 0.08 : 0;
      const compactRoomOverview = !selectedId && width / height < 0.72;
      directedCameraOffset.set(0, 0, 0);
      directedLookOffset.set(0, 0, 0);
      if (directorStrongTarget && shotTargetId === selectedId) {
        const settleRemaining = 1 - shotEase;
        const dollySettle = Math.sin(shotProgress * Math.PI) * 0.055;
        if (selectedId === "object:cabinet") {
          directedCameraOffset.set(-0.16 * settleRemaining, 0.045 * settleRemaining, 0.42 * settleRemaining - dollySettle);
          directedLookOffset.set(0.03 * shotPerform, -0.02 * shotSettle, 0.04 * shotPerform);
        } else if (selectedId === "object:sky-window") {
          directedCameraOffset.set(0.22 * settleRemaining, -0.035 * settleRemaining, 0.38 * settleRemaining - dollySettle * 0.6);
          directedLookOffset.set(-0.04 * shotPerform, 0.05 * shotPerform, 0.02 * shotPerform);
        } else if (selectedId === "object:mascot") {
          directedCameraOffset.set(0.16 * settleRemaining, 0.035 * settleRemaining, 0.36 * settleRemaining - dollySettle * 0.7);
          directedLookOffset.set(0.04 * shotPerform, 0.035 * shotPerform, 0.02 * shotPerform);
        } else if (directorRecord?.type === "poster") {
          directedCameraOffset.set(0.12 * settleRemaining, 0.028 * settleRemaining, 0.34 * settleRemaining - dollySettle * 0.62);
          directedLookOffset.set(-0.018 * shotPerform, 0.018 * shotPerform, 0.018 * shotPerform);
        } else if (directorRecord?.type === "album") {
          directedCameraOffset.set(
            -0.18 * (1 - albumInspectionLabel * 0.35),
            0.052 * (1 - albumInspectionHold * 0.35) + albumInspectionLabel * 0.012,
            0.58 * (1 - albumInspectionPush) - albumInspectionPull * 0.16 - albumInspectionHold * 0.08 - albumInspectionLabel * 0.08,
          );
          directedLookOffset.set(
            -0.018 * albumInspectionPull - albumInspectionLabel * 0.012,
            0.012 * albumInspectionPush + albumInspectionLabel * 0.035,
            0.02 * albumInspectionPull,
          );
        }
      }
      const cameraPosition = new THREE.Vector3(
        cameraGoal.x + driftX + idleX + directedCameraOffset.x + (compactRoomOverview ? -0.12 : 0) + Math.sin(orbit.yaw) * 1.1 * orbitStrength,
        cameraGoal.y + driftY + idleY + directedCameraOffset.y + (compactRoomOverview ? 0.14 : 0) + orbit.pitch * 0.82 * orbitStrength + cameraPulse * 0.08,
        cameraGoal.z + directedCameraOffset.z + orbit.distance + (compactRoomOverview ? 9.2 : 0) + Math.abs(Math.sin(orbit.yaw)) * 0.34 - cameraPulse - deepCameraPull,
      );
      camera.position.lerp(cameraPosition, 0.075);
      directedLookGoal.copy(lookGoal).add(directedLookOffset);
      if (compactRoomOverview) directedLookGoal.add(new THREE.Vector3(-0.1, -0.04, 0.05));
      lookCurrent.lerp(directedLookGoal, 0.08 + shotPerform * 0.02);
      camera.lookAt(lookCurrent);
      renderer.render(scene, camera);

      if (now - lastProjectionAt > 90) {
        lastProjectionAt = now;
        const targets = Array.from(records.values()).map((record) => {
          tempProject.copy(record.labelPosition).project(camera);
          const labelX = Number((((tempProject.x + 1) / 2) * 100).toFixed(2));
          const labelY = Number((((-tempProject.y + 1) / 2) * 100).toFixed(2));
          const labelVisible = tempProject.z > -1 && tempProject.z < 1;
          tempProject.copy(record.object.position).project(camera);
          return {
            id: record.id,
            type: record.type,
            x: labelX,
            y: labelY,
            hitX: Number((((tempProject.x + 1) / 2) * 100).toFixed(2)),
            hitY: Number((((-tempProject.y + 1) / 2) * 100).toFixed(2)),
            hitVisible: tempProject.z > -1 && tempProject.z < 1,
            visible: labelVisible,
          };
        });
        callbackRef.current.onSceneFrame?.(targets);
      }

      markReadyIfPossible();

      if (!reducedMotion) frame = window.requestAnimationFrame(render);
    };

    frame = window.requestAnimationFrame(render);
    if (reducedMotion) render(performance.now());

      cleanup = () => {
      disposed = true;
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      renderer.domElement.removeEventListener("pointermove", updatePointer);
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointerup", handlePointerUp);
      renderer.domElement.removeEventListener("pointercancel", handlePointerUp);
      renderer.domElement.removeEventListener("pointerleave", clearPointer);
      renderer.domElement.removeEventListener("wheel", handleWheel);
      renderer.domElement.removeEventListener("click", handleClick);
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
      generatedTextures.forEach((texture) => texture.dispose());
      slotTextures.forEach((texture) => texture.dispose());
      renderer.domElement.remove();
      sceneApiRef.current.focusTarget = () => {};
      sceneApiRef.current.deepInspectTarget = () => {};
    };

    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return <div className="music-world-scene" ref={hostRef} />;
}

function resolveMusicTarget(targetId) {
  if (!targetId) return null;
  const [type, id] = targetId.split(":");
  const source =
    type === "album"
      ? musicAlbums.find((album) => album.id === id)
      : type === "poster"
        ? musicPosters.find((poster) => poster.id === id)
        : musicObjects.find((object) => object.id === id);
  return source ? { ...source, type } : null;
}

function MusicWorldPage({ onBack }) {
  const [isReady, setIsReady] = useState(false);
  const [hoverTargetId, setHoverTargetId] = useState(null);
  const [selectedTargetId, setSelectedTargetId] = useState(null);
  const [deepInspectTargetId, setDeepInspectTargetId] = useState(null);
  const [projectedTargets, setProjectedTargets] = useState([]);
  const activeTarget = resolveMusicTarget(selectedTargetId || hoverTargetId);
  const selectedTarget = resolveMusicTarget(selectedTargetId);
  const isAlbum = activeTarget?.type === "album";
  const isDirectedAlbumInspection = selectedTarget?.type === "album";
  const selectedState =
    deepInspectTargetId === selectedTargetId
      ? "Close inspection active"
      : selectedTarget?.type === "album"
        ? "Push in / sleeve pull / label read"
        : selectedTarget?.type === "poster"
          ? "Poster slot armed"
          : selectedTarget
            ? "3D response active"
            : "";
  const keyboardTargets = [
    ...musicAlbums.map((album) => ({ id: `album:${album.id}` })),
    ...musicPosters.map((poster) => ({ id: `poster:${poster.id}` })),
    ...musicObjects.map((object) => ({ id: `object:${object.id}` })),
  ];
  const selectKeyboardTarget = (targetId) => {
    setDeepInspectTargetId(null);
    setSelectedTargetId(targetId);
    setHoverTargetId(targetId);
  };
  const activateTarget = (targetId) => {
    if (selectedTargetId === targetId) {
      setDeepInspectTargetId((value) => (value === targetId ? null : targetId));
      setHoverTargetId(targetId);
      return;
    }
    setDeepInspectTargetId(null);
    setSelectedTargetId(targetId);
    setHoverTargetId(targetId);
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      const eventTarget = event.target;
      if (
        eventTarget instanceof HTMLElement &&
        (eventTarget.isContentEditable || ["INPUT", "SELECT", "TEXTAREA"].includes(eventTarget.tagName))
      ) {
        return;
      }
      if (event.key === "Escape") {
        onBack();
        return;
      }
      const currentIndex = keyboardTargets.findIndex((target) => target.id === selectedTargetId);
      const selectByOffset = (offset) => {
        event.preventDefault();
        const nextIndex =
          currentIndex === -1
            ? offset < 0
              ? keyboardTargets.length - 1
              : 0
            : (currentIndex + offset + keyboardTargets.length) % keyboardTargets.length;
        selectKeyboardTarget(keyboardTargets[nextIndex].id);
      };
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        selectByOffset(1);
        return;
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        selectByOffset(-1);
        return;
      }
      if (event.key === "Home") {
        event.preventDefault();
        selectKeyboardTarget(keyboardTargets[0].id);
        return;
      }
      if (event.key === "End") {
        event.preventDefault();
        selectKeyboardTarget(keyboardTargets[keyboardTargets.length - 1].id);
        return;
      }
      if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
        const targetId = selectedTargetId || keyboardTargets[0].id;
        if (!selectedTargetId) {
          selectKeyboardTarget(targetId);
          return;
        }
        setDeepInspectTargetId((value) => (value === targetId ? null : targetId));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onBack, keyboardTargets, selectedTargetId]);

  return (
    <main
      className={isReady ? "music-world-page is-ready" : "music-world-page"}
      data-deep-inspection={deepInspectTargetId ? "true" : "false"}
      data-keyboard-target={selectedTargetId || ""}
      data-selected={selectedTargetId ? "true" : "false"}
    >
      <MusicWorldSceneV3
        focusTargetId={selectedTargetId}
        deepInspectTargetId={deepInspectTargetId}
        onDeepInspectTarget={setDeepInspectTargetId}
        onHoverTarget={setHoverTargetId}
        onReady={() => setIsReady(true)}
        onSceneFrame={setProjectedTargets}
        onSelectTarget={setSelectedTargetId}
      />
      <div className="music-world-vignette" aria-hidden="true" />
      <div className="music-world-loader" aria-hidden={isReady}>
        <div className="music-world-loader-copy">
          <span>Project Escape / Music</span>
          <strong>Sky Cabinet</strong>
          <span>Opening Gallery</span>
        </div>
      </div>

      <div className="music-world-hotspots" aria-label="Projected music gallery targets">
        {projectedTargets
          .filter((target) => {
            const labelInFrame = target.visible && target.x > -4 && target.x < 104 && target.y > -4 && target.y < 104;
            const hitInFrame =
              target.hitVisible && target.hitX > -4 && target.hitX < 104 && target.hitY > -4 && target.hitY < 104;
            return labelInFrame || hitInFrame;
          })
          .map((target) => {
            const resolved = resolveMusicTarget(target.id);
            if (!resolved) return null;
            const labelInFrame = target.visible && target.x > -4 && target.x < 104 && target.y > -4 && target.y < 104;
            const label =
              target.type === "album"
                ? resolved.code
                : target.type === "poster"
                  ? resolved.code.replace("POSTER ", "P")
                  : resolved.code.replace("OBJ ", "O");
            return (
              <button
                aria-current={selectedTargetId === target.id}
                aria-label={`Inspect ${resolved.title}`}
                className={[
                  "music-world-hotspot",
                  hoverTargetId === target.id ? "is-hover" : "",
                  selectedTargetId === target.id ? "is-selected" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                data-center-visible={target.hitVisible ? "true" : "false"}
                data-center-x={target.hitX}
                data-center-y={target.hitY}
                data-target-id={target.id}
                key={target.id}
                onClick={() => activateTarget(target.id)}
                onMouseEnter={() => setHoverTargetId(target.id)}
                onMouseLeave={() => setHoverTargetId(null)}
                style={{
                  "--spot-x": `${labelInFrame ? target.x : target.hitX}%`,
                  "--spot-y": `${labelInFrame ? target.y : target.hitY}%`,
                }}
                type="button"
              >
                <span />
                <b>{label}</b>
              </button>
            );
          })}
      </div>

      <header className="music-world-header">
        <div className="music-world-graphic-plaque" aria-hidden="true">
          <span className="music-world-plaque-mark" />
        </div>
        <button aria-label="Return Index" className="music-world-back" onClick={onBack} type="button">
          <span className="music-world-back-label">Return Index</span>
        </button>
      </header>

      <aside
        aria-hidden={!activeTarget}
        aria-live="polite"
        className={[
          "music-world-object-card",
          activeTarget ? "is-visible" : "",
          selectedTarget ? "is-selected" : "",
          isDirectedAlbumInspection ? "is-directed-album" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <span>{activeTarget ? `${activeTarget.type} / ${activeTarget.code}` : "Gallery view"}</span>
        <h2>{activeTarget?.title || "Music"}</h2>
        <p>
          {activeTarget
            ? isAlbum
              ? `${activeTarget.artist} / ${activeTarget.year} / ${activeTarget.medium}`
              : `${activeTarget.code} / ${activeTarget.state}`
            : "A sparse Graduation gallery cabinet for square album covers, standard poster frames, and a controlled sky-wall anchor."}
        </p>
        {activeTarget?.assetSlot ? <p className="music-world-asset-slot">{activeTarget.assetSlot}</p> : null}
        {selectedTarget ? (
          <p className="music-world-state">
            {selectedState}
          </p>
        ) : null}
      </aside>

    </main>
  );
}

function HomeIndexPage({ onNavigate }) {
  const [activeId, setActiveId] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0, nx: 0, ny: 0, visible: false });
  const [isSwitching, setIsSwitching] = useState(false);
  const [isEntering, setIsEntering] = useState(false);

  const activeChannel = channelMap[openId || activeId] || null;
  const openChannel = openId ? channelMap[openId] : null;
  const focus = activeChannel?.coordinates || defaultFocus;

  useEffect(() => {
    if (!activeId) return undefined;
    setIsSwitching(true);
    const timer = window.setTimeout(() => setIsSwitching(false), 580);
    return () => window.clearTimeout(timer);
  }, [activeId]);

  useEffect(() => {
    if (!openId) return undefined;
    setIsEntering(true);
    const timer = window.setTimeout(() => setIsEntering(false), 780);
    return () => window.clearTimeout(timer);
  }, [openId]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      const numeric = Number(event.key);
      if (numeric >= 1 && numeric <= channels.length) {
        const channel = channels[numeric - 1];
        if (channel.id === "music") {
          onNavigate("/music");
          return;
        }
        setActiveId(channel.id);
        setOpenId(channel.id);
      }

      if (event.key === "Escape") {
        setOpenId(null);
        setActiveId(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onNavigate]);

  const activateChannel = (id) => {
    setActiveId(id);
  };

  const clearHover = () => {
    if (!openId) setActiveId(null);
  };

  const openChannelById = (id) => {
    if (id === "music") {
      onNavigate("/music");
      return;
    }
    setActiveId(id);
    setOpenId(id);
  };

  const closeChannel = () => {
    setOpenId(null);
    setActiveId(null);
  };

  const handlePointerMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
    const ny = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
    setCursor({ x: event.clientX, y: event.clientY, nx, ny, visible: true });
  };

  const shellClassName = [
    "app-shell",
    cursor.visible ? "has-pointer" : "",
    activeChannel ? "has-focus" : "",
    openChannel ? "has-open" : "",
    isSwitching ? "is-switching" : "",
    isEntering ? "is-entering" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const shellStyle = {
    "--focus-x": `${focus.x}%`,
    "--focus-y": `${focus.y}%`,
    "--active-x": `${focus.x}%`,
    "--active-y": `${focus.y}%`,
    "--camera-pan-x": `${(50 - focus.x) * (openChannel ? 0.12 : 0.018)}%`,
    "--camera-pan-y": `${(52 - focus.y) * (openChannel ? 0.1 : 0.014)}%`,
    "--layer-camera-pan-x": `${(50 - focus.x) * (openChannel ? 0.086 : 0.012)}%`,
    "--layer-camera-pan-y": `${(52 - focus.y) * (openChannel ? 0.066 : 0.01)}%`,
    "--cursor-x": cursor.visible ? `${cursor.x}px` : "50vw",
    "--cursor-y": cursor.visible ? `${cursor.y}px` : "50vh",
    "--ambient-x": cursor.visible ? `${cursor.x}px` : "50vw",
    "--ambient-y": cursor.visible ? `${cursor.y}px` : "52vh",
    "--drift-x": `${cursor.nx * -2}px`,
    "--drift-y": `${cursor.ny * -1.5}px`,
    "--field-drift-x": `${cursor.nx * 1.2}px`,
    "--field-drift-y": `${cursor.ny * 0.8}px`,
    "--edge-drift-x": `${cursor.nx * -2}px`,
    "--edge-drift-y": `${cursor.ny * -1.2}px`,
    "--tilt-x": `${cursor.ny * -0.45}deg`,
    "--tilt-y": `${cursor.nx * 0.55}deg`,
  };

  return (
    <main
      className={shellClassName}
      data-active={activeChannel?.id || "none"}
      data-open={openChannel?.id || "none"}
      onMouseEnter={() => setCursor((value) => ({ ...value, visible: true }))}
      onMouseLeave={() => setCursor((value) => ({ ...value, nx: 0, ny: 0, visible: false }))}
      onMouseMove={handlePointerMove}
      style={shellStyle}
    >
      <div className="ambient-field" aria-hidden="true">
        <div className="ambient-floor" />
      </div>

      <section aria-label="Suspended Object Index homepage" className="suspended-stage">
        <div aria-hidden="true" className="stage-depth" />
        <div aria-hidden="true" className="reference-scene" />
        <FluidLayer activeChannel={activeChannel} cursor={cursor} />

        <div aria-hidden="true" className="layered-scene">
          {channels.map((channel) => (
            <span
              className={["stage-object", `object-${channel.id}`, channel.id === activeChannel?.id ? "is-active" : ""]
                .filter(Boolean)
                .join(" ")}
              data-layer={channel.id}
              key={channel.id}
              style={{
                "--x": `${channel.coordinates.x}%`,
                "--y": `${channel.coordinates.y}%`,
                "--w": `${channel.coordinates.width}%`,
                "--h": `${channel.coordinates.height}%`,
                "--bg-size": channel.crop.bgSize,
                "--bg-position": channel.crop.bgPosition,
                "--layer-x": `${cursor.nx * channel.depth * 2.8}px`,
                "--layer-y": `${cursor.ny * channel.depth * 2.2}px`,
              }}
            />
          ))}
        </div>

        <div aria-hidden="true" className="light-sweep" />
        <div aria-hidden="true" className="focus-vignette" />

        {channels.map((channel) => (
          <button
            aria-label={`Open ${channel.label} channel`}
            className={[
              "object-target",
              `target-${channel.id}`,
              channel.id === activeChannel?.id ? "is-active" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            key={channel.id}
            onClick={() => openChannelById(channel.id)}
            onFocus={() => activateChannel(channel.id)}
            onMouseEnter={() => activateChannel(channel.id)}
            onMouseLeave={clearHover}
            style={{
              "--x": `${channel.coordinates.x}%`,
              "--y": `${channel.coordinates.y}%`,
              "--w": `${channel.coordinates.width}%`,
              "--h": `${channel.coordinates.height}%`,
              "--target-x": `${cursor.nx * channel.depth * 2.2}px`,
              "--target-y": `${cursor.ny * channel.depth * 1.8}px`,
            }}
            type="button"
          />
        ))}
      </section>

      <section
        aria-hidden={!openChannel}
        aria-label={openChannel ? `${openChannel.label} archive layer` : "Channel archive layer"}
        className={[
          "channel-layer",
          openChannel ? "channel-page" : "",
          openChannel ? `channel-page-${openChannel.id}` : "",
          openChannel?.id === "ai" ? "channel-layer-ai" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <button className="return-button" onClick={closeChannel} type="button">
          RETURN INDEX
        </button>
        {openChannel?.id === "ai" ? (
          <AiArchiveLayer channel={openChannel} />
        ) : (
          <>
            <p className="system-label">CHANNEL {openChannel?.number || "00"}</p>
            <h2>{openChannel?.label || "OBJECT INDEX"}</h2>
            <p>{openChannel?.note || "Select an object to open its archive layer."}</p>
            <ol aria-label={openChannel ? `${openChannel.label} entries` : "Channel entries"}>
              {(openChannel?.entries || []).map((entry) => (
                <li key={entry}>{entry}</li>
              ))}
            </ol>
          </>
        )}
      </section>
    </main>
  );
}

function DarkroomStageLayer({ activeChannel, layer }) {
  if (layer.kind === "background") {
    return (
      <div
        aria-hidden="true"
        className={layer.className}
        data-layer={layer.id}
        style={{ "--stage-base-image": `url("${layer.src}")` }}
      />
    );
  }

  if (layer.kind === "focus") {
    const focus = activeChannel?.focus || layer.defaultFocus || defaultFocus;
    return (
      <div
        aria-hidden="true"
        className={layer.className}
        data-layer={layer.id}
        style={{
          "--focus-x": `${focus.x}%`,
          "--focus-y": `${focus.y}%`,
        }}
      />
    );
  }

  return (
    <img
      alt={layer.alt || ""}
      aria-hidden={layer.ariaHidden || undefined}
      className={layer.className}
      data-layer={layer.id}
      draggable="false"
      fetchPriority={layer.fetchPriority}
      src={layer.src}
      style={layer.frame ? rectVars(layer.frame, "title") : undefined}
    />
  );
}

function DarkroomChannelHotspot({ channel, isActive, isLocked, onBlur, onClick, onFocus, onPointerEnter, onPointerLeave, pointer }) {
  const motion = channel.motion || {};
  const mobileFrame = channel.mobileFrame || channel.frame;

  return (
    <button
      aria-label={`Explore ${channel.label} channel`}
      aria-pressed={isLocked}
      className={["darkroom-channel-hotspot", `darkroom-channel-hotspot-${channel.id}`, isActive ? "is-active" : ""]
        .filter(Boolean)
        .join(" ")}
      data-channel={channel.id}
      onBlur={onBlur}
      onClick={onClick}
      onFocus={onFocus}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      style={{
        ...rectVars(channel.frame, "hotspot"),
        ...rectVars(mobileFrame, "mobile-hotspot"),
        "--hotspot-clip": channel.hotspot?.clipPath || "inset(0)",
        "--object-motion-x": `${(pointer.x - 0.5) * -(motion.x ?? 6)}px`,
        "--object-motion-y": `${(pointer.y - 0.5) * -(motion.y ?? 4)}px`,
        "--object-lift": `${motion.lift ?? 7}px`,
        "--object-scale": motion.scale ?? 1.01,
        "--object-rotate": `${motion.rotate ?? 0}deg`,
      }}
      type="button"
    >
      {(channel.visualLayers || []).map((layer) => (
        <img
          alt=""
          aria-hidden="true"
          className={layer.className}
          data-layer={layer.id}
          draggable="false"
          key={layer.id}
          src={layer.src}
        />
      ))}
    </button>
  );
}

function DarkroomStageCanvas({ activeChannel, activeId, lockedId, manifest, onChannelClick, onHover, onHoverEnd, pointer }) {
  return (
    <div className="darkroom-stage-canvas">
      {manifest.layers.map((layer) => (
        <DarkroomStageLayer activeChannel={activeChannel} key={layer.id} layer={layer} />
      ))}
      {manifest.channels.map((channel) => (
        <DarkroomChannelHotspot
          channel={channel}
          isActive={channel.id === activeId}
          isLocked={lockedId === channel.id}
          key={channel.id}
          onBlur={onHoverEnd}
          onClick={() => onChannelClick(channel.id)}
          onFocus={() => onHover(channel.id)}
          onPointerEnter={() => onHover(channel.id)}
          onPointerLeave={onHoverEnd}
          pointer={pointer}
        />
      ))}
    </div>
  );
}

function DarkroomChannelPanel({ channel, details, onClose, onNavigate, panel }) {
  const action = panel.actions[channel.id];
  const entries = (details?.entries || []).slice(0, panel.entriesLimit);

  return (
    <aside
      aria-label={`${channel.label} channel panel`}
      className="darkroom-channel-panel"
      onClick={(event) => event.stopPropagation()}
    >
      <button aria-label={panel.closeLabel} className="darkroom-panel-close" onClick={onClose} type="button">
        ×
      </button>
      <p className="darkroom-panel-kicker">{details?.kind || "Object channel"}</p>
      <h1>{channel.label}</h1>
      <p className="darkroom-panel-signal">{details?.signal || "CHANNEL READY"}</p>
      {details?.state ? (
        <p className="darkroom-panel-state">
          <span>Status</span>
          {details.state}
        </p>
      ) : null}
      <p className="darkroom-panel-note">{details?.note || "A suspended archive object inside Project Escape."}</p>
      <ul className="darkroom-panel-entries" aria-label={`${channel.label} archive entries`}>
        {entries.map((entry) => (
          <li key={entry}>{entry}</li>
        ))}
      </ul>
      {action && onNavigate ? (
        <button className="darkroom-panel-action" onClick={() => onNavigate(action.path)} type="button">
          {action.label}
        </button>
      ) : null}
    </aside>
  );
}

function DarkroomPreviewToolbar({ isFullscreen, onToggleFullscreen }) {
  return (
    <div className="darkroom-preview-toolbar" aria-label="Preview controls">
      <button aria-label={isFullscreen ? "Exit browser fullscreen" : "Enter browser fullscreen"} onClick={onToggleFullscreen} type="button">
        {isFullscreen ? "Exit" : "Full"}
      </button>
    </div>
  );
}

function DarkroomStagePreviewPage({ onNavigate }) {
  const manifest = darkroomStageManifest;
  const [hoverId, setHoverId] = useState(null);
  const [pointer, setPointer] = useState({ x: 0.5, y: 0.5 });
  const [lockedId, setLockedId] = useState(() => {
    const focusId = new URLSearchParams(window.location.search).get("focus");
    return manifest.channels.some((channel) => channel.id === focusId) ? focusId : null;
  });
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement));
  const activeId = hoverId || lockedId;
  const activeChannel = manifest.channels.find((channel) => channel.id === activeId);
  const lockedChannel = manifest.channels.find((channel) => channel.id === lockedId);
  const lockedChannelDetails = lockedChannel ? channelMap[lockedChannel.id] : null;

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      const numeric = Number(event.key);
      if (numeric >= 1 && numeric <= manifest.channels.length) {
        const channel = manifest.channels[numeric - 1];
        onNavigate(channel.id === "music" ? "/music" : `/${channel.id}`);
        return;
      }

      if (event.key === "Escape") {
        setLockedId(null);
        setHoverId(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [manifest.channels, onNavigate]);

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      return;
    }
    await document.exitFullscreen();
  };

  const clearHover = () => {
    setHoverId(null);
  };

  const handleChannelClick = (id) => {
    onNavigate(id === "music" ? "/music" : `/${id}`);
  };

  const handleStageClick = (event) => {
    if (event.target?.closest?.(".darkroom-channel-hotspot, .darkroom-channel-panel, .darkroom-preview-toolbar")) {
      return;
    }

    setLockedId(null);
  };

  const handlePointerMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    setPointer({ x, y });
  };

  return (
    <main
      aria-label={manifest.ariaLabel}
      className={["darkroom-preview-page", activeChannel ? "has-active-channel" : ""].filter(Boolean).join(" ")}
      data-channel={activeChannel?.id || "none"}
      data-panel={lockedChannel?.id || "none"}
      onClick={handleStageClick}
      onPointerMove={handlePointerMove}
      style={{
        "--stage-pointer-x": `${pointer.x * 100}%`,
        "--stage-pointer-y": `${pointer.y * 100}%`,
      }}
    >
      <DarkroomStageCanvas
        activeChannel={activeChannel}
        activeId={activeId}
        lockedId={lockedId}
        manifest={manifest}
        onChannelClick={handleChannelClick}
        onHover={setHoverId}
        onHoverEnd={clearHover}
        pointer={pointer}
      />
      {lockedChannel ? (
        <DarkroomChannelPanel
          channel={lockedChannel}
          details={lockedChannelDetails}
          onClose={() => setLockedId(null)}
          onNavigate={onNavigate}
          panel={manifest.panel}
        />
      ) : null}
      <DarkroomPreviewToolbar isFullscreen={isFullscreen} onToggleFullscreen={toggleFullscreen} />
    </main>
  );
}

function ChannelArchivePage({ channel, onBack, onNavigate }) {
  const page = channelArchivePages[channel.id];
  const records = page?.records || channel.entries.map((entry, index) => ({
    code: `${channel.number}.${index + 1}`,
    title: entry,
    body: channel.note,
  }));
  const relatedChannels = channels.filter((entry) => entry.id !== channel.id);

  return (
    <main
      aria-label={`${channel.label} archive page`}
      className={`channel-archive-page channel-archive-${channel.id}`}
      style={{ "--archive-accent": channel.palette.join(" ") }}
    >
      <div className="channel-archive-backdrop" aria-hidden="true" />
      <nav className="channel-archive-topbar" aria-label="Channel navigation">
        <button className="channel-archive-back" onClick={onBack} type="button">
          Return Index
        </button>
        <div className="channel-archive-jump" aria-label="Other channels">
          {relatedChannels.map((entry) => (
            <button
              key={entry.id}
              onClick={() => onNavigate(entry.id === "music" ? "/music" : `/${entry.id}`)}
              type="button"
            >
              {entry.label}
            </button>
          ))}
        </div>
      </nav>
      <section className="channel-archive-main">
        <header className="channel-archive-hero">
          <p className="channel-archive-kicker">
            Channel {channel.number} / {channel.kind}
          </p>
          <h1>{channel.label}</h1>
          <p>{page?.intent || channel.note}</p>
        </header>
        <aside className="channel-archive-meta" aria-label={`${channel.label} archive status`}>
          <dl>
            <div>
              <dt>Object</dt>
              <dd>{channel.object}</dd>
            </div>
            <div>
              <dt>Signal</dt>
              <dd>{channel.signal}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{page?.status || channel.state}</dd>
            </div>
          </dl>
        </aside>
      </section>
      <section className="channel-archive-records-section" aria-label={`${channel.label} archive records`}>
        <div className="channel-archive-section-heading">
          <p>Archive Records</p>
          <span>{records.length} filed</span>
        </div>
        <ol className="channel-archive-records">
          {records.map((record) => (
            <li className="channel-archive-record" key={record.code}>
              <span>{record.code}</span>
              <h2>{record.title}</h2>
              <p>{record.body}</p>
            </li>
          ))}
        </ol>
      </section>
      {page?.caseStudies?.length ? (
        <section className="channel-archive-deep-section" aria-label={`${channel.label} case studies`}>
          <div className="channel-archive-section-heading">
            <p>Application Cases</p>
            <span>{page.caseStudies.length} reviewable</span>
          </div>
          <div className="channel-archive-case-grid">
            {page.caseStudies.map((study) => (
              <article className="channel-archive-case" key={study.code}>
                <span>{study.code}</span>
                <h2>{study.title}</h2>
                <dl>
                  <div>
                    <dt>Problem</dt>
                    <dd>{study.problem}</dd>
                  </div>
                  <div>
                    <dt>Approach</dt>
                    <dd>{study.approach}</dd>
                  </div>
                  <div>
                    <dt>Result</dt>
                    <dd>{study.result}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </section>
      ) : null}
      {page?.workflow?.length || page?.evidence?.length ? (
        <section className="channel-archive-proof-section" aria-label={`${channel.label} workflow and evidence`}>
          {page.workflow?.length ? (
            <article className="channel-archive-proof-card">
              <div className="channel-archive-section-heading">
                <p>Working Loop</p>
                <span>{page.workflow.length} steps</span>
              </div>
              <ol>
                {page.workflow.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </article>
          ) : null}
          {page.evidence?.length ? (
            <article className="channel-archive-proof-card">
              <div className="channel-archive-section-heading">
                <p>Evidence</p>
                <span>{page.evidence.length} artifacts</span>
              </div>
              <ul>
                {page.evidence.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ) : null}
        </section>
      ) : null}
    </main>
  );
}

function HomeLayerLabCandidate({ blendMode, candidate, opacity }) {
  if (!candidate || candidate.scope === "none" || !candidate.src) {
    return null;
  }

  if (candidate.scope === "stage") {
    return (
      <img
        alt=""
        aria-hidden="true"
        className="home-layer-lab-candidate home-layer-lab-candidate-stage"
        draggable="false"
        src={candidate.src}
        style={{ mixBlendMode: blendMode, opacity }}
      />
    );
  }

  const channel = darkroomStageManifest.channels.find((entry) => entry.id === candidate.channelId);
  if (!channel) {
    return null;
  }

  return (
    <img
      alt=""
      aria-hidden="true"
      className="home-layer-lab-candidate home-layer-lab-candidate-channel"
      draggable="false"
      src={candidate.src}
      style={{
        ...rectVars(channel.frame, "lab-layer"),
        mixBlendMode: blendMode,
        opacity,
      }}
    />
  );
}

function HomeLayerLabBase() {
  return (
    <>
      {darkroomStageManifest.layers
        .filter((layer) => layer.id !== "mobile-fallback" && layer.kind !== "focus")
        .map((layer) => {
          if (layer.kind === "background") {
            return (
              <div
                aria-hidden="true"
                className="home-layer-lab-base home-layer-lab-base-background"
                data-layer={layer.id}
                key={layer.id}
                style={{ "--stage-base-image": `url("${layer.src}")` }}
              />
            );
          }

          return (
            <img
              alt=""
              aria-hidden="true"
              className="home-layer-lab-base home-layer-lab-base-image"
              data-layer={layer.id}
              draggable="false"
              key={layer.id}
              src={layer.src}
              style={layer.frame ? rectVars(layer.frame, "lab-title") : undefined}
            />
          );
        })}
    </>
  );
}

function HomeLayerLabPage({ onNavigate }) {
  const [candidateId, setCandidateId] = useState("none");
  const initialCandidate = layerLabCandidates.find((candidate) => candidate.id === candidateId) || layerLabCandidates[0];
  const [opacity, setOpacity] = useState(initialCandidate.defaultOpacity);
  const [blendMode, setBlendMode] = useState(initialCandidate.defaultBlendMode);
  const [showFrames, setShowFrames] = useState(false);
  const [solo, setSolo] = useState(false);
  const candidate = layerLabCandidates.find((entry) => entry.id === candidateId) || layerLabCandidates[0];
  const candidateGroups = [...new Set(layerLabCandidates.map((entry) => entry.group))];
  const displayOpacity = candidate.scope === "none" ? 0 : opacity;

  const handleCandidateChange = (event) => {
    const nextCandidate = layerLabCandidates.find((entry) => entry.id === event.target.value) || layerLabCandidates[0];
    setCandidateId(nextCandidate.id);
    setOpacity(nextCandidate.defaultOpacity);
    setBlendMode(nextCandidate.defaultBlendMode);
  };

  const resetCandidate = () => {
    setOpacity(candidate.defaultOpacity);
    setBlendMode(candidate.defaultBlendMode);
  };

  return (
    <main className="home-layer-lab-page" data-solo={solo ? "true" : "false"}>
      <section className="home-layer-lab-stage" aria-label="Homepage layer comparison stage">
        <div className="home-layer-lab-canvas">
          {!solo ? (
            <HomeLayerLabBase />
          ) : null}
          <HomeLayerLabCandidate blendMode={blendMode} candidate={candidate} opacity={displayOpacity} />
          {showFrames ? (
            <div className="home-layer-lab-frames" aria-hidden="true">
              {darkroomStageManifest.channels.map((channel) => (
                <div className="home-layer-lab-frame" key={channel.id} style={rectVars(channel.frame, "lab-frame")}>
                  <span>{channel.label}</span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>
      <aside className="home-layer-lab-panel" aria-label="Layer lab controls">
        <div className="home-layer-lab-heading">
          <p>Project Escape</p>
          <h1>Layer Lab</h1>
        </div>
        <label className="home-layer-lab-field">
          <span>Candidate</span>
          <select value={candidate.id} onChange={handleCandidateChange}>
            {candidateGroups.map((group) => (
              <optgroup key={group} label={group}>
                {layerLabCandidates
                  .filter((entry) => entry.group === group)
                  .map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.label}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label className="home-layer-lab-field">
          <span>Opacity {Math.round(displayOpacity * 100)}%</span>
          <input
            disabled={candidate.scope === "none"}
            max="1"
            min="0"
            onChange={(event) => setOpacity(Number(event.target.value))}
            step="0.01"
            type="range"
            value={displayOpacity}
          />
        </label>
        <label className="home-layer-lab-field">
          <span>Blend</span>
          <select disabled={candidate.scope === "none"} value={blendMode} onChange={(event) => setBlendMode(event.target.value)}>
            {layerLabBlendModes.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>
        </label>
        <div className="home-layer-lab-toggles">
          <label>
            <input checked={solo} onChange={(event) => setSolo(event.target.checked)} type="checkbox" />
            <span>Solo</span>
          </label>
          <label>
            <input checked={showFrames} onChange={(event) => setShowFrames(event.target.checked)} type="checkbox" />
            <span>Frames</span>
          </label>
        </div>
        <dl className="home-layer-lab-readout">
          <div>
            <dt>Scope</dt>
            <dd>{candidate.scope}</dd>
          </div>
          <div>
            <dt>Source</dt>
            <dd>{candidate.src ? candidate.src.split("/").pop() : candidate.note}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{candidate.note}</dd>
          </div>
        </dl>
        <div className="home-layer-lab-actions">
          <button onClick={resetCandidate} type="button">
            Reset
          </button>
          <button onClick={() => onNavigate("/")} type="button">
            Index
          </button>
        </div>
      </aside>
    </main>
  );
}

function getCurrentPathname() {
  return window.location.pathname || "/";
}

export function App() {
  const [pathname, setPathname] = useState(getCurrentPathname);
  const navigate = useCallback((nextPath) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, "", nextPath);
    }
    setPathname(nextPath);
  }, []);

  useEffect(() => {
    const handlePopState = () => setPathname(getCurrentPathname());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  if (pathname === "/" || pathname === darkroomPreviewPath) {
    return <DarkroomStagePreviewPage onNavigate={navigate} />;
  }

  if (pathname === homeLayerLabPath || pathname === "/parallel/home-layer-lab") {
    return <HomeLayerLabPage onNavigate={navigate} />;
  }

  if (pathname === "/music") {
    return <MusicWorldPage onBack={() => navigate("/")} />;
  }

  const channelRoute = channelMap[pathname.replace(/^\//, "")];
  if (channelRoute && channelRoute.id !== "music") {
    if (channelRoute.id === "ai") {
      return <AiArchiveLayer channel={channelRoute} onBack={() => navigate("/")} onNavigate={navigate} />;
    }
    return <ChannelArchivePage channel={channelRoute} onBack={() => navigate("/")} onNavigate={navigate} />;
  }

  return <HomeIndexPage onNavigate={navigate} />;
}
