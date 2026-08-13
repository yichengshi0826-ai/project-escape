const page = document.querySelector(".preview-page");
const modeButtons = [...document.querySelectorAll("[data-mode]")];
const fullscreenButton = document.querySelector("[data-action='fullscreen']");

function setMode(mode) {
  const isFrame = mode === "frame";
  page.classList.toggle("is-frame", isFrame);
  modeButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
  });
}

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
  if (event.key.toLowerCase() !== "m") return;
  setMode(page.classList.contains("is-frame") ? "scene" : "frame");
});
