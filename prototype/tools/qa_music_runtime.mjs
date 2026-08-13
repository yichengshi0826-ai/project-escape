import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, rm, writeFile } from "node:fs/promises";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const TOOL_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(TOOL_DIR, "..");
const TMP_DIR = path.join(ROOT, "tmp");
const CHROME_PATH = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const EXPECTED_GLB_REV = "gallery-material-pass8";
const INJECT_SLOT_ART_FIXTURE = process.env.MUSIC_QA_INJECT_SLOT_ART === "1";
const QA_FILE_SUFFIX = INJECT_SLOT_ART_FIXTURE ? "-slot-art" : "";
const QA_ALBUM_SQUARE_PNG =
  "iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAABD0lEQVR4nMXVsQ3CMBCF4WeUGiEhoKEjG7ADNVQsQE3HFHTUDEAqatiBDeioQEKMYCoiiC/2nXEuV6FE8vcndoSx84OF9hyX5c9Om7h+QAXXDSBwLAqlgBoc0HgDHrz5gADebAADby6AiQNAFo3s7+611UiExwVQ8GeEOCDdAh/eX4txADCD3pj1X/C4bmT4c4dhvg2u+/8hrMG5wwqoffoA7n1rkoAYnDtxAYnwuICEuDwgMQ5IPsPXTYxzPsOsWxALV+Y6Iy4ynpyzdnALYvH8QmyXNKBpHADM5GTJM0Dh+fnr/tQNkcDegBCecpwt0MSdAG38J6ANvAxoCwcAY617CLVwgDiEmrgToI0DwBu3X2LjRaCt1wAAAABJRU5ErkJggg==";
const QA_POSTER_TALL_PNG =
  "iVBORw0KGgoAAAANSUhEUgAAABQAAAAyCAYAAABcfPsmAAAApklEQVR4nGP8H7ThPwMVARM1DRs1cNRAMgGjDJ/GCEvYLMicxzebyDJEVr0Ozh78Xh6BsUy0gU7nrlPXQGIBSqTgSofxX0Ph7IXcqzHkh2E6RI6QfUaaeNUSdCF67BKK7cEfhngNxOU9fN7GWx7Gf8VtGbLagUmHyLmDFHmc6ZCYwgBbmhyiyYbYsg+buoEpDwmBYVgekgIGv5cHv4Gj7UPKweD3MgDcYjof4+fJQwAAAABJRU5ErkJggg==";
const SLOT_ART_FIXTURE_MANIFEST = {
  version: 1,
  basePath: "/assets/music-slots/",
  slots: {
    "album-slot-01": {
      label: "Yeezus",
      kind: "album-cover",
      fit: "cover",
      displayAspect: 1,
      sourceAspect: 1,
      recommendedPixels: { width: 1600, height: 1600 },
      surfaces: ["cabinet_frame_left_slot_art"],
      image: `data:image/png;base64,${QA_ALBUM_SQUARE_PNG}`,
    },
    "poster-slot-01": {
      label: "Pink Star Map",
      kind: "poster",
      fit: "cover",
      displayAspect: 0.667,
      sourceAspect: 0.667,
      recommendedPixels: { width: 1200, height: 1800 },
      surfaces: ["wall_frame_tall_gold_slot_art"],
      image: `data:image/png;base64,${QA_POSTER_TALL_PNG}`,
    },
  },
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function expectedDeepMeasurementMode(reactionMode, deepInspectionMode) {
  if (reactionMode === "album-slot") return "sleeve-caliper";
  if (reactionMode === "poster-frame") return "paper-pin-caliper";
  return (
    {
      "mascot-close-read": "flight-arc-caliper",
      "cabinet-drawer-close": "drawer-depth-caliper",
      "sky-fragment-close": "fragment-drift-caliper",
    }[deepInspectionMode] || ""
  );
}

async function findFreePort(start) {
  for (let port = start; port < start + 100; port += 1) {
    const available = await new Promise((resolve) => {
      const server = net.createServer();
      server.once("error", () => resolve(false));
      server.once("listening", () => {
        server.close(() => resolve(true));
      });
      server.listen(port, "127.0.0.1");
    });
    if (available) return port;
  }
  throw new Error(`No available port found from ${start}`);
}

async function waitForHttp(url, timeoutMs = 20_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Server is still starting.
    }
    await sleep(250);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function startProcess(command, args, options) {
  const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"], ...options });
  let output = "";
  child.stdout.on("data", (chunk) => {
    output += chunk.toString();
  });
  child.stderr.on("data", (chunk) => {
    output += chunk.toString();
  });
  child.output = () => output;
  return child;
}

async function stopProcess(child) {
  if (!child || child.exitCode !== null) return;
  child.kill("SIGTERM");
  await Promise.race([
    new Promise((resolve) => child.once("exit", resolve)),
    sleep(2_000).then(() => {
      if (child.exitCode === null) child.kill("SIGKILL");
    }),
  ]);
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.handlers = new Map();
    this.ws = null;
  }

  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    this.ws.addEventListener("message", (event) => this.handleMessage(event.data));
  }

  handleMessage(data) {
    const message = JSON.parse(data);
    if (message.id && this.pending.has(message.id)) {
      const { resolve, reject } = this.pending.get(message.id);
      this.pending.delete(message.id);
      if (message.error) reject(new Error(`${message.error.message}: ${message.error.data || ""}`));
      else resolve(message.result || {});
      return;
    }
    if (message.method && this.handlers.has(message.method)) {
      this.handlers.get(message.method).forEach((handler) => handler(message.params || {}));
    }
  }

  on(method, handler) {
    const handlers = this.handlers.get(method) || [];
    handlers.push(handler);
    this.handlers.set(method, handlers);
  }

  send(method, params = {}) {
    const id = this.nextId;
    this.nextId += 1;
    const payload = JSON.stringify({ id, method, params });
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(payload);
    });
  }

  close() {
    this.ws?.close();
  }
}

async function createCdpClient(debugPort) {
  const response = await fetch(`http://127.0.0.1:${debugPort}/json/new`, { method: "PUT" });
  if (!response.ok) throw new Error(`Could not create Chrome tab: HTTP ${response.status}`);
  const target = await response.json();
  const client = new CDPClient(target.webSocketDebuggerUrl);
  await client.connect();
  return client;
}

async function evaluate(client, expression, options = {}) {
  const result = await client.send("Runtime.evaluate", {
    expression,
    awaitPromise: Boolean(options.awaitPromise),
    returnByValue: true,
  });
  if (result.exceptionDetails) {
    const detail = result.exceptionDetails.exception?.description || result.exceptionDetails.text;
    throw new Error(`Runtime evaluation failed: ${detail}`);
  }
  return result.result?.value;
}

async function waitForExpression(client, expression, timeoutMs = 20_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const value = await evaluate(client, expression).catch(() => false);
    if (value) return value;
    await sleep(200);
  }
  throw new Error(`Timed out waiting for expression: ${expression}`);
}

function averageMovement(before, after) {
  const afterByKey = new Map(after.map((item) => [item.key, item]));
  const deltas = before
    .map((item) => {
      const match = afterByKey.get(item.key);
      if (!match) return null;
      return Math.hypot(match.x - item.x, match.y - item.y);
    })
    .filter((value) => typeof value === "number");
  if (!deltas.length) return 0;
  return deltas.reduce((sum, value) => sum + value, 0) / deltas.length;
}

async function hotspotPositions(client) {
  return evaluate(
    client,
    `Array.from(document.querySelectorAll('.music-world-hotspot')).map((button) => {
      const rect = button.getBoundingClientRect();
      return {
        key: button.getAttribute('aria-label') || button.textContent.trim(),
        x: Number(rect.left.toFixed(2)),
        y: Number(rect.top.toFixed(2)),
        width: Number(rect.width.toFixed(2)),
        height: Number(rect.height.toFixed(2))
      };
    }).filter((item) => item.width > 0 && item.height > 0)`,
  );
}

async function clickSelector(client, selector) {
  const rect = await evaluate(
    client,
    `(() => {
      const element = document.querySelector(${JSON.stringify(selector)});
      const rect = element?.getBoundingClientRect();
      if (!rect) return null;
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        width: rect.width,
        height: rect.height
      };
    })()`,
  );
  assert(rect?.width > 0 && rect?.height > 0, `Could not click missing or hidden selector: ${selector}`);
  await client.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: rect.x, y: rect.y });
  await client.send("Input.dispatchMouseEvent", { type: "mousePressed", x: rect.x, y: rect.y, button: "left", buttons: 1, clickCount: 1 });
  await client.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: rect.x, y: rect.y, button: "left", buttons: 0, clickCount: 1 });
}

async function dispatchKey(client, key) {
  await evaluate(
    client,
    `window.dispatchEvent(new KeyboardEvent('keydown', {
      key: ${JSON.stringify(key)},
      bubbles: true,
      cancelable: true
    }))`,
  );
  await sleep(220);
}

async function directCanvasClickTarget(client, targetId) {
  const result = await evaluate(
    client,
    `(() => {
      const canvas = document.querySelector('canvas.music-world-canvas');
      const hotspot = Array.from(document.querySelectorAll('.music-world-hotspot')).find(
        (button) => button.dataset.targetId === ${JSON.stringify(targetId)}
      );
      const rect = canvas?.getBoundingClientRect();
      if (!canvas || !rect || !hotspot) {
        return { ok: false, reason: 'missing canvas or target hotspot', targetId: ${JSON.stringify(targetId)} };
      }
      const centerX = Number(hotspot.dataset.centerX);
      const centerY = Number(hotspot.dataset.centerY);
      if (!Number.isFinite(centerX) || !Number.isFinite(centerY)) {
        return { ok: false, reason: 'invalid projected hitbox center', targetId: ${JSON.stringify(targetId)}, centerX, centerY };
      }
      const x = rect.left + (centerX / 100) * rect.width;
      const y = rect.top + (centerY / 100) * rect.height;
      canvas.dataset.directSelectTarget = '';
      const pointerBase = {
        bubbles: true,
        cancelable: true,
        clientX: x,
        clientY: y,
        pointerId: 711,
        pointerType: 'mouse',
        isPrimary: true,
        button: 0,
      };
      canvas.dispatchEvent(new PointerEvent('pointermove', { ...pointerBase, buttons: 0 }));
      canvas.dispatchEvent(new PointerEvent('pointerdown', { ...pointerBase, buttons: 1 }));
      canvas.dispatchEvent(new PointerEvent('pointerup', { ...pointerBase, buttons: 0 }));
      canvas.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }));
	      return {
	        ok: true,
	        targetId: ${JSON.stringify(targetId)},
	        x: Number(x.toFixed(2)),
	        y: Number(y.toFixed(2)),
	        centerX,
	        centerY,
	        centerVisible: hotspot.dataset.centerVisible,
	        directSelectTarget: canvas.dataset.directSelectTarget || '',
	        hoverTarget: canvas.dataset.hoverTarget || '',
	        hoverResponse: canvas.dataset.hoverResponse || '',
	        hoverResponseTarget: canvas.dataset.hoverResponseTarget || '',
	        hoverResponseMode: canvas.dataset.hoverResponseMode || '',
        cameraBookmark: canvas.dataset.cameraBookmark || '',
        closeUpActive: canvas.dataset.closeUpActive || '',
        entranceReady: canvas.dataset.entranceReady || '',
        placeholderArtLoaded: canvas.dataset.placeholderArtLoaded || '',
        strongInteractionTarget: canvas.dataset.strongInteractionTarget || '',
        interactionPhase: canvas.dataset.interactionPhase || '',
        shotProgress: canvas.dataset.shotProgress || '',
        shotTarget: canvas.dataset.shotTarget || '',
        strongChoreography: canvas.dataset.strongChoreography || '',
        albumPulloutDepth: canvas.dataset.albumPulloutDepth || '',
        albumInspectionPhase: canvas.dataset.albumInspectionPhase || '',
        albumLabelReveal: canvas.dataset.albumLabelReveal || '',
        cabinetDrawerDepth: canvas.dataset.cabinetDrawerDepth || '',
        skyParallaxDepth: canvas.dataset.skyParallaxDepth || '',
        deepInspection: canvas.dataset.deepInspection || '',
        deepInspectionTarget: canvas.dataset.deepInspectionTarget || '',
        deepInspectionMode: canvas.dataset.deepInspectionMode || '',
        deepMeasurement: canvas.dataset.deepMeasurement || '',
        deepMeasurementTarget: canvas.dataset.deepMeasurementTarget || '',
        deepMeasurementMode: canvas.dataset.deepMeasurementMode || '',
        reactionTarget: canvas.dataset.reactionTarget || '',
        reactionMode: canvas.dataset.reactionMode || ''
	      };
	    })()`,
	  );
  assert(result.ok, `Direct canvas click setup failed: ${JSON.stringify(result)}`);
  assert(result.centerVisible === "true", `Direct canvas target center is not visible: ${JSON.stringify(result)}`);
  await sleep(targetId.startsWith("album:") ? 760 : 220);
  const selected = await evaluate(
    client,
    `(() => ({
	      selected: document.querySelector('.music-world-page')?.dataset.selected || '',
	      title: document.querySelector('.music-world-object-card h2')?.textContent.trim() || '',
	      directSelectTarget: document.querySelector('canvas.music-world-canvas')?.dataset.directSelectTarget || '',
	      hoverTarget: document.querySelector('canvas.music-world-canvas')?.dataset.hoverTarget || '',
	      hoverResponse: document.querySelector('canvas.music-world-canvas')?.dataset.hoverResponse || '',
	      hoverResponseTarget: document.querySelector('canvas.music-world-canvas')?.dataset.hoverResponseTarget || '',
	      hoverResponseMode: document.querySelector('canvas.music-world-canvas')?.dataset.hoverResponseMode || '',
	      cameraBookmark: document.querySelector('canvas.music-world-canvas')?.dataset.cameraBookmark || '',
	      closeUpActive: document.querySelector('canvas.music-world-canvas')?.dataset.closeUpActive || '',
	      entranceReady: document.querySelector('canvas.music-world-canvas')?.dataset.entranceReady || '',
	      placeholderArtLoaded: document.querySelector('canvas.music-world-canvas')?.dataset.placeholderArtLoaded || '',
	      strongInteractionTarget: document.querySelector('canvas.music-world-canvas')?.dataset.strongInteractionTarget || '',
	      interactionPhase: document.querySelector('canvas.music-world-canvas')?.dataset.interactionPhase || '',
	      shotProgress: document.querySelector('canvas.music-world-canvas')?.dataset.shotProgress || '',
	      shotTarget: document.querySelector('canvas.music-world-canvas')?.dataset.shotTarget || '',
	      strongChoreography: document.querySelector('canvas.music-world-canvas')?.dataset.strongChoreography || '',
		      albumPulloutDepth: document.querySelector('canvas.music-world-canvas')?.dataset.albumPulloutDepth || '',
		      albumInspectionPhase: document.querySelector('canvas.music-world-canvas')?.dataset.albumInspectionPhase || '',
		      albumLabelReveal: document.querySelector('canvas.music-world-canvas')?.dataset.albumLabelReveal || '',
		      cabinetDrawerDepth: document.querySelector('canvas.music-world-canvas')?.dataset.cabinetDrawerDepth || '',
	      skyParallaxDepth: document.querySelector('canvas.music-world-canvas')?.dataset.skyParallaxDepth || '',
	      deepInspection: document.querySelector('canvas.music-world-canvas')?.dataset.deepInspection || '',
	      deepInspectionTarget: document.querySelector('canvas.music-world-canvas')?.dataset.deepInspectionTarget || '',
	      deepInspectionMode: document.querySelector('canvas.music-world-canvas')?.dataset.deepInspectionMode || '',
	      deepMeasurement: document.querySelector('canvas.music-world-canvas')?.dataset.deepMeasurement || '',
	      deepMeasurementTarget: document.querySelector('canvas.music-world-canvas')?.dataset.deepMeasurementTarget || '',
	      deepMeasurementMode: document.querySelector('canvas.music-world-canvas')?.dataset.deepMeasurementMode || '',
	      pageDeepInspection: document.querySelector('.music-world-page')?.dataset.deepInspection || '',
	      reactionTarget: document.querySelector('canvas.music-world-canvas')?.dataset.reactionTarget || '',
	      reactionMode: document.querySelector('canvas.music-world-canvas')?.dataset.reactionMode || '',
	      surfaceMotion: document.querySelector('canvas.music-world-canvas')?.dataset.surfaceMotion || '',
	      surfaceMotionTarget: document.querySelector('canvas.music-world-canvas')?.dataset.surfaceMotionTarget || '',
	      surfaceMotionMode: document.querySelector('canvas.music-world-canvas')?.dataset.surfaceMotionMode || '',
	      objectMotion: document.querySelector('canvas.music-world-canvas')?.dataset.objectMotion || '',
	      objectMotionTarget: document.querySelector('canvas.music-world-canvas')?.dataset.objectMotionTarget || '',
	      objectMotionMode: document.querySelector('canvas.music-world-canvas')?.dataset.objectMotionMode || '',
	      detailMarker: document.querySelector('canvas.music-world-canvas')?.dataset.detailMarker || '',
	      detailMarkerTarget: document.querySelector('canvas.music-world-canvas')?.dataset.detailMarkerTarget || '',
	      detailMarkerMode: document.querySelector('canvas.music-world-canvas')?.dataset.detailMarkerMode || '',
	      objectDetail: document.querySelector('canvas.music-world-canvas')?.dataset.objectDetail || '',
	      objectDetailTarget: document.querySelector('canvas.music-world-canvas')?.dataset.objectDetailTarget || '',
	      objectDetailMode: document.querySelector('canvas.music-world-canvas')?.dataset.objectDetailMode || ''
	    }))()`,
	  );
  return { ...result, selected };
}

async function directCanvasHoverTarget(client, targetId) {
  const result = await evaluate(
    client,
    `(() => {
      const canvas = document.querySelector('canvas.music-world-canvas');
      const hotspot = Array.from(document.querySelectorAll('.music-world-hotspot')).find(
        (button) => button.dataset.targetId === ${JSON.stringify(targetId)}
      );
      const rect = canvas?.getBoundingClientRect();
      if (!canvas || !rect || !hotspot) {
        return { ok: false, reason: 'missing canvas or target hotspot', targetId: ${JSON.stringify(targetId)} };
      }
      const centerX = Number(hotspot.dataset.centerX);
      const centerY = Number(hotspot.dataset.centerY);
      if (!Number.isFinite(centerX) || !Number.isFinite(centerY)) {
        return { ok: false, reason: 'invalid projected hitbox center', targetId: ${JSON.stringify(targetId)}, centerX, centerY };
      }
      const x = rect.left + (centerX / 100) * rect.width;
      const y = rect.top + (centerY / 100) * rect.height;
      const pointerBase = {
        bubbles: true,
        cancelable: true,
        clientX: x,
        clientY: y,
        pointerId: 712,
        pointerType: 'mouse',
        isPrimary: true,
        button: 0,
      };
      canvas.dispatchEvent(new PointerEvent('pointermove', { ...pointerBase, buttons: 0 }));
      return {
        ok: true,
        targetId: ${JSON.stringify(targetId)},
        x: Number(x.toFixed(2)),
        y: Number(y.toFixed(2)),
        centerX,
        centerY,
        centerVisible: hotspot.dataset.centerVisible
      };
    })()`,
  );
  assert(result.ok, `Direct canvas hover setup failed: ${JSON.stringify(result)}`);
  assert(result.centerVisible === "true", `Direct canvas hover target center is not visible: ${JSON.stringify(result)}`);
  await sleep(180);
  const hover = await evaluate(
    client,
    `(() => ({
      hoverTarget: document.querySelector('canvas.music-world-canvas')?.dataset.hoverTarget || '',
      hoverResponse: document.querySelector('canvas.music-world-canvas')?.dataset.hoverResponse || '',
      hoverResponseTarget: document.querySelector('canvas.music-world-canvas')?.dataset.hoverResponseTarget || '',
      hoverResponseMode: document.querySelector('canvas.music-world-canvas')?.dataset.hoverResponseMode || '',
      reactionTarget: document.querySelector('canvas.music-world-canvas')?.dataset.reactionTarget || '',
      reactionMode: document.querySelector('canvas.music-world-canvas')?.dataset.reactionMode || ''
    }))()`,
  );
  return { ...result, hover };
}

async function selectKeyboardTargetById(client, targetId, orderedTargetIds) {
  const targetIndex = orderedTargetIds.indexOf(targetId);
  assert(targetIndex >= 0, `Unknown keyboard target: ${targetId}`);
  await dispatchKey(client, "Home");
  for (let index = 0; index < targetIndex; index += 1) {
    await dispatchKey(client, "ArrowRight");
  }
  await waitForExpression(
    client,
    `document.querySelector('.music-world-page')?.dataset.keyboardTarget === ${JSON.stringify(targetId)}`,
    4_000,
  );
  await waitForExpression(
    client,
    `(() => {
      const hotspot = Array.from(document.querySelectorAll('.music-world-hotspot')).find((button) =>
        button.dataset.targetId === ${JSON.stringify(targetId)}
      );
      return Boolean(
        hotspot &&
          hotspot.dataset.centerVisible === 'true' &&
          Number.isFinite(Number(hotspot.dataset.centerX)) &&
          Number.isFinite(Number(hotspot.dataset.centerY))
      );
    })()`,
    4_000,
  );
  await sleep(120);
  return evaluate(
    client,
    `(() => ({
      ok: true,
      targetId: ${JSON.stringify(targetId)},
      title: document.querySelector('.music-world-object-card h2')?.textContent.trim() || ''
    }))()`,
  );
}

async function waitForMusicReady(client) {
  try {
    await waitForExpression(client, "Boolean(document.querySelector('.music-world-page.is-ready canvas'))", 30_000);
  } catch (error) {
    const diagnostic = await evaluate(
      client,
      `(() => ({
        href: location.href,
        bodyText: document.body?.innerText?.slice(0, 500) || '',
        hasRoot: Boolean(document.querySelector('#root')),
        hasMusicPage: Boolean(document.querySelector('.music-world-page')),
        className: document.querySelector('.music-world-page')?.className || '',
        hasCanvas: Boolean(document.querySelector('canvas')),
        loader: document.querySelector('.music-world-loader')?.textContent?.trim() || '',
        scriptCount: document.scripts.length
      }))()`,
    ).catch((diagnosticError) => ({ diagnosticError: diagnosticError.message }));
    throw new Error(`${error.message}; diagnostic=${JSON.stringify(diagnostic)}`);
  }
  await sleep(1_600);
}

async function assertEntrancePoster(client) {
  await waitForExpression(client, "Boolean(document.querySelector('.music-world-loader'))", 5_000);
  const poster = await evaluate(
    client,
    `(() => {
      const loader = document.querySelector('.music-world-loader');
      const copy = loader?.querySelector('.music-world-loader-copy');
      const rect = loader?.getBoundingClientRect();
      const style = loader ? getComputedStyle(loader) : null;
      const copyStyle = copy ? getComputedStyle(copy) : null;
      const copyRect = copy?.getBoundingClientRect();
      const beforeStyle = loader ? getComputedStyle(loader, '::before') : null;
      const afterStyle = loader ? getComputedStyle(loader, '::after') : null;
      return {
        exists: Boolean(loader),
        visible: Boolean(rect && rect.width > 0 && rect.height > 0 && style?.visibility !== 'hidden' && Number(style?.opacity || 0) > 0.01),
        text: loader?.textContent?.replace(/\\s+/g, ' ').trim() || '',
        hasCopy: Boolean(copy),
        copyVisible: Boolean(copyRect && copyStyle?.display !== 'none' && copyStyle?.visibility !== 'hidden' && Number(copyStyle?.opacity || 1) > 0.02 && copyRect.width > 1 && copyRect.height > 1),
        backgroundImage: style?.backgroundImage || '',
        cabinetFrame: beforeStyle?.content || '',
        cabinetBorder: beforeStyle?.borderTopWidth || '',
        floorReflection: afterStyle?.content || ''
      };
    })()`,
  );
  assert(poster.exists && poster.visible, `Entrance poster was not visible before ready: ${JSON.stringify(poster)}`);
  assert(
    poster.hasCopy && !poster.copyVisible,
    `Entrance poster copy should exist for accessibility but not be visually rendered: ${JSON.stringify(poster)}`,
  );
  assert(
    poster.backgroundImage.includes("radial-gradient") &&
      poster.cabinetFrame !== "none" &&
      poster.cabinetBorder !== "0px" &&
      poster.floorReflection !== "none",
    `Entrance poster is missing cinematic cabinet/floor treatment: ${JSON.stringify(poster)}`,
  );
}

async function dispatchDrag(client) {
  const result = await evaluate(
    client,
    `(() => {
      const canvas = document.querySelector('canvas.music-world-canvas');
      const rect = canvas?.getBoundingClientRect();
      if (!canvas || !rect) return { ok: false, reason: 'missing canvas' };
      const startX = rect.left + rect.width * 0.46;
      const startY = rect.top + rect.height * 0.48;
      const pointerBase = {
        bubbles: true,
        cancelable: true,
        pointerId: 713,
        pointerType: 'mouse',
        isPrimary: true,
        button: 0,
      };
      canvas.dispatchEvent(new PointerEvent('pointermove', { ...pointerBase, clientX: startX, clientY: startY, buttons: 0 }));
      canvas.dispatchEvent(new PointerEvent('pointerdown', { ...pointerBase, clientX: startX, clientY: startY, buttons: 1 }));
      for (let index = 1; index <= 10; index += 1) {
        canvas.dispatchEvent(
          new PointerEvent('pointermove', {
            ...pointerBase,
            clientX: startX + index * 18,
            clientY: startY - index * 8,
            buttons: 1,
          }),
        );
      }
      canvas.dispatchEvent(
        new PointerEvent('pointerup', {
          ...pointerBase,
          clientX: startX + 180,
          clientY: startY - 80,
          buttons: 0,
        }),
      );
      return { ok: true };
    })()`,
  );
  assert(result.ok, `Could not dispatch canvas drag: ${JSON.stringify(result)}`);
}

async function run() {
  assert(existsSync(path.join(ROOT, "dist", "index.html")), "Missing prototype/dist/index.html. Run npm run build before runtime QA.");
  assert(existsSync(CHROME_PATH), `Chrome executable not found at ${CHROME_PATH}. Set CHROME_PATH to override.`);
  await mkdir(TMP_DIR, { recursive: true });

  const previewPort = await findFreePort(4176);
  const debugPort = await findFreePort(9222);
  const previewUrl = `http://127.0.0.1:${previewPort}`;
  const viteBin = path.join(ROOT, "node_modules", "vite", "bin", "vite.js");
  assert(existsSync(viteBin), "Missing local Vite install. Run npm install in prototype/.");

  const preview = startProcess(process.execPath, [viteBin, "preview", "--host", "127.0.0.1", "--port", String(previewPort), "--strictPort"], {
    cwd: ROOT,
  });
  const userDataDir = path.join(TMP_DIR, `.chrome-music-runtime-${Date.now()}`);
  const chrome = startProcess(
    CHROME_PATH,
    [
      "--headless=new",
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${userDataDir}`,
      "--enable-webgl",
      "--ignore-gpu-blocklist",
      "--hide-scrollbars",
      "--mute-audio",
      "--no-first-run",
      "--no-default-browser-check",
      "about:blank",
    ],
    { cwd: ROOT },
  );

  const requestUrls = [];
  const badResponses = [];
  const loadingFailures = [];
  const consoleErrors = [];
  const consoleWarnings = [];
  const exceptions = [];
  const slotArtFixture = {
    enabled: INJECT_SLOT_ART_FIXTURE,
    manifestIntercepted: false,
    errors: [],
    runtime: null,
  };
  let client;

  try {
    await waitForHttp(previewUrl);
    await waitForHttp(`http://127.0.0.1:${debugPort}/json/version`);

    client = await createCdpClient(debugPort);
    client.on("Network.requestWillBeSent", (params) => requestUrls.push(params.request?.url || ""));
    client.on("Network.responseReceived", (params) => {
      const status = params.response?.status || 0;
      if (status >= 400) badResponses.push({ status, url: params.response?.url });
    });
    client.on("Network.loadingFailed", (params) => loadingFailures.push({ errorText: params.errorText, url: params.requestId }));
    client.on("Runtime.consoleAPICalled", (params) => {
      const text = (params.args || []).map((arg) => arg.value || arg.description || "").join(" ");
      if (params.type === "error") consoleErrors.push(text);
      if (params.type === "warning") consoleWarnings.push(text);
    });
    client.on("Runtime.exceptionThrown", (params) => exceptions.push(params.exceptionDetails?.exception?.description || params.exceptionDetails?.text || "Unknown exception"));
    if (INJECT_SLOT_ART_FIXTURE) {
      client.on("Fetch.requestPaused", (params) => {
        const url = params.request?.url || "";
        if (!url.includes("/assets/music-slots/manifest.json")) {
          client.send("Fetch.continueRequest", { requestId: params.requestId }).catch((error) => slotArtFixture.errors.push(error.message));
          return;
        }
        slotArtFixture.manifestIntercepted = true;
        client
          .send("Fetch.fulfillRequest", {
            requestId: params.requestId,
            responseCode: 200,
            responseHeaders: [
              { name: "Content-Type", value: "application/json; charset=utf-8" },
              { name: "Cache-Control", value: "no-store" },
            ],
            body: Buffer.from(JSON.stringify(SLOT_ART_FIXTURE_MANIFEST)).toString("base64"),
          })
          .catch((error) => slotArtFixture.errors.push(error.message));
      });
      await client.send("Fetch.enable", {
        patterns: [{ urlPattern: "*assets/music-slots/manifest.json*", requestStage: "Request" }],
      });
    }

    await client.send("Network.enable");
    await client.send("Page.enable");
    await client.send("Runtime.enable");
    await client.send("Log.enable");
    await client.send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 1024,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const homepageMusicSelector = ".darkroom-spatial-object-music, .darkroom-channel-hotspot-music, .target-music";
    await client.send("Page.navigate", { url: previewUrl });
    await waitForExpression(client, `Boolean(document.querySelector(${JSON.stringify(homepageMusicSelector)}))`, 20_000);
    const homeState = await evaluate(
      client,
      `(() => ({
        path: location.pathname,
        homeSurface: document.querySelector('.darkroom-preview-page') ? 'darkroom-stage' : document.querySelector('.app-shell') ? 'object-index' : '',
        musicTarget: document.querySelector(${JSON.stringify(homepageMusicSelector)})?.getAttribute('aria-label') || '',
        targetCount: document.querySelectorAll('.darkroom-spatial-object, .darkroom-channel-hotspot, .object-target').length
      }))()`,
    );
    assert(homeState.path === "/", `Expected homepage path before Music click, got ${homeState.path}`);
    assert(homeState.musicTarget.toLowerCase().includes("music"), `Homepage Music target missing: ${JSON.stringify(homeState)}`);
    await clickSelector(client, homepageMusicSelector);
    await waitForExpression(
      client,
      "location.pathname === '/music' || Boolean(document.querySelector('.darkroom-channel-panel .darkroom-panel-action'))",
      10_000,
    );
    const needsMusicPanelEnter = await evaluate(client, "location.pathname !== '/music'");
    if (needsMusicPanelEnter) {
      await clickSelector(client, ".darkroom-channel-panel .darkroom-panel-action");
    }
    await waitForExpression(client, "location.pathname === '/music'", 10_000);
    await assertEntrancePoster(client);
    await waitForMusicReady(client).catch((error) => {
      throw new Error(
        `${error.message}; consoleErrors=${JSON.stringify(consoleErrors)}; exceptions=${JSON.stringify(exceptions)}; loadingFailures=${JSON.stringify(loadingFailures)}; requestTail=${JSON.stringify(requestUrls.slice(-12))}; preview=${preview.output().slice(-800)}; chrome=${chrome.output().slice(-800)}`,
      );
    });

    const pageState = await evaluate(
      client,
      `(() => {
        const canvas = document.querySelector('canvas');
        const loader = document.querySelector('.music-world-loader');
        const rect = canvas?.getBoundingClientRect();
        const loaderStyle = loader ? getComputedStyle(loader) : null;
        return {
          path: location.pathname,
          ready: document.querySelector('.music-world-page')?.classList.contains('is-ready') || false,
          selected: document.querySelector('.music-world-page')?.dataset.selected || 'false',
          canvas: rect ? { width: Math.round(rect.width), height: Math.round(rect.height) } : null,
	          canvasDataset: canvas ? {
	            cameraBookmark: canvas.dataset.cameraBookmark || '',
	            entranceReady: canvas.dataset.entranceReady || '',
	            skyAssetLoaded: canvas.dataset.skyAssetLoaded || '',
	            visibleTextSuppressed: canvas.dataset.visibleTextSuppressed || '',
	            closeUpActive: canvas.dataset.closeUpActive || '',
	            windowFrameRestored: canvas.dataset.windowFrameRestored || '',
	            graphicPlaqueOnly: canvas.dataset.graphicPlaqueOnly || '',
	            skyTone: canvas.dataset.skyTone || '',
	            galleryMaterialPass: canvas.dataset.galleryMaterialPass || '',
	            placeholderHierarchy: canvas.dataset.placeholderHierarchy || '',
	            prototypeOverlay: canvas.dataset.prototypeOverlay || '',
	            closeupLanguage: canvas.dataset.closeupLanguage || '',
	            roomReadabilityPass: canvas.dataset.roomReadabilityPass || '',
	            windowScale: canvas.dataset.windowScale || '',
	            mascotPresence: canvas.dataset.mascotPresence || '',
	            compositionPass: canvas.dataset.compositionPass || '',
	            defaultComposition: canvas.dataset.defaultComposition || '',
	            mascotAnchor: canvas.dataset.mascotAnchor || '',
	            windowRole: canvas.dataset.windowRole || '',
	          placeholderArtLoaded: canvas.dataset.placeholderArtLoaded || '',
          interactionPhase: canvas.dataset.interactionPhase || '',
          shotProgress: canvas.dataset.shotProgress || '',
          shotTarget: canvas.dataset.shotTarget || '',
          strongChoreography: canvas.dataset.strongChoreography || '',
          albumPulloutDepth: canvas.dataset.albumPulloutDepth || '',
          albumInspectionPhase: canvas.dataset.albumInspectionPhase || '',
          albumLabelReveal: canvas.dataset.albumLabelReveal || '',
          cabinetDrawerDepth: canvas.dataset.cabinetDrawerDepth || '',
          skyParallaxDepth: canvas.dataset.skyParallaxDepth || '',
          slotArtLoaded: canvas.dataset.slotArtLoaded || ''
        } : null,
          loaderHidden: Boolean(loader && loaderStyle?.visibility === 'hidden' && Number(loaderStyle?.opacity || 0) < 0.02),
          bottomLinkCount: document.querySelectorAll('.music-world-rail button, .music-world-rail a').length,
	          bottomRailPresent: Boolean(document.querySelector('.music-world-rail')),
	          hotspotCount: document.querySelectorAll('.music-world-hotspot').length,
	          visibleTextContainers: Array.from(document.querySelectorAll('.music-world-header > div:not(.music-world-graphic-plaque), .music-world-object-card, .music-world-hotspot b, .music-world-loader-copy, .music-world-back-label')).filter((element) => {
	            const style = getComputedStyle(element);
	            const rect = element.getBoundingClientRect();
	            return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity || 1) > 0.02 && rect.width > 1 && rect.height > 1;
	          }).length,
	          title: document.querySelector('.music-world-object-card h2')?.textContent.trim() || ''
	        };
	      })()`,
    );
    assert(pageState.path === "/music", `Expected /music path, got ${pageState.path}`);
    assert(pageState.ready, "Music world did not reach ready state");
    assert(pageState.canvas?.width === 1440 && pageState.canvas?.height === 1024, `Unexpected canvas size: ${JSON.stringify(pageState.canvas)}`);
    assert(pageState.loaderHidden, `Music loader did not hide after ready: ${JSON.stringify(pageState)}`);
	    assert(pageState.canvasDataset?.cameraBookmark === "wide-cabinet", `Expected default wide-cabinet bookmark: ${JSON.stringify(pageState)}`);
	    assert(pageState.canvasDataset?.closeUpActive === "false", `Expected default close-up state to be false: ${JSON.stringify(pageState)}`);
	    assert(pageState.canvasDataset?.entranceReady === "true", `Canvas did not expose entrance ready state: ${JSON.stringify(pageState)}`);
	    assert(pageState.canvasDataset?.skyAssetLoaded === "true", `Sky texture asset did not load from local PNG: ${JSON.stringify(pageState)}`);
	    assert(pageState.canvasDataset?.visibleTextSuppressed === "true", `Canvas did not expose suppressed text state: ${JSON.stringify(pageState)}`);
	    assert(pageState.canvasDataset?.windowFrameRestored === "true", `Canvas did not expose restored window frame state: ${JSON.stringify(pageState)}`);
	    assert(pageState.canvasDataset?.graphicPlaqueOnly === "true", `Canvas did not expose graphic-only plaque state: ${JSON.stringify(pageState)}`);
	    assert(pageState.canvasDataset?.skyTone === "deep-purple", `Canvas did not expose deep purple sky tone: ${JSON.stringify(pageState)}`);
	    assert(pageState.canvasDataset?.galleryMaterialPass === "8", `Canvas did not expose gallery material pass: ${JSON.stringify(pageState)}`);
	    assert(pageState.canvasDataset?.placeholderHierarchy === "hero-secondary-background", `Canvas did not expose placeholder hierarchy: ${JSON.stringify(pageState)}`);
	    assert(pageState.canvasDataset?.prototypeOverlay === "suppressed", `Canvas did not expose suppressed prototype overlay: ${JSON.stringify(pageState)}`);
	    assert(pageState.canvasDataset?.closeupLanguage === "camera-material-motion", `Canvas did not expose camera-material closeup language: ${JSON.stringify(pageState)}`);
	    assert(pageState.canvasDataset?.roomReadabilityPass === "8", `Canvas did not expose room readability pass: ${JSON.stringify(pageState)}`);
	    assert(pageState.canvasDataset?.windowScale === "full-height-left", `Canvas did not expose full-height left window scale: ${JSON.stringify(pageState)}`);
	    assert(pageState.canvasDataset?.mascotPresence === "featured-cameo", `Canvas did not expose featured mascot presence: ${JSON.stringify(pageState)}`);
	    assert(pageState.canvasDataset?.compositionPass === "8", `Canvas did not expose Pass 8 composition state: ${JSON.stringify(pageState)}`);
	    assert(pageState.canvasDataset?.defaultComposition === "split-sky-gallery", `Canvas did not expose split sky-gallery composition: ${JSON.stringify(pageState)}`);
	    assert(pageState.canvasDataset?.mascotAnchor === "left-sky-flight", `Canvas did not expose left sky mascot anchor: ${JSON.stringify(pageState)}`);
	    assert(pageState.canvasDataset?.windowRole === "left-architectural-aperture", `Canvas did not expose left architectural aperture role: ${JSON.stringify(pageState)}`);
	    assert(pageState.visibleTextContainers === 0, `Expected no visible music UI text containers: ${JSON.stringify(pageState)}`);
    assert(pageState.canvasDataset?.placeholderArtLoaded === "9", `Expected nine runtime archive placeholders: ${JSON.stringify(pageState)}`);
    assert(pageState.canvasDataset?.interactionPhase === "idle", `Expected idle interaction phase before selection: ${JSON.stringify(pageState)}`);
    assert(
      pageState.canvasDataset?.strongChoreography === "" &&
        pageState.canvasDataset?.albumPulloutDepth === "0" &&
        pageState.canvasDataset?.albumInspectionPhase === "idle" &&
        pageState.canvasDataset?.albumLabelReveal === "0" &&
        pageState.canvasDataset?.cabinetDrawerDepth === "0" &&
        pageState.canvasDataset?.skyParallaxDepth === "0",
      `Expected no strong choreography before selection: ${JSON.stringify(pageState)}`,
    );
	    assert(pageState.bottomLinkCount === 0 && !pageState.bottomRailPresent, `Expected no bottom rail links, got ${JSON.stringify(pageState)}`);
	    assert(requestUrls.some((url) => url.includes(`music-sky-cabinet-v1.glb?rev=${EXPECTED_GLB_REV}`)), `Expected GLB rev ${EXPECTED_GLB_REV} was not requested`);
	    assert(requestUrls.some((url) => url.includes("/assets/music-sky-pink-twilight-v1.png")), "Local pink twilight sky texture was not requested");
	    assert(requestUrls.some((url) => url.includes("/assets/music-slots/manifest.json")), "Music slot manifest was not requested");
    const defaultScreenshot = await client.send("Page.captureScreenshot", { format: "png", fromSurface: true });
    const defaultScreenshotPath = path.join(TMP_DIR, `music-runtime-qa${QA_FILE_SUFFIX}-default-1440x1024.png`);
    await writeFile(defaultScreenshotPath, Buffer.from(defaultScreenshot.data, "base64"));
    if (INJECT_SLOT_ART_FIXTURE) {
      assert(slotArtFixture.manifestIntercepted, "Slot art fixture manifest was not intercepted");
      slotArtFixture.runtime = await waitForExpression(
        client,
        `(() => {
          const canvas = document.querySelector('canvas.music-world-canvas');
          if (!canvas) return false;
          let fit = [];
          try { fit = JSON.parse(canvas.dataset.slotArtFit || '[]'); } catch { return false; }
          const loaded = Number(canvas.dataset.slotArtLoaded || 0);
          const placeholderArtLoaded = Number(canvas.dataset.placeholderArtLoaded || 0);
          if (loaded < 2 || fit.length < 2 || placeholderArtLoaded < 9) return false;
          return {
            loaded,
            placeholderArtLoaded,
            targets: canvas.dataset.slotArtTargets || '',
            fit
          };
        })()`,
        12_000,
      );
      const albumFit = slotArtFixture.runtime.fit.find((item) => item.slotId === "album-slot-01");
      const posterFit = slotArtFixture.runtime.fit.find((item) => item.slotId === "poster-slot-01");
      assert(albumFit, `Injected album artwork did not reach runtime material: ${JSON.stringify(slotArtFixture.runtime)}`);
      assert(posterFit, `Injected poster artwork did not reach runtime material: ${JSON.stringify(slotArtFixture.runtime)}`);
      assert(slotArtFixture.runtime.placeholderArtLoaded === 9, `Injected art should keep nine generated archive placeholders available: ${JSON.stringify(slotArtFixture.runtime)}`);
      assert(albumFit.targetNames.includes("cabinet_frame_left_slot_art"), `Album slot target mismatch: ${JSON.stringify(albumFit)}`);
      assert(posterFit.targetNames.includes("wall_frame_tall_gold_slot_art"), `Poster slot target mismatch: ${JSON.stringify(posterFit)}`);
      const assertCoverFit = (fit, label) => {
        const displayAspect = Number(fit.displayAspect);
        const imageAspect = Number(fit.imageAspect);
        assert(Number.isFinite(displayAspect) && Number.isFinite(imageAspect), `${label} artwork aspect metadata missing: ${JSON.stringify(fit)}`);
        if (Math.abs(displayAspect - imageAspect) < 0.01) {
          assert(
            fit.cropAxis === "none" &&
              Math.abs(fit.repeatX - 1) < 0.01 &&
              Math.abs(fit.repeatY - 1) < 0.01 &&
              Math.abs(fit.offsetX) < 0.01 &&
              Math.abs(fit.offsetY) < 0.01,
            `${label} artwork equal-aspect cover fitting failed: ${JSON.stringify(fit)}`,
          );
          return;
        }
        if (imageAspect > displayAspect) {
          const expectedRepeatX = displayAspect / imageAspect;
          assert(
            fit.cropAxis === "x" &&
              Math.abs(fit.repeatX - expectedRepeatX) < 0.01 &&
              Math.abs(fit.repeatY - 1) < 0.01 &&
              Math.abs(fit.offsetX - (1 - expectedRepeatX) * 0.5) < 0.01,
            `${label} artwork horizontal cover fitting failed: ${JSON.stringify(fit)}`,
          );
          return;
        }
        const expectedRepeatY = imageAspect / displayAspect;
        assert(
          fit.cropAxis === "y" &&
            Math.abs(fit.repeatX - 1) < 0.01 &&
            Math.abs(fit.repeatY - expectedRepeatY) < 0.01 &&
            Math.abs(fit.offsetY - (1 - expectedRepeatY) * 0.5) < 0.01,
          `${label} artwork vertical cover fitting failed: ${JSON.stringify(fit)}`,
        );
      };
      assertCoverFit(albumFit, "Album");
      assertCoverFit(posterFit, "Poster");
    }

    const hotspots = await hotspotPositions(client);
    assert(hotspots.length >= 8, `Expected at least 8 visible projected hotspots in default view, got ${hotspots.length}`);
    const defaultProjectionState = await evaluate(
      client,
      `(() => {
        const targets = Array.from(document.querySelectorAll('.music-world-hotspot')).map((button) => ({
          targetId: button.dataset.targetId || '',
          centerVisible: button.dataset.centerVisible || '',
          centerX: Number(button.dataset.centerX),
          centerY: Number(button.dataset.centerY)
        }));
        return {
          mascot: targets.find((target) => target.targetId === 'object:mascot') || null,
          skyWindow: targets.find((target) => target.targetId === 'object:sky-window') || null
        };
      })()`,
    );
    assert(
      defaultProjectionState.mascot?.centerVisible === "true" &&
        defaultProjectionState.mascot.centerX > 5 &&
        defaultProjectionState.mascot.centerX < 42 &&
        defaultProjectionState.mascot.centerY > 16 &&
        defaultProjectionState.mascot.centerY < 76,
      `Mascot default projection should read as a visible left-sky flight figure, not an edge-cropped target: ${JSON.stringify(defaultProjectionState)}`,
    );
    const hotspotResult = await evaluate(
      client,
      `(() => {
        const button = document.querySelector('.music-world-hotspot');
        const target = button?.getAttribute('aria-label')?.replace(/^Inspect\\s+/, '') || '';
        const targetId = button?.dataset.targetId || '';
        button?.click();
        return { target, targetId };
      })()`,
    );
    await sleep(180);
    const hotspotSelected = await evaluate(
      client,
      `(() => ({
        target: ${JSON.stringify(hotspotResult.target)},
        targetId: ${JSON.stringify(hotspotResult.targetId)},
        selected: document.querySelector('.music-world-page')?.dataset.selected,
        title: document.querySelector('.music-world-object-card h2')?.textContent.trim() || ''
      }))()`,
    );
    assert(hotspotSelected.selected === "true" && hotspotSelected.title, `Projected hotspot click did not select an object: ${JSON.stringify(hotspotSelected)}`);
    const frameDetailScreenshot = await client.send("Page.captureScreenshot", { format: "png", fromSurface: true });
    const frameDetailScreenshotPath = path.join(TMP_DIR, `music-runtime-qa${QA_FILE_SUFFIX}-frame-detail-1440x1024.png`);
    await writeFile(frameDetailScreenshotPath, Buffer.from(frameDetailScreenshot.data, "base64"));
    await evaluate(client, "document.querySelector('.music-world-hotspot[aria-current=\"true\"]')?.click()");
    await waitForExpression(
      client,
      `document.querySelector('canvas.music-world-canvas')?.dataset.deepInspectionTarget === ${JSON.stringify(hotspotResult.targetId)}`,
      4_000,
    );
    const hotspotRepeatActivation = await evaluate(
      client,
      `(() => ({
        selected: document.querySelector('.music-world-page')?.dataset.selected || '',
        pageDeepInspection: document.querySelector('.music-world-page')?.dataset.deepInspection || '',
        currentHotspotTarget: document.querySelector('.music-world-hotspot[aria-current="true"]')?.dataset.targetId || '',
        canvasDeepInspection: document.querySelector('canvas.music-world-canvas')?.dataset.deepInspection || '',
        canvasDeepInspectionTarget: document.querySelector('canvas.music-world-canvas')?.dataset.deepInspectionTarget || '',
        canvasDeepInspectionMode: document.querySelector('canvas.music-world-canvas')?.dataset.deepInspectionMode || ''
      }))()`,
    );
    assert(
      hotspotRepeatActivation.selected === "true" &&
        hotspotRepeatActivation.pageDeepInspection === "true" &&
        hotspotRepeatActivation.currentHotspotTarget === hotspotResult.targetId &&
        hotspotRepeatActivation.canvasDeepInspection === "true" &&
        hotspotRepeatActivation.canvasDeepInspectionTarget === hotspotResult.targetId &&
        hotspotRepeatActivation.canvasDeepInspectionMode,
      `Repeated projected hotspot click did not enter close inspection: ${JSON.stringify(hotspotRepeatActivation)}`,
    );
    await evaluate(client, "document.querySelector('.music-world-hotspot[aria-current=\"true\"]')?.click()");
    await waitForExpression(
      client,
      `document.querySelector('.music-world-page')?.dataset.deepInspection === 'false' &&
        document.querySelector('canvas.music-world-canvas')?.dataset.deepInspectionTarget === ''`,
      4_000,
    );
    const hotspotRepeatExit = await evaluate(
      client,
      `(() => ({
        selected: document.querySelector('.music-world-page')?.dataset.selected || '',
        pageDeepInspection: document.querySelector('.music-world-page')?.dataset.deepInspection || '',
        canvasDeepInspectionTarget: document.querySelector('canvas.music-world-canvas')?.dataset.deepInspectionTarget || ''
      }))()`,
    );
    assert(
      hotspotRepeatExit.selected === "true" &&
        hotspotRepeatExit.pageDeepInspection === "false" &&
        hotspotRepeatExit.canvasDeepInspectionTarget === "",
      `Repeated projected hotspot click did not exit close inspection: ${JSON.stringify(hotspotRepeatExit)}`,
    );

	    const directCanvasTargets = [
	      ["album:yeezus", "Yeezus", "album-slot", "", "", "album-hover-lift", "album-sleeve-close", "album-close", "album:yeezus"],
	      ["album:die-lit", "Die Lit", "album-slot", "", "", "album-hover-lift", "album-sleeve-close", "album-close", "album:die-lit"],
	      ["album:whole-lotta-red", "Whole Lotta Red", "album-slot", "", "", "album-hover-lift", "album-sleeve-close", "album-close", "album:whole-lotta-red"],
	      ["album:pink-tape", "Pink Tape", "album-slot", "", "", "album-hover-lift", "album-sleeve-close", "album-close", "album:pink-tape"],
	      ["album:luv-is-rage-2", "Luv Is Rage 2", "album-slot", "", "", "album-hover-lift", "album-sleeve-close", "album-close", "album:luv-is-rage-2"],
	      ["album:donda", "Donda", "album-slot", "", "", "album-hover-lift", "album-sleeve-close", "album-close", "album:donda"],
	      ["poster:star-map", "Pink Star Map", "poster-frame", "", "", "poster-hover-peel", "poster-paper-close", "poster-close", "poster:star-map"],
	      ["poster:red-flyer", "Red Night Flyer", "poster-frame", "", "", "poster-hover-peel", "poster-paper-close", "poster-close", "poster:red-flyer"],
	      ["poster:black-field", "Black Field Note", "poster-frame", "", "", "poster-hover-peel", "poster-paper-close", "poster-close", "poster:black-field"],
	      ["object:mascot", "Floating Bear", "floating-mascot", "mascot-flight", "flight-trace-rig", "mascot-hover-float", "mascot-close-read", "mascot-close", "object:mascot"],
	      ["object:cabinet", "Gallery Cabinet", "cabinet-drawers", "drawer-pull", "drawer-index-rig", "cabinet-hover-drawer", "cabinet-drawer-close", "wide-cabinet", "object:cabinet"],
	      ["object:sky-window", "Sky Window", "sky-window", "sky-parallax", "sky-fragment-rig", "sky-hover-parallax", "sky-fragment-close", "sky-cameo", "object:sky-window"],
	    ];
	    const orderedTargetIds = directCanvasTargets.map(([targetId]) => targetId);
	    const directCanvasSelections = [];
	    const directCanvasHovers = [];
	    const directCanvasDeepInspections = [];
	    for (const [targetId, title, reactionMode, objectMotionMode, objectDetailMode, hoverResponseMode, deepInspectionMode, cameraBookmark, strongInteractionTarget] of directCanvasTargets) {
	      await selectKeyboardTargetById(client, targetId, orderedTargetIds);
	      await sleep(260);
	      const hover = await directCanvasHoverTarget(client, targetId);
	      assert(
	        hover.hover.hoverTarget === targetId &&
	          hover.hover.hoverResponse === "true" &&
	          hover.hover.hoverResponseTarget === targetId &&
	          hover.hover.hoverResponseMode === hoverResponseMode,
	        `Direct canvas hover response did not activate for ${title}: ${JSON.stringify(hover)}`,
	      );
	      directCanvasHovers.push(hover);
	      const selection = await directCanvasClickTarget(client, targetId);
	      assert(
	        selection.directSelectTarget === targetId &&
	          selection.selected.selected === "true" &&
	          selection.selected.title === title &&
	          selection.selected.directSelectTarget === targetId &&
	          selection.selected.reactionTarget === targetId &&
	          selection.selected.reactionMode === reactionMode &&
          selection.selected.cameraBookmark === cameraBookmark &&
          selection.selected.strongInteractionTarget === strongInteractionTarget,
	        `Direct canvas object click did not select ${title}: ${JSON.stringify(selection)}`,
	      );
	      if (strongInteractionTarget) {
	        const expectedStrongChoreography = targetId.startsWith("album:")
	          ? "album-edge-pullout"
	          : targetId.startsWith("poster:")
	            ? "poster-close-drift"
	          : {
	              "object:cabinet": "cabinet-staggered-depth",
	              "object:sky-window": "sky-layer-parallax",
	              "object:mascot": "mascot-sky-close",
	            }[targetId];
	        const shouldCloseUp = targetId.startsWith("album:") || targetId.startsWith("poster:") || targetId === "object:mascot";
	        assert(
	          !shouldCloseUp || selection.selected.closeUpActive === "true",
	          `Direct canvas close-up did not activate for ${title}: ${JSON.stringify(selection)}`,
	        );
	        assert(
	          selection.selected.shotTarget === targetId &&
            Number(selection.selected.shotProgress) > 0 &&
            ["cue", "perform", "settle", "settled"].includes(selection.selected.interactionPhase) &&
            selection.selected.strongChoreography === expectedStrongChoreography,
          `Direct canvas strong interaction director did not activate for ${title}: ${JSON.stringify(selection)}`,
        );
        if (targetId.startsWith("album:")) {
          assert(
            Number(selection.selected.albumPulloutDepth) > 0 &&
              ["sleeve-pull", "hold", "label-reveal"].includes(selection.selected.albumInspectionPhase),
            `Album sleeve pull phase did not activate for ${title}: ${JSON.stringify(selection)}`,
          );
          await waitForExpression(
            client,
            `document.querySelector('canvas.music-world-canvas')?.dataset.albumInspectionPhase === 'label-reveal' &&
              Number(document.querySelector('canvas.music-world-canvas')?.dataset.albumLabelReveal || 0) > 0.7`,
            3_000,
          );
          const labelReveal = await evaluate(
            client,
            `(() => {
              const canvas = document.querySelector('canvas.music-world-canvas');
              return {
                albumInspectionPhase: canvas?.dataset.albumInspectionPhase || '',
                albumLabelReveal: canvas?.dataset.albumLabelReveal || '',
                albumPulloutDepth: canvas?.dataset.albumPulloutDepth || ''
              };
            })()`,
          );
          assert(
            labelReveal.albumInspectionPhase === "label-reveal" &&
              Number(labelReveal.albumLabelReveal) > 0.7 &&
              Number(labelReveal.albumPulloutDepth) > 0.92,
            `Album label reveal did not complete for ${title}: ${JSON.stringify(labelReveal)}`,
          );
        }
        if (targetId === "object:cabinet") {
          assert(Number(selection.selected.cabinetDrawerDepth) >= 0.18, `Cabinet drawer depth did not activate: ${JSON.stringify(selection)}`);
        }
        if (targetId === "object:sky-window") {
          assert(Number(selection.selected.skyParallaxDepth) >= 0.7, `Sky parallax depth did not activate: ${JSON.stringify(selection)}`);
        }
      }
      const expectedSurfaceMotionMode =
        reactionMode === "album-slot" ? "album-pullout" : reactionMode === "poster-frame" ? "poster-peel" : "";
      if (expectedSurfaceMotionMode) {
        assert(
          selection.selected.surfaceMotion === "true" &&
            selection.selected.surfaceMotionTarget === targetId &&
            selection.selected.surfaceMotionMode === expectedSurfaceMotionMode,
          `Direct canvas surface motion did not activate for ${title}: ${JSON.stringify(selection)}`,
        );
      }
      if (objectMotionMode) {
        assert(
          selection.selected.objectMotion === "true" &&
            selection.selected.objectMotionTarget === targetId &&
            selection.selected.objectMotionMode === objectMotionMode,
          `Direct canvas object motion did not activate for ${title}: ${JSON.stringify(selection)}`,
        );
        assert(
          selection.selected.objectDetail === "true" &&
            selection.selected.objectDetailTarget === targetId &&
            selection.selected.objectDetailMode === objectDetailMode,
          `Direct canvas object detail rig did not activate for ${title}: ${JSON.stringify(selection)}`,
        );
      }
      const expectedDetailMarkerMode =
        reactionMode === "album-slot"
          ? "album-material-tag"
          : reactionMode === "poster-frame"
            ? "poster-hanging-pin"
            : "object-inspection-pin";
      assert(
        selection.selected.detailMarker === "true" &&
          selection.selected.detailMarkerTarget === targetId &&
          selection.selected.detailMarkerMode === expectedDetailMarkerMode,
        `Direct canvas detail marker did not activate for ${title}: ${JSON.stringify(selection)}`,
      );
      directCanvasSelections.push(selection);
      const deepSelection = await directCanvasClickTarget(client, targetId);
      const deepMeasurementMode = expectedDeepMeasurementMode(reactionMode, deepInspectionMode);
      assert(
        deepSelection.selected.selected === "true" &&
          deepSelection.selected.title === title &&
          deepSelection.selected.deepInspection === "true" &&
          deepSelection.selected.deepInspectionTarget === targetId &&
          deepSelection.selected.deepInspectionMode === deepInspectionMode &&
          deepSelection.selected.pageDeepInspection === "true",
        `Direct canvas deep inspection did not activate for ${title}: ${JSON.stringify(deepSelection)}`,
      );
      assert(
        deepSelection.selected.deepMeasurement === "true" &&
          deepSelection.selected.deepMeasurementTarget === targetId &&
          deepSelection.selected.deepMeasurementMode === deepMeasurementMode,
        `Direct canvas measurement rig did not activate for ${title}: ${JSON.stringify(deepSelection)}`,
      );
      directCanvasDeepInspections.push(deepSelection);
    }
    assert(directCanvasHovers.length === 12, `Expected 12 direct canvas hovers, got ${directCanvasHovers.length}`);
    assert(directCanvasSelections.length === 12, `Expected 12 direct canvas selections, got ${directCanvasSelections.length}`);
    assert(directCanvasDeepInspections.length === 12, `Expected 12 direct canvas deep inspections, got ${directCanvasDeepInspections.length}`);
    await dispatchKey(client, " ");
    await waitForExpression(
      client,
      `document.querySelector('.music-world-page')?.dataset.deepInspection === 'false' &&
        document.querySelector('canvas.music-world-canvas')?.dataset.deepInspectionTarget === ''`,
      4_000,
    );
    const keyboardExitFromCanvasDeepInspection = await evaluate(
      client,
      `(() => ({
        selected: document.querySelector('.music-world-page')?.dataset.selected || '',
        keyboardTarget: document.querySelector('.music-world-page')?.dataset.keyboardTarget || '',
        pageDeepInspection: document.querySelector('.music-world-page')?.dataset.deepInspection || '',
        canvasDeepInspectionTarget: document.querySelector('canvas.music-world-canvas')?.dataset.deepInspectionTarget || ''
      }))()`,
    );
    assert(
      keyboardExitFromCanvasDeepInspection.selected === "true" &&
        keyboardExitFromCanvasDeepInspection.keyboardTarget === "object:sky-window" &&
        keyboardExitFromCanvasDeepInspection.pageDeepInspection === "false" &&
        keyboardExitFromCanvasDeepInspection.canvasDeepInspectionTarget === "",
      `Keyboard Space did not exit canvas close inspection: ${JSON.stringify(keyboardExitFromCanvasDeepInspection)}`,
    );

    const keyboardReadState = () =>
      evaluate(
        client,
        `(() => ({
          selected: document.querySelector('.music-world-page')?.dataset.selected || '',
          keyboardTarget: document.querySelector('.music-world-page')?.dataset.keyboardTarget || '',
          pageDeepInspection: document.querySelector('.music-world-page')?.dataset.deepInspection || '',
          title: document.querySelector('.music-world-object-card h2')?.textContent.trim() || '',
          state: document.querySelector('.music-world-state')?.textContent.trim() || '',
          canvasDeepInspection: document.querySelector('canvas.music-world-canvas')?.dataset.deepInspection || '',
          canvasDeepInspectionTarget: document.querySelector('canvas.music-world-canvas')?.dataset.deepInspectionTarget || '',
          canvasDeepInspectionMode: document.querySelector('canvas.music-world-canvas')?.dataset.deepInspectionMode || ''
        }))()`,
      );
    const keyboardTraversal = [];
    await dispatchKey(client, "ArrowRight");
    keyboardTraversal.push(await keyboardReadState());
    assert(
      keyboardTraversal.at(-1).keyboardTarget === "album:yeezus" &&
        keyboardTraversal.at(-1).title === "Yeezus" &&
        keyboardTraversal.at(-1).state === "Push in / sleeve pull / label read",
      `Keyboard ArrowRight did not select first album: ${JSON.stringify(keyboardTraversal.at(-1))}`,
    );
    await dispatchKey(client, "ArrowRight");
    keyboardTraversal.push(await keyboardReadState());
    assert(
      keyboardTraversal.at(-1).keyboardTarget === "album:die-lit" && keyboardTraversal.at(-1).title === "Die Lit",
      `Keyboard ArrowRight did not advance to second album: ${JSON.stringify(keyboardTraversal.at(-1))}`,
    );
    await dispatchKey(client, "ArrowLeft");
    keyboardTraversal.push(await keyboardReadState());
    assert(
      keyboardTraversal.at(-1).keyboardTarget === "album:yeezus" && keyboardTraversal.at(-1).title === "Yeezus",
      `Keyboard ArrowLeft did not return to first album: ${JSON.stringify(keyboardTraversal.at(-1))}`,
    );
    await dispatchKey(client, "End");
    keyboardTraversal.push(await keyboardReadState());
    assert(
      keyboardTraversal.at(-1).keyboardTarget === "object:sky-window" && keyboardTraversal.at(-1).title === "Sky Window",
      `Keyboard End did not select final gallery object: ${JSON.stringify(keyboardTraversal.at(-1))}`,
    );
    await dispatchKey(client, "Home");
    keyboardTraversal.push(await keyboardReadState());
    assert(
      keyboardTraversal.at(-1).keyboardTarget === "album:yeezus" && keyboardTraversal.at(-1).title === "Yeezus",
      `Keyboard Home did not return to first album: ${JSON.stringify(keyboardTraversal.at(-1))}`,
    );
    await dispatchKey(client, "Enter");
    await waitForExpression(
      client,
      `document.querySelector('canvas.music-world-canvas')?.dataset.deepInspectionTarget === 'album:yeezus'`,
      4_000,
    );
    keyboardTraversal.push(await keyboardReadState());
    assert(
      keyboardTraversal.at(-1).pageDeepInspection === "true" &&
        keyboardTraversal.at(-1).canvasDeepInspection === "true" &&
        keyboardTraversal.at(-1).canvasDeepInspectionTarget === "album:yeezus" &&
        keyboardTraversal.at(-1).canvasDeepInspectionMode === "album-sleeve-close" &&
        keyboardTraversal.at(-1).state === "Close inspection active",
      `Keyboard Enter did not activate real close inspection: ${JSON.stringify(keyboardTraversal.at(-1))}`,
    );
    await dispatchKey(client, " ");
    await waitForExpression(client, `document.querySelector('.music-world-page')?.dataset.deepInspection === 'false'`, 4_000);
    keyboardTraversal.push(await keyboardReadState());
    assert(
      keyboardTraversal.at(-1).pageDeepInspection === "false" && keyboardTraversal.at(-1).canvasDeepInspectionTarget === "",
      `Keyboard Space did not exit close inspection: ${JSON.stringify(keyboardTraversal.at(-1))}`,
    );

    const beforeDragOrbit = await evaluate(client, `(() => {
      const canvas = document.querySelector('canvas.music-world-canvas');
      return {
        yaw: Number(canvas?.dataset.orbitYaw || 0),
        pitch: Number(canvas?.dataset.orbitPitch || 0),
      };
    })()`);
    const beforeDrag = await hotspotPositions(client);
    await dispatchDrag(client);
    await waitForExpression(client, `document.querySelector('canvas.music-world-canvas')?.dataset.orbitInertia === 'true'`, 1_000);
    const orbitInertiaAfterDrag = await evaluate(client, "document.querySelector('canvas.music-world-canvas')?.dataset.orbitInertia || ''");
    assert(orbitInertiaAfterDrag === "true", `Orbit inertia did not activate after drag release: ${orbitInertiaAfterDrag}`);
    await sleep(700);
    const afterDragOrbit = await evaluate(client, `(() => {
      const canvas = document.querySelector('canvas.music-world-canvas');
      return {
        yaw: Number(canvas?.dataset.orbitYaw || 0),
        pitch: Number(canvas?.dataset.orbitPitch || 0),
      };
    })()`);
    const afterDrag = await hotspotPositions(client);
    const dragMovement = averageMovement(beforeDrag, afterDrag);
    const dragOrbitMovement =
      Math.abs(afterDragOrbit.yaw - beforeDragOrbit.yaw) + Math.abs(afterDragOrbit.pitch - beforeDragOrbit.pitch);
    assert(
      dragOrbitMovement > 0.015 || dragMovement > 3,
      `Drag camera movement too small: ${JSON.stringify({
        dragMovement: Number(dragMovement.toFixed(2)),
        dragOrbitMovement: Number(dragOrbitMovement.toFixed(4)),
        beforeDragOrbit,
        afterDragOrbit,
      })}`,
    );

    const beforeWheelOrbit = await evaluate(client, `(() => {
      const canvas = document.querySelector('canvas.music-world-canvas');
      return {
        distance: Number(canvas?.dataset.orbitDistance || 0),
      };
    })()`);
    const beforeWheel = await hotspotPositions(client);
    await client.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 720, y: 460, deltaX: 0, deltaY: -620 });
    await sleep(700);
    const afterWheelOrbit = await evaluate(client, `(() => {
      const canvas = document.querySelector('canvas.music-world-canvas');
      return {
        distance: Number(canvas?.dataset.orbitDistance || 0),
      };
    })()`);
    const afterWheel = await hotspotPositions(client);
    const wheelMovement = averageMovement(beforeWheel, afterWheel);
    const wheelOrbitMovement = Math.abs(afterWheelOrbit.distance - beforeWheelOrbit.distance);
    assert(
      wheelOrbitMovement > 0.08 || wheelMovement > 3,
      `Wheel camera movement too small: ${JSON.stringify({
        wheelMovement: Number(wheelMovement.toFixed(2)),
        wheelOrbitMovement: Number(wheelOrbitMovement.toFixed(4)),
        beforeWheelOrbit,
        afterWheelOrbit,
      })}`,
    );

    await selectKeyboardTargetById(client, "object:mascot", orderedTargetIds);
    await sleep(220);
    const inspectionPulseSelection = await evaluate(
      client,
      `(() => ({
        selected: document.querySelector('.music-world-page')?.dataset.selected,
        title: document.querySelector('.music-world-object-card h2')?.textContent.trim() || '',
        state: document.querySelector('.music-world-state')?.textContent.trim() || '',
        selectionStage: document.querySelector('canvas.music-world-canvas')?.dataset.selectionStage || '',
        inspectionReticle: document.querySelector('canvas.music-world-canvas')?.dataset.inspectionReticle || '',
        inspectionReticleTarget: document.querySelector('canvas.music-world-canvas')?.dataset.inspectionReticleTarget || '',
        detailMarker: document.querySelector('canvas.music-world-canvas')?.dataset.detailMarker || '',
        detailMarkerTarget: document.querySelector('canvas.music-world-canvas')?.dataset.detailMarkerTarget || '',
        detailMarkerMode: document.querySelector('canvas.music-world-canvas')?.dataset.detailMarkerMode || '',
        objectDetail: document.querySelector('canvas.music-world-canvas')?.dataset.objectDetail || '',
        objectDetailTarget: document.querySelector('canvas.music-world-canvas')?.dataset.objectDetailTarget || '',
        objectDetailMode: document.querySelector('canvas.music-world-canvas')?.dataset.objectDetailMode || ''
      }))()`,
    );
    assert(
      inspectionPulseSelection.selected === "true" && inspectionPulseSelection.title === "Floating Bear",
      `Inspection pulse capture target did not select Floating Bear: ${JSON.stringify(inspectionPulseSelection)}`,
    );
    assert(inspectionPulseSelection.selectionStage === "true", `Selection stage did not activate: ${JSON.stringify(inspectionPulseSelection)}`);
    assert(
      inspectionPulseSelection.inspectionReticle === "true" && inspectionPulseSelection.inspectionReticleTarget === "object:mascot",
      `Inspection reticle did not activate on selected mascot: ${JSON.stringify(inspectionPulseSelection)}`,
    );
    assert(
      inspectionPulseSelection.detailMarker === "true" &&
        inspectionPulseSelection.detailMarkerTarget === "object:mascot" &&
        inspectionPulseSelection.detailMarkerMode === "object-inspection-pin",
      `Detail marker did not activate on selected mascot: ${JSON.stringify(inspectionPulseSelection)}`,
    );
    assert(
      inspectionPulseSelection.objectDetail === "true" &&
        inspectionPulseSelection.objectDetailTarget === "object:mascot" &&
        inspectionPulseSelection.objectDetailMode === "flight-trace-rig",
      `Object detail rig did not activate on selected mascot: ${JSON.stringify(inspectionPulseSelection)}`,
    );
    const inspectionPulseScreenshot = await client.send("Page.captureScreenshot", { format: "png", fromSurface: true });
    const inspectionPulseScreenshotPath = path.join(TMP_DIR, `music-runtime-qa${QA_FILE_SUFFIX}-inspection-pulse-1440x1024.png`);
    await writeFile(inspectionPulseScreenshotPath, Buffer.from(inspectionPulseScreenshot.data, "base64"));
    await dispatchKey(client, "Enter");
    await waitForExpression(
      client,
      `document.querySelector('canvas.music-world-canvas')?.dataset.deepInspectionTarget === 'object:mascot'`,
      4_000,
    );
    const deepInspectionSelection = await evaluate(
      client,
      `(() => ({
        selected: document.querySelector('.music-world-page')?.dataset.selected || '',
        title: document.querySelector('.music-world-object-card h2')?.textContent.trim() || '',
        pageDeepInspection: document.querySelector('.music-world-page')?.dataset.deepInspection || '',
        deepInspection: document.querySelector('canvas.music-world-canvas')?.dataset.deepInspection || '',
        deepInspectionTarget: document.querySelector('canvas.music-world-canvas')?.dataset.deepInspectionTarget || '',
        deepInspectionMode: document.querySelector('canvas.music-world-canvas')?.dataset.deepInspectionMode || '',
        deepMeasurement: document.querySelector('canvas.music-world-canvas')?.dataset.deepMeasurement || '',
        deepMeasurementTarget: document.querySelector('canvas.music-world-canvas')?.dataset.deepMeasurementTarget || '',
        deepMeasurementMode: document.querySelector('canvas.music-world-canvas')?.dataset.deepMeasurementMode || ''
      }))()`,
    );
    assert(
      deepInspectionSelection.selected === "true" &&
        deepInspectionSelection.title === "Floating Bear" &&
        deepInspectionSelection.deepInspection === "true" &&
        deepInspectionSelection.deepInspectionTarget === "object:mascot" &&
        deepInspectionSelection.deepInspectionMode === "mascot-close-read" &&
        deepInspectionSelection.deepMeasurement === "true" &&
        deepInspectionSelection.deepMeasurementTarget === "object:mascot" &&
        deepInspectionSelection.deepMeasurementMode === "flight-arc-caliper" &&
        deepInspectionSelection.pageDeepInspection === "true",
      `Deep inspection did not activate on selected mascot: ${JSON.stringify(deepInspectionSelection)}`,
    );
    const deepInspectionScreenshot = await client.send("Page.captureScreenshot", { format: "png", fromSurface: true });
    const deepInspectionScreenshotPath = path.join(TMP_DIR, `music-runtime-qa${QA_FILE_SUFFIX}-deep-inspection-1440x1024.png`);
    await writeFile(deepInspectionScreenshotPath, Buffer.from(deepInspectionScreenshot.data, "base64"));
    await sleep(300);
    const mascotSelection = await evaluate(
      client,
      `(() => ({
        selected: document.querySelector('.music-world-page')?.dataset.selected,
        title: document.querySelector('.music-world-object-card h2')?.textContent.trim() || '',
        state: document.querySelector('.music-world-state')?.textContent.trim() || ''
      }))()`,
    );
    assert(
      mascotSelection.selected === "true" && mascotSelection.title === "Floating Bear",
      `Mascot keyboard target did not select Floating Bear: ${JSON.stringify(mascotSelection)}`,
    );
    const mascotScreenshot = await client.send("Page.captureScreenshot", { format: "png", fromSurface: true });
    const mascotScreenshotPath = path.join(TMP_DIR, `music-runtime-qa${QA_FILE_SUFFIX}-mascot-1440x1024.png`);
    await writeFile(mascotScreenshotPath, Buffer.from(mascotScreenshot.data, "base64"));

    const desktopScreenshot = await client.send("Page.captureScreenshot", { format: "png", fromSurface: true });
    const desktopScreenshotPath = path.join(TMP_DIR, `music-runtime-qa${QA_FILE_SUFFIX}-1440x1024.png`);
    await writeFile(desktopScreenshotPath, Buffer.from(desktopScreenshot.data, "base64"));

    await clickSelector(client, ".music-world-back");
    await waitForExpression(
      client,
      `location.pathname === '/' && Boolean(document.querySelector(${JSON.stringify(homepageMusicSelector)}))`,
      10_000,
    );
    const returnState = await evaluate(
      client,
      `(() => ({
        path: location.pathname,
        hasHome: Boolean(document.querySelector('.darkroom-preview-page, .app-shell')),
        hasMusicPage: Boolean(document.querySelector('.music-world-page'))
      }))()`,
    );
    assert(returnState.path === "/" && returnState.hasHome && !returnState.hasMusicPage, `Return Index failed: ${JSON.stringify(returnState)}`);

    await client.send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await client.send("Page.navigate", { url: `${previewUrl}/music` });
    await waitForMusicReady(client).catch((error) => {
      throw new Error(
        `${error.message}; consoleErrors=${JSON.stringify(consoleErrors)}; exceptions=${JSON.stringify(exceptions)}; loadingFailures=${JSON.stringify(loadingFailures)}; requestTail=${JSON.stringify(requestUrls.slice(-12))}; preview=${preview.output().slice(-800)}; chrome=${chrome.output().slice(-800)}`,
      );
    });
    const mobileState = await evaluate(
      client,
      `(() => {
        const rectOf = (selector) => {
          const rect = document.querySelector(selector)?.getBoundingClientRect();
          return rect ? {
            left: Number(rect.left.toFixed(2)),
            top: Number(rect.top.toFixed(2)),
            right: Number(rect.right.toFixed(2)),
            bottom: Number(rect.bottom.toFixed(2)),
            width: Number(rect.width.toFixed(2)),
            height: Number(rect.height.toFixed(2))
          } : null;
        };
        const canvas = rectOf('canvas');
        const card = rectOf('.music-world-object-card');
        const header = rectOf('.music-world-header');
        const loader = document.querySelector('.music-world-loader');
        const loaderStyle = loader ? getComputedStyle(loader) : null;
        const canvasElement = document.querySelector('canvas.music-world-canvas');
        return {
          path: location.pathname,
          ready: document.querySelector('.music-world-page')?.classList.contains('is-ready') || false,
          viewport: { width: window.innerWidth, height: window.innerHeight },
          scrollWidth: document.documentElement.scrollWidth,
          canvas,
	          canvasDataset: canvasElement ? {
	            entranceReady: canvasElement.dataset.entranceReady || '',
	            skyAssetLoaded: canvasElement.dataset.skyAssetLoaded || '',
	            visibleTextSuppressed: canvasElement.dataset.visibleTextSuppressed || '',
	            windowFrameRestored: canvasElement.dataset.windowFrameRestored || '',
	            graphicPlaqueOnly: canvasElement.dataset.graphicPlaqueOnly || '',
	            skyTone: canvasElement.dataset.skyTone || '',
	            galleryMaterialPass: canvasElement.dataset.galleryMaterialPass || '',
	            placeholderHierarchy: canvasElement.dataset.placeholderHierarchy || '',
	            prototypeOverlay: canvasElement.dataset.prototypeOverlay || '',
	            closeupLanguage: canvasElement.dataset.closeupLanguage || '',
	            roomReadabilityPass: canvasElement.dataset.roomReadabilityPass || '',
	            windowScale: canvasElement.dataset.windowScale || '',
	            mascotPresence: canvasElement.dataset.mascotPresence || '',
	            compositionPass: canvasElement.dataset.compositionPass || '',
	            defaultComposition: canvasElement.dataset.defaultComposition || '',
	            mascotAnchor: canvasElement.dataset.mascotAnchor || '',
	            windowRole: canvasElement.dataset.windowRole || '',
	            placeholderArtLoaded: canvasElement.dataset.placeholderArtLoaded || '',
	            cameraBookmark: canvasElement.dataset.cameraBookmark || ''
	          } : null,
          loaderHidden: Boolean(loader && loaderStyle?.visibility === 'hidden' && Number(loaderStyle?.opacity || 0) < 0.02),
	          card,
	          header,
	          bottomLinkCount: document.querySelectorAll('.music-world-rail button, .music-world-rail a').length,
	          bottomRailPresent: Boolean(document.querySelector('.music-world-rail')),
	          visibleTextContainers: Array.from(document.querySelectorAll('.music-world-header > div:not(.music-world-graphic-plaque), .music-world-object-card, .music-world-hotspot b, .music-world-loader-copy, .music-world-back-label')).filter((element) => {
	            const style = getComputedStyle(element);
	            const rect = element.getBoundingClientRect();
	            return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity || 1) > 0.02 && rect.width > 1 && rect.height > 1;
	          }).length,
	          visibleHotspots: Array.from(document.querySelectorAll('.music-world-hotspot')).filter((button) => {
            const rect = button.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0 && rect.right >= 0 && rect.left <= window.innerWidth && rect.bottom >= 0 && rect.top <= window.innerHeight;
          }).length
        };
      })()`,
    );
    assert(mobileState.path === "/music", `Expected mobile /music path, got ${mobileState.path}`);
    assert(mobileState.ready, "Mobile music world did not reach ready state");
	    assert(mobileState.canvas?.width === 390 && mobileState.canvas?.height === 844, `Unexpected mobile canvas size: ${JSON.stringify(mobileState.canvas)}`);
	    assert(mobileState.loaderHidden, `Mobile loader did not hide after ready: ${JSON.stringify(mobileState)}`);
	    assert(mobileState.canvasDataset?.entranceReady === "true", `Mobile canvas did not expose entrance ready state: ${JSON.stringify(mobileState)}`);
	    assert(mobileState.canvasDataset?.skyAssetLoaded === "true", `Mobile sky texture asset did not load: ${JSON.stringify(mobileState)}`);
	    assert(mobileState.canvasDataset?.visibleTextSuppressed === "true", `Mobile canvas did not expose suppressed text state: ${JSON.stringify(mobileState)}`);
	    assert(mobileState.canvasDataset?.windowFrameRestored === "true", `Mobile canvas did not expose restored window frame state: ${JSON.stringify(mobileState)}`);
	    assert(mobileState.canvasDataset?.graphicPlaqueOnly === "true", `Mobile canvas did not expose graphic-only plaque state: ${JSON.stringify(mobileState)}`);
	    assert(mobileState.canvasDataset?.skyTone === "deep-purple", `Mobile canvas did not expose deep purple sky tone: ${JSON.stringify(mobileState)}`);
	    assert(mobileState.canvasDataset?.galleryMaterialPass === "8", `Mobile canvas did not expose gallery material pass: ${JSON.stringify(mobileState)}`);
	    assert(mobileState.canvasDataset?.placeholderHierarchy === "hero-secondary-background", `Mobile canvas did not expose placeholder hierarchy: ${JSON.stringify(mobileState)}`);
	    assert(mobileState.canvasDataset?.prototypeOverlay === "suppressed", `Mobile canvas did not expose suppressed prototype overlay: ${JSON.stringify(mobileState)}`);
	    assert(mobileState.canvasDataset?.closeupLanguage === "camera-material-motion", `Mobile canvas did not expose camera-material closeup language: ${JSON.stringify(mobileState)}`);
	    assert(mobileState.canvasDataset?.roomReadabilityPass === "8", `Mobile canvas did not expose room readability pass: ${JSON.stringify(mobileState)}`);
	    assert(mobileState.canvasDataset?.windowScale === "full-height-left", `Mobile canvas did not expose full-height left window scale: ${JSON.stringify(mobileState)}`);
	    assert(mobileState.canvasDataset?.mascotPresence === "featured-cameo", `Mobile canvas did not expose featured mascot presence: ${JSON.stringify(mobileState)}`);
	    assert(mobileState.canvasDataset?.compositionPass === "8", `Mobile canvas did not expose Pass 8 composition state: ${JSON.stringify(mobileState)}`);
	    assert(mobileState.canvasDataset?.defaultComposition === "split-sky-gallery", `Mobile canvas did not expose split sky-gallery composition: ${JSON.stringify(mobileState)}`);
	    assert(mobileState.canvasDataset?.mascotAnchor === "left-sky-flight", `Mobile canvas did not expose left sky mascot anchor: ${JSON.stringify(mobileState)}`);
	    assert(mobileState.canvasDataset?.windowRole === "left-architectural-aperture", `Mobile canvas did not expose left architectural aperture role: ${JSON.stringify(mobileState)}`);
	    assert(mobileState.canvasDataset?.placeholderArtLoaded === "9", `Mobile runtime archive placeholders did not load: ${JSON.stringify(mobileState)}`);
	    assert(mobileState.bottomLinkCount === 0 && !mobileState.bottomRailPresent, `Expected no mobile bottom rail links, got ${JSON.stringify(mobileState)}`);
	    assert(mobileState.visibleHotspots >= 4, `Expected at least 4 visible mobile hotspots, got ${mobileState.visibleHotspots}`);
	    assert(mobileState.scrollWidth <= mobileState.viewport.width + 1, `Mobile page horizontally overflows: ${JSON.stringify(mobileState)}`);
	    assert(mobileState.visibleTextContainers === 0, `Expected no visible mobile music UI text containers: ${JSON.stringify(mobileState)}`);
    const mobileProjectionState = await evaluate(
      client,
      `(() => {
        const targets = Array.from(document.querySelectorAll('.music-world-hotspot')).map((button) => ({
          targetId: button.dataset.targetId || '',
          centerVisible: button.dataset.centerVisible || '',
          centerX: Number(button.dataset.centerX),
          centerY: Number(button.dataset.centerY)
        }));
        return {
          mascot: targets.find((target) => target.targetId === 'object:mascot') || null,
          cabinet: targets.find((target) => target.targetId === 'object:cabinet') || null
        };
      })()`,
    );
    assert(
      mobileProjectionState.mascot?.centerVisible === "true" &&
        mobileProjectionState.cabinet?.centerVisible === "true",
      `Mobile default view should keep both mascot and cabinet in the room composition: ${JSON.stringify(mobileProjectionState)}`,
    );

    const mobileHotspotTarget = await evaluate(
      client,
      `(() => {
        const candidates = Array.from(document.querySelectorAll('.music-world-hotspot')).map((button) => {
          const rect = button.getBoundingClientRect();
          const x = rect.left + rect.width / 2;
          const y = rect.top + rect.height / 2;
          const topElement = document.elementFromPoint(x, y);
          return {
            label: button.getAttribute('aria-label') || '',
            x: Number(x.toFixed(2)),
            y: Number(y.toFixed(2)),
            width: Number(rect.width.toFixed(2)),
            height: Number(rect.height.toFixed(2)),
            visible:
              rect.width >= 40 &&
              rect.height >= 40 &&
              rect.left >= 0 &&
              rect.right <= window.innerWidth &&
              rect.top >= 0 &&
              rect.bottom <= window.innerHeight,
            topMatches: Boolean(topElement?.closest?.('.music-world-hotspot'))
          };
        });
        return candidates.find((item) => item.visible && item.topMatches) || null;
      })()`,
    );
    assert(mobileHotspotTarget, `No tappable mobile projected hotspot found: ${JSON.stringify(mobileState)}`);
    await client.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: mobileHotspotTarget.x, y: mobileHotspotTarget.y });
    await client.send("Input.dispatchMouseEvent", { type: "mousePressed", x: mobileHotspotTarget.x, y: mobileHotspotTarget.y, button: "left", buttons: 1, clickCount: 1 });
    await client.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: mobileHotspotTarget.x, y: mobileHotspotTarget.y, button: "left", buttons: 0, clickCount: 1 });
    await sleep(240);
    const mobileHotspotSelection = await evaluate(
      client,
      `(() => ({
        selected: document.querySelector('.music-world-page')?.dataset.selected,
        title: document.querySelector('.music-world-object-card h2')?.textContent.trim() || '',
        currentHotspot: document.querySelector('.music-world-hotspot[aria-current="true"]')?.getAttribute('aria-label') || '',
        scrollWidth: document.documentElement.scrollWidth,
        viewport: { width: window.innerWidth, height: window.innerHeight },
        card: (() => {
          const rect = document.querySelector('.music-world-object-card')?.getBoundingClientRect();
          return rect ? {
            left: Number(rect.left.toFixed(2)),
            right: Number(rect.right.toFixed(2)),
            bottom: Number(rect.bottom.toFixed(2)),
            width: Number(rect.width.toFixed(2)),
            height: Number(rect.height.toFixed(2))
          } : null;
        })()
      }))()`,
    );
    assert(
      mobileHotspotSelection.selected === "true" && mobileHotspotSelection.title,
      `Mobile projected hotspot tap did not select a target: ${JSON.stringify({ mobileHotspotTarget, mobileHotspotSelection })}`,
    );
    assert(
      mobileHotspotSelection.scrollWidth <= mobileHotspotSelection.viewport.width + 1 &&
        mobileHotspotSelection.card &&
        mobileHotspotSelection.card.right <= mobileHotspotSelection.viewport.width - 8 &&
        mobileHotspotSelection.card.bottom <= mobileHotspotSelection.viewport.height - 8,
      `Mobile inspection label overflows after selection: ${JSON.stringify({ mobileHotspotTarget, mobileHotspotSelection })}`,
    );
    const mobileHotspotScreenshot = await client.send("Page.captureScreenshot", { format: "png", fromSurface: true });
    const mobileHotspotScreenshotPath = path.join(TMP_DIR, `music-runtime-qa${QA_FILE_SUFFIX}-mobile-hotspot-390x844.png`);
    await writeFile(mobileHotspotScreenshotPath, Buffer.from(mobileHotspotScreenshot.data, "base64"));

    const mobileScreenshot = await client.send("Page.captureScreenshot", { format: "png", fromSurface: true });
    const mobileScreenshotPath = path.join(TMP_DIR, `music-runtime-qa${QA_FILE_SUFFIX}-mobile-390x844.png`);
    await writeFile(mobileScreenshotPath, Buffer.from(mobileScreenshot.data, "base64"));

    const report = {
      url: `${previewUrl}/music`,
      expectedGlbRev: EXPECTED_GLB_REV,
      homepageEntry: homeState,
      returnState,
      bottomLinkCount: pageState.bottomLinkCount,
      bottomRailPresent: pageState.bottomRailPresent,
      visibleHotspots: hotspots.length,
      hotspotSelected,
      hotspotRepeatActivation,
      hotspotRepeatExit,
      directCanvasHovers,
      keyboardTraversal,
      keyboardExitFromCanvasDeepInspection,
      directCanvasSelections,
      directCanvasDeepInspections,
      mascotSelection,
      inspectionPulseSelection,
      deepInspectionSelection,
      orbitInertiaAfterDrag,
      dragMovement: Number(dragMovement.toFixed(2)),
      dragOrbitMovement: Number(dragOrbitMovement.toFixed(4)),
      wheelMovement: Number(wheelMovement.toFixed(2)),
      wheelOrbitMovement: Number(wheelOrbitMovement.toFixed(4)),
      mobileState,
      mobileHotspotTarget,
      mobileHotspotSelection,
      slotArtFixture,
      requestChecks: {
        glb: requestUrls.find((url) => url.includes("music-sky-cabinet-v1.glb")) || null,
        manifest: requestUrls.find((url) => url.includes("/assets/music-slots/manifest.json")) || null,
      },
      badResponses,
      loadingFailures,
      consoleWarnings,
      consoleErrors,
      exceptions,
      screenshots: {
        default: defaultScreenshotPath,
        desktop: desktopScreenshotPath,
        frameDetail: frameDetailScreenshotPath,
        inspectionPulse: inspectionPulseScreenshotPath,
        deepInspection: deepInspectionScreenshotPath,
        mascot: mascotScreenshotPath,
        mobileHotspot: mobileHotspotScreenshotPath,
        mobile: mobileScreenshotPath,
      },
    };

    assert(!badResponses.length, `Unexpected HTTP errors: ${JSON.stringify(badResponses)}`);
    assert(!loadingFailures.length, `Unexpected network loading failures: ${JSON.stringify(loadingFailures)}`);
    assert(!consoleErrors.length, `Console errors: ${JSON.stringify(consoleErrors)}`);
    assert(!exceptions.length, `Runtime exceptions: ${JSON.stringify(exceptions)}`);

    const reportPath = path.join(TMP_DIR, `music-runtime-qa${QA_FILE_SUFFIX}-results.json`);
    await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`, "utf-8");
    console.log(`Music runtime QA passed: ${reportPath}`);
    console.log(`Default screenshot: ${defaultScreenshotPath}`);
    console.log(`Desktop screenshot: ${desktopScreenshotPath}`);
    console.log(`Frame detail screenshot: ${frameDetailScreenshotPath}`);
    console.log(`Inspection pulse screenshot: ${inspectionPulseScreenshotPath}`);
    console.log(`Deep inspection screenshot: ${deepInspectionScreenshotPath}`);
    console.log(`Mascot screenshot: ${mascotScreenshotPath}`);
    console.log(`Mobile hotspot screenshot: ${mobileHotspotScreenshotPath}`);
    console.log(`Mobile screenshot: ${mobileScreenshotPath}`);
    console.log(
      `Bottom links: ${report.bottomLinkCount}; hotspots: ${report.visibleHotspots}; keyboard steps: ${keyboardTraversal.length}; mobile hotspots: ${mobileState.visibleHotspots}; drag ${report.dragMovement}px; wheel ${report.wheelMovement}px`,
    );
    if (INJECT_SLOT_ART_FIXTURE) {
      console.log(`Slot art fixture: ${slotArtFixture.runtime.loaded} images; targets ${slotArtFixture.runtime.targets}`);
    }
  } finally {
    client?.close();
    await stopProcess(chrome);
    await stopProcess(preview);
    await rm(userDataDir, { recursive: true, force: true }).catch(() => {});
  }
}

run()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error(`Music runtime QA failed: ${error.message}`);
    process.exit(1);
  });
