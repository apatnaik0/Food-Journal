const IMAGE_COUNT = 127;
const imagePaths = Array.from({ length: IMAGE_COUNT }, (_, index) => {
  const number = String(index + 1).padStart(3, "0");
  return `images/food-webp/food-${number}.webp`;
});

const state = {
  activeFilter: "all",
  activeImage: null,
  entries: {},
};

const grid = document.querySelector("#photoGrid");
const entryCount = document.querySelector("#entryCount");
const dialog = document.querySelector("#entryDialog");
const dialogImage = document.querySelector("#dialogImage");
const dialogImageName = document.querySelector("#dialogImageName");
const dialogTitle = document.querySelector("#dialogTitle");
const titleText = document.querySelector("#titleText");
const dateText = document.querySelector("#dateText");
const categoryText = document.querySelector("#categoryText");
const placeText = document.querySelector("#placeText");
const notesText = document.querySelector("#notesText");
const tagsText = document.querySelector("#tagsText");

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    state.activeFilter = tab.dataset.filter;
    document.querySelectorAll(".tab").forEach((item) => {
      item.classList.toggle("active", item === tab);
    });
    renderGrid();
  });
});

document.querySelector("#closeDialog").addEventListener("click", () => {
  dialog.close();
});

async function loadEntries() {
  try {
    const response = await fetch("entries.json", { cache: "no-store" });
    if (response.ok) {
      return await response.json();
    }
  } catch {
    return {};
  }

  return {};
}

function renderGrid() {
  const visibleImages = imagePaths
    .filter((path) => {
      const category = state.entries[path]?.category || "unsorted";
      return state.activeFilter === "all" || category === state.activeFilter;
    })
    .sort(compareEntries);

  entryCount.textContent = `${visibleImages.length} photo${visibleImages.length === 1 ? "" : "s"}`;
  grid.innerHTML = "";

  const fragment = document.createDocumentFragment();
  visibleImages.forEach((path) => {
    const entry = state.entries[path] || {};
    const category = entry.category || "unsorted";
    const card = document.createElement("button");
    card.className = "photo-card";
    card.type = "button";
    card.addEventListener("click", () => openEntry(path));

    const image = document.createElement("img");
    image.src = path;
    image.alt = entry.title || "Food journal photo";
    image.loading = "lazy";

    const meta = document.createElement("span");
    meta.className = "card-meta";
    meta.innerHTML = `
      <span class="badge ${category}">${categoryLabel(category)}</span>
      <span class="card-title">${escapeHtml(entry.title || imageName(path))}</span>
      <span class="card-date">${escapeHtml(formatDate(entry.date) || "No date yet")}</span>
      <span class="card-place">${escapeHtml(entry.place || "No restaurant/context yet")}</span>
      <span class="card-notes">${escapeHtml(entry.notes || "Add notes for this food entry.")}</span>
    `;

    card.append(image, meta);
    fragment.append(card);
  });

  grid.append(fragment);
}

function openEntry(path) {
  const entry = state.entries[path] || {};
  state.activeImage = path;

  dialogImage.src = path;
  dialogImage.alt = entry.title || "Food journal photo";
  dialogImageName.textContent = imageName(path);
  dialogTitle.textContent = entry.title || imageName(path);
  titleText.textContent = entry.title || imageName(path);
  dateText.textContent = formatDate(entry.date) || "No date listed";
  categoryText.textContent = categoryLabel(entry.category || "unsorted");
  placeText.textContent = entry.place || "No restaurant/context listed";
  notesText.textContent = entry.notes || "No notes listed";
  tagsText.textContent = Array.isArray(entry.tags) && entry.tags.length
    ? entry.tags.join(", ")
    : "No tags listed";

  dialog.showModal();
}

function imageName(path) {
  return path.split("/").pop().replace(".webp", "");
}

function categoryLabel(category) {
  if (category === "cooked") return "Cooked";
  if (category === "outside") return "Ate Outside";
  return "Unsorted";
}

function compareEntries(pathA, pathB) {
  const entryA = state.entries[pathA] || {};
  const entryB = state.entries[pathB] || {};
  const dateA = entryA.date || "";
  const dateB = entryB.date || "";

  if (dateA !== dateB) {
    if (!dateA) return 1;
    if (!dateB) return -1;
    return dateB.localeCompare(dateA);
  }

  const titleA = entryA.title || imageName(pathA);
  const titleB = entryB.title || imageName(pathB);
  return titleA.localeCompare(titleB, undefined, { sensitivity: "base" });
}

function formatDate(value) {
  if (!value) return "";
  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return value;
  return `${month}/${day}/${year}`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    }[char];
  });
}

async function init() {
  state.entries = await loadEntries();
  renderGrid();
}

init();
