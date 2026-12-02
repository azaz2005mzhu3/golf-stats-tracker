import {
  validateRound,
  normalizeRound,
  roundStatistics,
  recentStatistics,
  formatPercent
} from "./statistics.js";
import { searchCourseImage } from "./course-images.js";

const STORAGE_KEY = "golf-stats-tracker.rounds.v1";
const form = document.querySelector("#round-form");
const courseNameInput = document.querySelector("#courseName");
const courseImagePreview = document.querySelector("#course-image-preview");
const roundList = document.querySelector("#round-list");
const emptyState = document.querySelector("#empty-state");
const analyzeButton = document.querySelector("#analyze-button");
const analysisOutput = document.querySelector("#analysis-output");
const analysisPrompt = document.querySelector("#analysis-prompt");
const recentSummary = document.querySelector("#recent-summary");
const cancelEditButton = document.querySelector("#cancel-edit-button");
let rounds = loadRounds();
let analysisPending = false;
let courseImageTimer;
let courseImageController;
let courseImageSearchId = 0;

function loadRounds() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function saveRounds() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rounds));
}

function getSortedRounds() {
  return [...rounds].sort((a, b) => b.date.localeCompare(a.date));
}

function createTextElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

function renderCourseImageMessage(message, state) {
  courseImagePreview.replaceChildren();
  courseImagePreview.className = `course-image-preview ${state}`;
  const paragraph = document.createElement("p");
  if (state === "loading") {
    const spinner = document.createElement("span");
    spinner.className = "course-image-spinner";
    spinner.setAttribute("aria-hidden", "true");
    paragraph.append(spinner, document.createTextNode(message));
  } else {
    paragraph.textContent = message;
  }
  courseImagePreview.append(paragraph);
  courseImagePreview.hidden = false;
}

function renderCourseImage(imageData, courseName, requestId) {
  courseImagePreview.replaceChildren();
  courseImagePreview.className = "course-image-preview";
  const figure = document.createElement("figure");
  figure.className = "course-image-card";

  const image = document.createElement("img");
  image.src = imageData.imageUrl;
  image.alt = `Possible course photo for ${courseName}: ${imageData.title}`;
  image.loading = "lazy";
  image.addEventListener("error", () => {
    if (requestId === courseImageSearchId) {
      renderCourseImageMessage(
        "The Wikimedia Commons photo could not be loaded. You can still save the round.",
        "error"
      );
    }
  }, { once: true });

  const caption = document.createElement("figcaption");
  const sourceLink = createTextElement("a", "course-image-title", `Possible match: ${imageData.title}`);
  sourceLink.href = imageData.pageUrl;
  sourceLink.target = "_blank";
  sourceLink.rel = "noopener noreferrer";
  caption.append(sourceLink);
  const credit = createTextElement(
    "p",
    "course-image-credit",
    [imageData.artist && `Photo by ${imageData.artist}`, imageData.license]
      .filter(Boolean)
      .join(" · ") || "Wikimedia Commons"
  );
  caption.append(credit);
  figure.append(image, caption);
  courseImagePreview.append(figure);
  courseImagePreview.hidden = false;
}

async function loadCourseImage(courseName, requestId) {
  const controller = new AbortController();
  courseImageController = controller;
  try {
    const image = await searchCourseImage(courseName, controller.signal);
    if (requestId !== courseImageSearchId) return;
    if (image) {
      renderCourseImage(image, courseName, requestId);
    } else {
      renderCourseImageMessage(
        "No possible course photo was found on Wikimedia Commons. You can still save the round.",
        "empty"
      );
    }
  } catch {
    if (controller.signal.aborted || requestId !== courseImageSearchId) return;
    renderCourseImageMessage(
      "Could not search Wikimedia Commons right now. You can still save the round.",
      "error"
    );
  } finally {
    if (requestId === courseImageSearchId) courseImageController = null;
  }
}

function scheduleCourseImageSearch(value) {
  window.clearTimeout(courseImageTimer);
  courseImageController?.abort();
  courseImageController = null;
  const requestId = ++courseImageSearchId;
  const courseName = value.trim();
  if (courseName.length < 3) {
    courseImagePreview.replaceChildren();
    courseImagePreview.hidden = true;
    return;
  }

  renderCourseImageMessage("Searching Wikimedia Commons…", "loading");
  courseImageTimer = window.setTimeout(() => {
    loadCourseImage(courseName, requestId);
  }, 500);
}

function clearCourseImageSearch() {
  window.clearTimeout(courseImageTimer);
  courseImageController?.abort();
  courseImageController = null;
  courseImageSearchId += 1;
  courseImagePreview.replaceChildren();
  courseImagePreview.hidden = true;
}

courseNameInput.addEventListener("input", () => {
  scheduleCourseImageSearch(courseNameInput.value);
});

function renderRounds() {
  const sorted = getSortedRounds();
  roundList.replaceChildren();
  emptyState.hidden = sorted.length > 0;
  analyzeButton.disabled = sorted.length === 0 || analysisPending;
  analysisPrompt.hidden = sorted.length > 0;

  if (sorted.length > 0) {
    const recent = sorted.slice(0, 5);
    const stats = recentStatistics(recent);
    recentSummary.textContent =
      `${recent.length} recent round${recent.length === 1 ? "" : "s"}: ` +
      `fairways ${formatPercent(stats.fairwayRate)}, GIR ${formatPercent(stats.girRate)}, ` +
      `putts per hole ${stats.puttsPerHole?.toFixed(2) ?? "N/A"}, ` +
      `${stats.shortPuttsMissed} missed putts from within 5 feet.`;
  } else {
    recentSummary.textContent = "";
  }

  for (const round of sorted) {
    const stats = roundStatistics(round);
    const card = document.createElement("article");
    card.className = "round-card";

    const header = document.createElement("div");
    header.className = "round-card-header";
    const title = createTextElement("h3", "", round.courseName);
    const actions = document.createElement("div");
    actions.className = "round-card-actions";
    const edit = createTextElement("button", "", "Edit");
    edit.type = "button";
    edit.addEventListener("click", () => startEdit(round));
    const remove = createTextElement("button", "", "Delete");
    remove.type = "button";
    remove.addEventListener("click", () => deleteRound(round.id));
    actions.append(edit, remove);
    header.append(title, actions);

    const dateLine = createTextElement("p", "", `${round.date} · ${round.holeCount} holes`);
    const statGrid = document.createElement("div");
    statGrid.className = "stat-grid";
    const statsData = [
      ["Fairway rate", `${round.fairwaysHit}/${round.fairwayOpportunities} (${formatPercent(stats.fairwayRate)})`],
      ["GIR", `${round.girCount}/${round.holeCount} (${formatPercent(stats.girRate)})`],
      ["Putts per hole", stats.puttsPerHole.toFixed(2)],
      ["Missed from within 5 ft", String(round.shortPuttsMissed)]
    ];
    for (const [label, value] of statsData) {
      const stat = document.createElement("div");
      stat.className = "stat";
      stat.append(createTextElement("span", "stat-label", label),
        createTextElement("strong", "", value));
      statGrid.append(stat);
    }

    card.append(header, dateLine, statGrid);
    roundList.append(card);
  }
}

function clearErrors() {
  for (const error of document.querySelectorAll(".field-error")) error.textContent = "";
  for (const input of form.querySelectorAll("input")) input.removeAttribute("aria-invalid");
}

function readForm() {
  const values = {};
  for (const input of form.querySelectorAll("input[name]")) values[input.name] = input.value;
  return values;
}

function syncIntegerInputCache() {
  for (const input of form.querySelectorAll('input[inputmode="numeric"]')) {
    input.dataset.lastValidValue = input.value;
  }
}

for (const input of form.querySelectorAll('input[inputmode="numeric"]')) {
  input.dataset.lastValidValue = input.value;
  input.addEventListener("beforeinput", (event) => {
    if (event.inputType.startsWith("delete")) return;
    const inserted = event.data ?? event.dataTransfer?.getData("text");
    if (inserted && /\D/.test(inserted)) event.preventDefault();
  });
  input.addEventListener("paste", (event) => {
    const pasted = event.clipboardData?.getData("text") ?? "";
    if (!/^\d+$/.test(pasted)) event.preventDefault();
  });
  input.addEventListener("input", () => {
    if (/^\d*$/.test(input.value)) {
      input.dataset.lastValidValue = input.value;
    } else {
      input.value = input.dataset.lastValidValue ?? "";
    }
  });
}

function showErrors(errors) {
  clearErrors();
  for (const [field, message] of Object.entries(errors)) {
    const error = document.querySelector(`[data-error-for="${field}"]`);
    const input = form.elements[field];
    if (error) error.textContent = message;
    if (input) input.setAttribute("aria-invalid", "true");
  }
  form.querySelector('[aria-invalid="true"]')?.focus();
}

function resetForm() {
  form.reset();
  syncIntegerInputCache();
  clearCourseImageSearch();
  document.querySelector("#round-id").value = "";
  document.querySelector("#form-heading").textContent = "Add a round";
  cancelEditButton.hidden = true;
  clearErrors();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = readForm();
  const errors = validateRound(values);
  if (Object.keys(errors).length > 0) {
    showErrors(errors);
    return;
  }

  const existingId = document.querySelector("#round-id").value;
  const round = normalizeRound(values, existingId || undefined);
  if (existingId) {
    rounds = rounds.map((item) => item.id === existingId ? round : item);
  } else {
    rounds.push(round);
  }
  saveRounds();
  resetForm();
  renderRounds();
});

function startEdit(round) {
  document.querySelector("#round-id").value = round.id;
  document.querySelector("#form-heading").textContent = "Edit round";
  cancelEditButton.hidden = false;
  for (const [field, value] of Object.entries(round)) {
    if (form.elements[field]) form.elements[field].value = value;
  }
  syncIntegerInputCache();
  scheduleCourseImageSearch(courseNameInput.value);
  clearErrors();
  document.querySelector("#round-entry").scrollIntoView({ behavior: "smooth", block: "start" });
  form.elements.date.focus();
}

function deleteRound(id) {
  const round = rounds.find((item) => item.id === id);
  if (!round || !window.confirm(`Delete the round at ${round.courseName}?`)) return;
  rounds = rounds.filter((item) => item.id !== id);
  saveRounds();
  if (document.querySelector("#round-id").value === id) resetForm();
  renderRounds();
  analysisOutput.replaceChildren();
}

cancelEditButton.addEventListener("click", resetForm);
document.querySelector("#new-round-button").addEventListener("click", () => {
  resetForm();
  document.querySelector("#round-entry").scrollIntoView({ behavior: "smooth", block: "start" });
  form.elements.date.focus();
});

function setLoading() {
  analysisPending = true;
  analyzeButton.disabled = true;
  analyzeButton.textContent = "Analyzing...";
  analysisOutput.className = "analysis-output loading";
  analysisOutput.textContent = "Analyzing the most recent rounds. Saved records remain available.";
  renderRounds();
}

function setIdle() {
  analysisPending = false;
  analyzeButton.textContent = "Analyze recent rounds";
  renderRounds();
}

function renderAnalysisError(message, canRetry = true) {
  analysisOutput.className = "analysis-output";
  analysisOutput.replaceChildren();
  const error = document.createElement("div");
  error.className = "analysis-error";
  error.append(createTextElement("p", "", message));
  if (canRetry) {
    const retry = createTextElement("button", "primary-button", "Retry analysis");
    retry.type = "button";
    retry.addEventListener("click", analyzeRounds);
    error.append(retry);
  }
  analysisOutput.append(error);
}

function renderAnalysis(text, truncated) {
  analysisOutput.className = "analysis-output";
  analysisOutput.replaceChildren();
  const result = document.createElement("div");
  result.className = "analysis-result";

  if (truncated) {
    result.append(createTextElement(
      "p",
      "truncated-note",
      "Incomplete response: the model service reported a truncated answer. Retry to request a complete response."
    ));
  }

  const lines = String(text).split(/\n+/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const heading = /^#{1,3}\s+/.test(trimmed);
    const bullet = /^[-*]\s+/.test(trimmed);
    const clean = trimmed.replace(/^#{1,3}\s+/, "").replace(/^[-*]\s+/, "");
    result.append(createTextElement(heading ? "h3" : "p", "", bullet ? `• ${clean}` : clean));
  }
  analysisOutput.append(result);
}

async function analyzeRounds() {
  if (analysisPending) return;
  const selected = getSortedRounds().slice(0, 5);
  if (selected.length === 0) {
    renderAnalysisError("Add a round before requesting analysis.");
    return;
  }

  const payloadRounds = selected.map((round) => {
    const stats = roundStatistics(round);
    return { ...round, statistics: stats };
  });
  const recent = recentStatistics(selected);

  setLoading();
  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rounds: payloadRounds,
        recentStatistics: recent
      })
    });

    if (!response.ok) {
      let message = "The analysis request failed. Your saved rounds are still available.";
      try {
        const body = await response.json();
        if (body?.error) message = body.error;
      } catch {}
      renderAnalysisError(message);
      return;
    }

    let body;
    try {
      body = await response.json();
    } catch {
      renderAnalysisError("The server returned an unreadable response. Retry the analysis.");
      return;
    }
    renderAnalysis(body.analysis || "No analysis was returned. Please retry.", Boolean(body.truncated));
  } catch {
    renderAnalysisError("The network request failed. Check your connection and retry.");
  } finally {
    setIdle();
  }
}

analyzeButton.addEventListener("click", analyzeRounds);
renderRounds();
