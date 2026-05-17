import * as pdfjsLib from "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.min.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs";

const modal = document.querySelector("#pdfModal");
const closeBtn = document.querySelector("#closeViewer");
const viewerTitle = document.querySelector("#viewerTitle");
const viewerMeta = document.querySelector("#viewerMeta");
const viewerMessage = document.querySelector("#viewerMessage");

// Toolbar controls
const prevPageBtn = document.querySelector("#prevPage");
const nextPageBtn = document.querySelector("#nextPage");
const pageNumInput = document.querySelector("#pageNumInput");
const pageCountSpan = document.querySelector("#pageCount");
const zoomInButton = document.querySelector("#zoomIn");
const zoomOutButton = document.querySelector("#zoomOut");
const zoomLabel = document.querySelector("#zoomLabel");
const fullscreenToggle = document.querySelector("#fullscreenToggle");
const bookmarkPageButton = document.querySelector("#bookmarkPageBtn");
const bookmarkRail = document.querySelector("#bookmarkRail");
const selectionOpenButton = document.querySelector("#selBtn");

const toolButtons = [...document.querySelectorAll("[data-tool]")];
const strokeColorInput = document.querySelector("#strokeColor");
const colorPickerBtn = document.querySelector("#colorPickerBtn");
const colorDropdown = document.querySelector("#colorDropdown");
const colorOptions = document.querySelectorAll(".color-opt");
const strokeWidthBtn = document.querySelector("#strokeWidthBtn");
const widthDropdown = document.querySelector("#widthDropdown");
const widthOptions = document.querySelectorAll(".width-opt");
const strokeWidthInput = document.querySelector("#strokeWidth");
const undoStrokeButton = document.querySelector("#undoStroke");
const clearPageButton = document.querySelector("#clearPage");
const toggleSidebarBtn = document.querySelector("#toggleSidebarBtn");

// Canvas
const canvas = document.querySelector("#pdfCanvas");
const ctx = canvas.getContext("2d");
const canvasShell = document.querySelector("#pdfCanvasShell");
const annotationCanvas = document.querySelector(".annotation-layer");
const annotationCtx = annotationCanvas.getContext("2d");

let pdfDoc = null;
let pageNum = 1;
let pageRendering = false;
let pageNumPending = null;
let currentScale = 1.0;
let currentFile = "";
let currentTool = "pan";
let lastRenderedScale = 1.0;
let bookmarkState = {};

// State to store drawings for each page: pageStates[pageNum] = { strokes: [] }
let pageStates = {};

function setMessage(message, tone = "info") {
  viewerMessage.textContent = message;
  viewerMessage.dataset.tone = tone;
  viewerMessage.classList.toggle("is-hidden", !message);
}

function syncZoomLabel(scale = lastRenderedScale || currentScale) {
  zoomLabel.textContent = `${Math.round(scale * 100)}%`;
}

function getBookmarkStorageKey() {
  return `mccase-bookmarks:${currentFile || "default"}`;
}

function loadBookmarks() {
  if (!currentFile) {
    bookmarkState = {};
    return;
  }
  try {
    const raw = window.localStorage.getItem(getBookmarkStorageKey());
    bookmarkState = raw ? JSON.parse(raw) : {};
  } catch (error) {
    bookmarkState = {};
  }
}

function persistBookmarks() {
  if (!currentFile) return;
  try {
    window.localStorage.setItem(getBookmarkStorageKey(), JSON.stringify(bookmarkState));
  } catch (error) {
    // Ignore storage failures; viewer still works in-memory.
  }
}

function getSortedBookmarkPages() {
  return Object.keys(bookmarkState)
    .map((page) => Number(page))
    .filter((page) => Number.isFinite(page))
    .sort((a, b) => a - b);
}

function updateBookmarkButton() {
  if (!bookmarkPageButton) return;
  const active = Boolean(bookmarkState[pageNum]);
  bookmarkPageButton.style.opacity = active ? "1" : "0.72";
  bookmarkPageButton.style.background = active ? "rgba(29, 143, 82, 0.18)" : "rgba(255,255,255,0.38)";
  bookmarkPageButton.style.color = active ? "var(--accent-deep)" : "rgba(16,19,17,0.55)";
  bookmarkPageButton.style.borderColor = active ? "rgba(29, 143, 82, 0.24)" : "rgba(16,19,17,0.08)";
}

function renderBookmarks() {
  if (!bookmarkRail) return;
  bookmarkRail.innerHTML = "";

  const pages = getSortedBookmarkPages();
  pages.forEach((page) => {
    const bookmark = bookmarkState[page] || { page };
    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.alignItems = "flex-start";
    row.style.gap = "6px";
    row.style.width = "fit-content";
    row.style.position = "relative";

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.title = `Remove bookmark for page ${page}`;
    removeBtn.style.width = "20px";
    removeBtn.style.height = "20px";
    removeBtn.style.border = "1px solid rgba(220, 82, 82, 0.14)";
    removeBtn.style.borderRadius = "999px";
    removeBtn.style.background = "rgba(220, 82, 82, 0.08)";
    removeBtn.style.color = "rgba(168, 54, 54, 0.88)";
    removeBtn.style.display = "inline-flex";
    removeBtn.style.alignItems = "center";
    removeBtn.style.justifyContent = "center";
    removeBtn.style.cursor = "pointer";
    removeBtn.style.boxShadow = "0 8px 18px rgba(16, 19, 17, 0.05)";
    removeBtn.style.opacity = "0";
    removeBtn.style.pointerEvents = "none";
    removeBtn.style.transform = "translateX(4px)";
    removeBtn.style.transition = "opacity 0.16s ease, transform 0.16s ease";
    removeBtn.style.padding = "0";
    removeBtn.style.fontSize = "12px";
    removeBtn.style.fontWeight = "700";
    removeBtn.style.lineHeight = "1";
    removeBtn.style.flex = "0 0 auto";
    removeBtn.textContent = "−";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.title = `Rename bookmark for page ${page}`;
    editBtn.style.width = "20px";
    editBtn.style.height = "20px";
    editBtn.style.border = "none";
    editBtn.style.borderRadius = "999px";
    editBtn.style.background = "rgba(255,255,255,0.82)";
    editBtn.style.color = "var(--accent-deep)";
    editBtn.style.display = "inline-flex";
    editBtn.style.alignItems = "center";
    editBtn.style.justifyContent = "center";
    editBtn.style.cursor = "pointer";
    editBtn.style.boxShadow = "0 8px 18px rgba(16, 19, 17, 0.08)";
    editBtn.style.opacity = "0.78";
    editBtn.innerHTML = `
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 20h9"></path>
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"></path>
      </svg>
    `;

    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = "bookmark-tab";
    tab.textContent = bookmark.label || page;
    tab.title = `Go to page ${page}`;
    tab.style.display = "inline-flex";
    tab.style.alignItems = "center";
    tab.style.justifyContent = "center";
    tab.style.minWidth = "44px";
    tab.style.maxWidth = "112px";
    tab.style.minHeight = "24px";
    tab.style.padding = "4px 12px 4px 10px";
    tab.style.border = "none";
    tab.style.borderRadius = "9px 999px 999px 9px";
    tab.style.background = page === pageNum ? "var(--accent)" : "rgba(29, 143, 82, 0.12)";
    tab.style.color = page === pageNum ? "#ffffff" : "var(--accent-deep)";
    tab.style.fontFamily = "Poppins, sans-serif";
    tab.style.fontWeight = "600";
    tab.style.fontSize = "0.74rem";
    tab.style.cursor = "pointer";
    tab.style.boxShadow = "0 10px 24px rgba(16, 19, 17, 0.08)";
    tab.style.position = "relative";
    tab.style.transform = "translateX(0)";
    tab.style.transition = "transform 0.18s ease, background 0.18s ease, color 0.18s ease";
    tab.style.whiteSpace = "normal";
    tab.style.wordBreak = "break-word";
    tab.style.lineHeight = "1.15";
    tab.style.textAlign = "center";

    const notch = document.createElement("span");
    notch.style.position = "absolute";
    notch.style.right = "-7px";
    notch.style.top = "0";
    notch.style.width = "0";
    notch.style.height = "0";
    notch.style.borderTop = "12px solid transparent";
    notch.style.borderBottom = "12px solid transparent";
    notch.style.borderLeft = page === pageNum ? "7px solid var(--accent)" : "7px solid rgba(29, 143, 82, 0.12)";
    tab.appendChild(notch);

    const revealSideControls = () => {
      removeBtn.style.opacity = "1";
      removeBtn.style.pointerEvents = "auto";
      removeBtn.style.transform = "translateX(0)";
      tab.style.transform = "translateX(4px)";
    };
    const hideSideControls = () => {
      removeBtn.style.opacity = "0";
      removeBtn.style.pointerEvents = "none";
      removeBtn.style.transform = "translateX(4px)";
      tab.style.transform = "translateX(0)";
    };
    row.addEventListener("mouseenter", () => {
      revealSideControls();
    });
    row.addEventListener("mouseleave", () => {
      hideSideControls();
    });
    tab.addEventListener("click", () => {
      pageNum = page;
      queueRenderPage(pageNum);
    });

    editBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      const currentLabel = bookmark.label || String(page);
      const nextLabel = window.prompt(`Rename bookmark for page ${page}`, currentLabel);
      if (nextLabel === null) return;
      const trimmed = nextLabel.trim();
      if (!bookmarkState[page]) {
        bookmarkState[page] = { page, createdAt: Date.now() };
      }
      if (trimmed && trimmed !== String(page)) {
        bookmarkState[page].label = trimmed;
      } else {
        delete bookmarkState[page].label;
      }
      persistBookmarks();
      renderBookmarks();
    });

    removeBtn.addEventListener("mousedown", (event) => {
      event.stopPropagation();
    });
    removeBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      delete bookmarkState[page];
      persistBookmarks();
      renderBookmarks();
    });

    row.appendChild(removeBtn);
    row.appendChild(editBtn);
    row.appendChild(tab);
    bookmarkRail.appendChild(row);
  });

  bookmarkRail.style.display = pages.length ? "flex" : "none";
  updateBookmarkButton();
}

function setTool(tool) {
  // If clicking the active tool, deselect it (revert to pan/default)
  if (currentTool === tool && tool !== "pan") {
    currentTool = "pan";
  } else {
    currentTool = tool;
  }
  
  toolButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.tool === currentTool);
  });
  annotationCanvas.classList.toggle("is-drawing", currentTool !== "pan");
}

function getStrokeSettings() {
  const color = strokeColorInput ? strokeColorInput.value : "#0e783f";
  const baseSize = strokeWidthInput ? parseInt(strokeWidthInput.value) : 4;
  
  if (currentTool === "highlight") {
    // Convert hex to rgba for highlight
    const hex = color.replace("#", "");
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return {
      size: baseSize * 4,
      color: `rgba(${r}, ${g}, ${b}, 0.35)`
    };
  }
  return {
    size: baseSize,
    color
  };
}

function getCanvasPoint(event) {
  const rect = annotationCanvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width,
    y: (event.clientY - rect.top) / rect.height
  };
}

function drawStroke(context, stroke) {
  if (stroke.points.length === 0) return;
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = stroke.color;
  
  const w = annotationCanvas.width;
  const h = annotationCanvas.height;
  
  const scale = stroke.baseWidth ? w / stroke.baseWidth : 1;
  context.lineWidth = stroke.size * scale;
  
  context.globalCompositeOperation = "source-over";
  context.beginPath();
  
  const getX = (p) => p.x * w;
  const getY = (p) => p.y * h;

  const p0 = stroke.points[0];
  context.moveTo(getX(p0), getY(p0));

  stroke.points.slice(1).forEach((point) => {
    context.lineTo(getX(point), getY(point));
  });

  if (stroke.points.length === 1) {
    context.lineTo(getX(p0) + 0.01, getY(p0) + 0.01);
  }

  context.stroke();
  context.restore();
}

function redrawAnnotationLayer() {
  annotationCtx.clearRect(0, 0, annotationCanvas.width, annotationCanvas.height);
  if (pageStates[pageNum] && pageStates[pageNum].strokes) {
    pageStates[pageNum].strokes.forEach((stroke) => drawStroke(annotationCtx, stroke));
  }
  renderBookmarks();
}

function syncCanvasShell() {
  const rect = canvas.getBoundingClientRect();
  const displayWidth = rect.width || parseFloat(canvas.style.width) || 0;
  const displayHeight = rect.height || parseFloat(canvas.style.height) || 0;
  const outputScale = window.devicePixelRatio || 1;

  annotationCanvas.width = Math.max(1, Math.round(displayWidth * outputScale));
  annotationCanvas.height = Math.max(1, Math.round(displayHeight * outputScale));
  annotationCanvas.style.width = `${displayWidth}px`;
  annotationCanvas.style.height = `${displayHeight}px`;
}

// Bind drawing events
let draftStroke = null;
let isDrawing = false;

annotationCanvas.addEventListener("pointerdown", (event) => {
  if (currentTool === "pan") return;
  isDrawing = true;
  const { color, size } = getStrokeSettings();
  const point = getCanvasPoint(event);
  draftStroke = { color, size, baseWidth: annotationCanvas.width, normalized: true, points: [point] };
  annotationCanvas.setPointerCapture(event.pointerId);
  drawStroke(annotationCtx, draftStroke);
});

annotationCanvas.addEventListener("pointermove", (event) => {
  if (!isDrawing || !draftStroke) return;
  draftStroke.points.push(getCanvasPoint(event));
  redrawAnnotationLayer();
  drawStroke(annotationCtx, draftStroke);
});

const finishStroke = (event) => {
  if (!isDrawing || !draftStroke) return;
  if (event && event.type !== "pointercancel" && event.type !== "pointerleave") {
    draftStroke.points.push(getCanvasPoint(event));
  }
  if (!pageStates[pageNum]) pageStates[pageNum] = { strokes: [] };
  pageStates[pageNum].strokes.push(draftStroke);
  draftStroke = null;
  isDrawing = false;
  redrawAnnotationLayer();
};

annotationCanvas.addEventListener("pointerup", finishStroke);
annotationCanvas.addEventListener("pointerleave", finishStroke);
annotationCanvas.addEventListener("pointercancel", finishStroke);
annotationCanvas.addEventListener("contextmenu", (event) => event.preventDefault());

/**
 * Get page info from document, resize canvas accordingly, and render page.
 */
function renderPage(num) {
  pageRendering = true;
  
  pdfDoc.getPage(num).then((page) => {
    const viewport = page.getViewport({ scale: currentScale });
    const outputScale = window.devicePixelRatio || 1;
    lastRenderedScale = currentScale;
    
    // Setup PDF Canvas
    canvas.width = Math.floor(viewport.width * outputScale);
    canvas.height = Math.floor(viewport.height * outputScale);
    canvas.style.width = Math.floor(viewport.width) + "px";
    canvas.style.height = Math.floor(viewport.height) + "px";
    const transform = outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : null;
    const renderContext = { canvasContext: ctx, transform: transform, viewport: viewport };
    const renderTask = page.render(renderContext);
    
    renderTask.promise.then(() => {
      syncZoomLabel(currentScale);
      syncCanvasShell();
      redrawAnnotationLayer();
      pageRendering = false;
      if (pageNumPending !== null) {
        renderPage(pageNumPending);
        pageNumPending = null;
      }
    });
  });

  if (pageNumInput) pageNumInput.value = num;
}

function queueRenderPage(num) {
  if (pageRendering) {
    pageNumPending = num;
  } else {
    renderPage(num);
  }
}

// Custom Color Picker Logic
if (colorPickerBtn && colorDropdown) {
  colorPickerBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    colorDropdown.classList.toggle("is-hidden");
  });

  // Close dropdown when clicking outside
  document.addEventListener("click", (e) => {
    if (!colorPickerBtn.contains(e.target) && !colorDropdown.contains(e.target)) {
      colorDropdown.classList.add("is-hidden");
    }
  });

  colorOptions.forEach((opt) => {
    opt.addEventListener("click", (e) => {
      e.stopPropagation();
      const color = opt.getAttribute("data-c");
      
      // Update hidden input and button color
      if (strokeColorInput) strokeColorInput.value = color;
      colorPickerBtn.style.background = color;
      
      // Update active styling
      colorOptions.forEach(o => {
        o.style.border = "1px solid rgba(255,255,255,0.2)";
        o.style.boxShadow = "none";
      });
      opt.style.border = "none";
      opt.style.boxShadow = "0 0 0 2px var(--surface), 0 0 0 4px var(--text)";
      
      // Close dropdown
      colorDropdown.classList.add("is-hidden");
    });
  });
}

// Custom Stroke Width Logic
if (strokeWidthBtn && widthDropdown) {
  strokeWidthBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    widthDropdown.classList.toggle("is-hidden");
    if (colorDropdown) colorDropdown.classList.add("is-hidden");
  });

  document.addEventListener("click", (e) => {
    if (!strokeWidthBtn.contains(e.target) && !widthDropdown.contains(e.target)) {
      widthDropdown.classList.add("is-hidden");
    }
  });

  widthOptions.forEach((opt) => {
    opt.addEventListener("click", (e) => {
      e.stopPropagation();
      const width = opt.getAttribute("data-w");
      if (strokeWidthInput) strokeWidthInput.value = width;
      
      widthOptions.forEach(o => {
        o.classList.remove("active");
        o.style.background = "transparent";
      });
      opt.classList.add("active");
      opt.style.background = "rgba(0,0,0,0.1)";
      
      widthDropdown.classList.add("is-hidden");
    });
  });
}

if (pageNumInput) {
  pageNumInput.addEventListener("change", (e) => {
    let val = parseInt(e.target.value);
    if (isNaN(val)) val = pageNum;
    if (val < 1) val = 1;
    if (pdfDoc && val > pdfDoc.numPages) val = pdfDoc.numPages;
    pageNum = val;
    queueRenderPage(pageNum);
  });
}

function stopDrawing() {
  if (pageNum <= 1) return;
  pageNum--;
  queueRenderPage(pageNum);
}

function onPrevPage() {
  if (pageNum <= 1) return;
  pageNum--;
  queueRenderPage(pageNum);
}

function onNextPage() {
  if (pageNum >= pdfDoc.numPages) return;
  pageNum++;
  queueRenderPage(pageNum);
}

async function loadViewer() {
  if (!currentFile) {
    setMessage("No PDF file was provided.", "error");
    return;
  }
  setMessage("Loading PDF...");
  
  try {
    const loadingTask = pdfjsLib.getDocument({
      url: currentFile,
      disableAutoFetch: false,
      disableStream: false
    });
    
    pdfDoc = await loadingTask.promise;
    setMessage("");
    pageCountSpan.textContent = pdfDoc.numPages;
    queueRenderPage(pageNum);
  } catch (error) {
    console.error(error);
    setMessage("This PDF could not be opened. Some external hosts block in-browser rendering.", "error");
  }
}

export function openPdf(file, title, meta) {
  currentFile = file;
  viewerTitle.textContent = title;
  viewerMeta.textContent = meta || "Read inside McCase.";
  modal.classList.remove("is-hidden");
  
  // Reset state
  pageNum = 1;
  pdfDoc = null;
  pageStates = {};
  loadBookmarks();
  setTool("pan");
  
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  annotationCtx.clearRect(0, 0, annotationCanvas.width, annotationCanvas.height);
  canvas.width = 0; canvas.height = 0;
  canvas.style.width = "0px";
  canvas.style.height = "0px";
  syncCanvasShell();
  
  syncZoomLabel();
  renderBookmarks();
  loadViewer();
}

window.openMcCasePdf = openPdf;

export function closePdf() {
  modal.classList.add("is-hidden");
  currentFile = "";
  pdfDoc = null;
  pageStates = {};
  bookmarkState = {};
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  annotationCtx.clearRect(0, 0, annotationCanvas.width, annotationCanvas.height);
  canvas.style.width = "0px";
  canvas.style.height = "0px";
  syncCanvasShell();
  renderBookmarks();
}

// Tool Event Listeners
toolButtons.forEach((button) => {
  button.addEventListener("click", () => setTool(button.dataset.tool));
});

undoStrokeButton.addEventListener("click", () => {
  if (pageStates[pageNum] && pageStates[pageNum].strokes.length) {
    pageStates[pageNum].strokes.pop();
    redrawAnnotationLayer();
  }
});

clearPageButton.addEventListener("click", () => {
  if (pageStates[pageNum]) {
    pageStates[pageNum].strokes = [];
    redrawAnnotationLayer();
  }
});

if (bookmarkPageButton) {
  bookmarkPageButton.addEventListener("click", () => {
    if (!pdfDoc) return;
    if (bookmarkState[pageNum]) {
      delete bookmarkState[pageNum];
    } else {
      bookmarkState[pageNum] = { page: pageNum, createdAt: Date.now() };
    }
    persistBookmarks();
    renderBookmarks();
  });
}

prevPageBtn.addEventListener("click", onPrevPage);
nextPageBtn.addEventListener("click", onNextPage);

zoomInButton.addEventListener("click", () => {
  const step = modal.classList.contains("is-fullscreen") ? 0.1 : 0.2;
  currentScale = Math.min(3.0, currentScale + step);
  if (pdfDoc) queueRenderPage(pageNum);
  else syncZoomLabel();
});

zoomOutButton.addEventListener("click", () => {
  const step = modal.classList.contains("is-fullscreen") ? 0.1 : 0.2;
  currentScale = Math.max(0.5, currentScale - step);
  if (pdfDoc) queueRenderPage(pageNum);
  else syncZoomLabel();
});

// Fullscreen handling
fullscreenToggle.addEventListener("click", () => {
  if (!document.fullscreenElement) {
    modal.requestFullscreen().catch(err => {
      console.log(`Error attempting to enable fullscreen: ${err.message}`);
    });
  } else {
    document.exitFullscreen();
  }
});

let preFullscreenScale = null;

document.addEventListener("fullscreenchange", () => {
  if (document.fullscreenElement === modal) {
    modal.classList.add("is-fullscreen");
    modal.classList.remove("show-sidebar");
    
    preFullscreenScale = currentScale;
    currentScale = 1.6;
    if (pdfDoc) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          queueRenderPage(pageNum);
        });
      });
    }
    
  } else {
    modal.classList.remove("is-fullscreen");
    modal.classList.remove("show-sidebar");
    
    // Restore previous zoom
    if (preFullscreenScale !== null) {
      currentScale = preFullscreenScale;
      preFullscreenScale = null;
      if (pdfDoc) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            queueRenderPage(pageNum);
          });
        });
      }
    }
  }
});

if (toggleSidebarBtn) {
  toggleSidebarBtn.addEventListener("click", () => {
    modal.classList.toggle("show-sidebar");
  });
}

closeBtn.addEventListener("click", closePdf);

modal.addEventListener("contextmenu", (event) => event.preventDefault());

document.addEventListener("keydown", (e) => {
  if (!modal.classList.contains("is-hidden")) {
    if (e.key === "ArrowRight") onNextPage();
    else if (e.key === "ArrowLeft") onPrevPage();
  }
});

document.addEventListener("click", (e) => {
  const btn = e.target.closest(".open-pdf-btn");
  if (btn) {
    e.preventDefault();
    openPdf(btn.dataset.file, btn.dataset.title, btn.dataset.meta);
  }
});

if (selectionOpenButton) {
  selectionOpenButton.addEventListener("click", (event) => {
    const file = selectionOpenButton.dataset.file;
    if (!file) return;
    event.preventDefault();
    openPdf(
      file,
      selectionOpenButton.dataset.title || "Consulting Case Book",
      selectionOpenButton.dataset.meta || "Read inside McCase."
    );
  });
}
