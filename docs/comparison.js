const comparison = document.querySelector("[data-comparison]");
const viewer = comparison.querySelector(".viewer");
const split = comparison.querySelector(".split");
const range = comparison.querySelector(".split-range");
const vector = comparison.querySelector(".traced");
const vectorLayer = comparison.querySelector(".traced-layer");
const vectorLabel = comparison.querySelector(".svg-label");
const originalLabel = comparison.querySelector(".original-label");
const status = comparison.querySelector("#summer-help");
const detail = comparison.querySelector(".detail-button");

function updateSplit() {
  const value = Number(range.value);
  viewer.style.setProperty("--split", value + "%");
  viewer.dataset.edge = value < 5 ? "start" : value > 95 ? "end" : "";
  originalLabel.hidden = value < 20;
  vectorLabel.hidden = value > 80;
}

function showOriginalLink(message) {
  const link = document.createElement("a");
  link.href = vector.dataset.src;
  link.textContent = "Open the SVG trace";
  status.replaceChildren(message + " ", link, ".");
}

async function loadTrace() {
  showOriginalLink("Loading the 5.13 MB SVG trace…");
  try {
    vector.src = vector.dataset.src;
    await vector.decode();
  } catch {
    showOriginalLink("The comparison could not load. The original JPG is shown.");
    return;
  }
  vectorLayer.hidden = false;
  range.hidden = false;
  split.hidden = false;
  status.textContent = "Drag the divider or use the arrow keys.";
  updateSplit();
}

range.addEventListener("input", updateSplit);
detail.hidden = false;
detail.addEventListener("click", () => {
  const zoomed = detail.getAttribute("aria-pressed") !== "true";
  detail.setAttribute("aria-pressed", String(zoomed));
  viewer.dataset.zoom = zoomed ? "detail" : "full";
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      observer.disconnect();
      loadTrace();
    }
  }, { rootMargin: "200px" });
  observer.observe(comparison);
} else {
  loadTrace();
}
