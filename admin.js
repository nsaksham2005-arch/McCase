const adminForm = document.querySelector("#adminForm");
const adminStatus = document.querySelector("#adminStatus");
const adminResult = document.querySelector("#adminResult");
const adminCollegeSelect = document.querySelector("#adminCollegeSelect");
const adminCollegeCustomWrap = document.querySelector("#adminCollegeCustomWrap");
const adminYearSelect = document.querySelector("#adminYearSelect");
const adminFormTitle = document.querySelector("#adminFormTitle");
const adminSubmitButton = document.querySelector("#adminSubmitButton");
const adminCancelButton = document.querySelector("#adminCancelButton");
const adminPublishedList = document.querySelector("#adminPublishedList");
const adminCatalogMeta = document.querySelector("#adminCatalogMeta");
const uploadEndpoint = window.MCCASE_SITE_CONFIG?.uploadEndpoint || "";
const catalogUrl = window.MCCASE_SITE_CONFIG?.catalogUrl || "";
const adminYears = ["2022", "2023", "2024", "2025"];

let catalogEntries = [];

function setStatus(message, tone = "default") {
  adminStatus.textContent = message;
  adminStatus.dataset.tone = tone;
}

function renderResult(payload) {
  const entry = payload.entry || {};
  adminResult.classList.remove("is-hidden");
  adminResult.innerHTML = `
    <p><strong>Saved:</strong> ${entry.title || "Untitled"}</p>
    <p><strong>College:</strong> ${entry.college || "-"}</p>
    <p><strong>Year:</strong> ${entry.year || "-"}</p>
    <p><strong>View link:</strong> <a href="${entry.downloadUrl || "#"}" target="_blank" rel="noreferrer">Open file</a></p>
  `;
}

function normalizeCatalogItems(items) {
  return items.map((item, index) => ({
    rowId: String(item.rowId || index + 2),
    title: item.title || "Untitled case book",
    college: item.college || "",
    year: String(item.year || ""),
    description: item.description || "",
    tags: Array.isArray(item.tags)
      ? item.tags
      : String(item.tags || "")
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
    fileType: item.fileType || "PDF",
    downloadUrl: item.downloadUrl || ""
  }));
}

function loadJsonp(url) {
  return new Promise((resolve, reject) => {
    const callbackName = `mcCaseAdminJsonp_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const separator = url.includes("?") ? "&" : "?";
    const script = document.createElement("script");
    const cleanup = () => {
      delete window[callbackName];
      script.remove();
    };

    window[callbackName] = (payload) => {
      cleanup();
      resolve(payload);
    };

    script.src = `${url}${separator}callback=${callbackName}`;
    script.onerror = () => {
      cleanup();
      reject(new Error("JSONP request failed."));
    };

    document.body.append(script);
  });
}

function setCollegeMode(value) {
  const showCustomField = value === "__new__";
  adminCollegeCustomWrap.classList.toggle("is-hidden", !showCustomField);
  const customInput = adminCollegeCustomWrap.querySelector("input");
  customInput.required = showCustomField;
  if (!showCustomField) {
    customInput.value = "";
  }
}

function getUsedYearsForCollege(college) {
  return new Set(
    catalogEntries
      .filter((entry) => entry.college === college)
      .map((entry) => entry.year)
  );
}

function updateYearAvailability() {
  const selectedCollege = adminCollegeSelect.value;
  const activeRowId = String(adminForm.elements.rowId.value || "").trim();
  const editingEntry = catalogEntries.find((entry) => entry.rowId === activeRowId);
  const usedYears = selectedCollege && selectedCollege !== "__new__"
    ? getUsedYearsForCollege(selectedCollege)
    : new Set();

  [...adminYearSelect.options].forEach((option) => {
    if (!option.value) {
      option.disabled = false;
      option.textContent = "Select a year";
      return;
    }

    const isUsedByAnotherEntry = usedYears.has(option.value)
      && !(editingEntry && editingEntry.college === selectedCollege && editingEntry.year === option.value);

    option.disabled = isUsedByAnotherEntry;
    option.textContent = isUsedByAnotherEntry ? `${option.value} (Published)` : option.value;
  });

  if (adminYearSelect.value && adminYearSelect.selectedOptions[0]?.disabled) {
    adminYearSelect.value = "";
  }
}

function populateCollegeSelect() {
  const colleges = [...new Set(catalogEntries.map((entry) => entry.college).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));

  const currentValue = adminCollegeSelect.value;
  adminCollegeSelect.innerHTML = `
    <option value="">Select a college</option>
    ${colleges.map((college) => `<option value="${college}">${college}</option>`).join("")}
    <option value="__new__">New college</option>
  `;

  if ([...adminCollegeSelect.options].some((option) => option.value === currentValue)) {
    adminCollegeSelect.value = currentValue;
  } else {
    adminCollegeSelect.value = "";
  }

  setCollegeMode(adminCollegeSelect.value);
  updateYearAvailability();
}

function renderPublishedEntries() {
  if (!catalogEntries.length) {
    adminCatalogMeta.textContent = "No published case books yet.";
    adminPublishedList.innerHTML = `<p class="admin-empty-state">Save your first entry from the form above.</p>`;
    return;
  }

  adminCatalogMeta.textContent = `${catalogEntries.length} case book${catalogEntries.length === 1 ? "" : "s"} live`;
  adminPublishedList.innerHTML = catalogEntries
    .slice()
    .sort((left, right) => left.college.localeCompare(right.college) || right.year.localeCompare(left.year))
    .map((entry) => `
      <article class="admin-entry-card">
        <div class="admin-entry-copy">
          <p class="admin-entry-kicker">${entry.college} · ${entry.year}</p>
          <h3>${entry.title}</h3>
          <p>${entry.description}</p>
          <div class="admin-entry-meta">
            <span>${entry.tags.length ? entry.tags.join(" • ") : "No tags"}</span>
            <a href="${entry.downloadUrl}" target="_blank" rel="noreferrer">Open link</a>
          </div>
        </div>
        <button class="button button-secondary admin-edit-button" type="button" data-row-id="${entry.rowId}">
          Edit
        </button>
      </article>
    `)
    .join("");
}

function resetForm() {
  adminForm.reset();
  adminForm.elements.rowId.value = "";
  adminFormTitle.textContent = "New case book";
  adminSubmitButton.textContent = "Save to catalog";
  adminCancelButton.classList.add("is-hidden");
  adminCollegeSelect.value = "";
  adminYearSelect.value = "";
  setCollegeMode("");
  updateYearAvailability();
}

function resolveCollegeName(formData) {
  const selectedCollege = String(formData.get("collegeSelect") || "").trim();
  if (selectedCollege === "__new__") {
    return String(formData.get("collegeCustom") || "").trim();
  }
  return selectedCollege;
}

function startEdit(rowId) {
  const entry = catalogEntries.find((item) => item.rowId === String(rowId));
  if (!entry) {
    setStatus("Could not find that published entry.", "error");
    return;
  }

  const hasCollegeOption = [...adminCollegeSelect.options].some((option) => option.value === entry.college);
  adminForm.elements.rowId.value = entry.rowId;
  adminForm.elements.title.value = entry.title;
  adminForm.elements.description.value = entry.description;
  adminForm.elements.tags.value = entry.tags.join(", ");
  adminForm.elements.downloadUrl.value = entry.downloadUrl;
  adminYearSelect.value = adminYears.includes(entry.year) ? entry.year : "";

  if (hasCollegeOption) {
    adminCollegeSelect.value = entry.college;
    setCollegeMode(entry.college);
  } else {
    adminCollegeSelect.value = "__new__";
    setCollegeMode("__new__");
    adminForm.elements.collegeCustom.value = entry.college;
  }

  updateYearAvailability();
  adminFormTitle.textContent = "Edit published case book";
  adminSubmitButton.textContent = "Update entry";
  adminCancelButton.classList.remove("is-hidden");
  setStatus(`Editing ${entry.college} ${entry.year}.`, "warning");
  adminForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function refreshCatalog() {
  if (!catalogUrl) {
    adminCatalogMeta.textContent = "Add catalogUrl to site-config.js.";
    adminPublishedList.innerHTML = `<p class="admin-empty-state">The admin page cannot load colleges until the catalog endpoint is configured.</p>`;
    return;
  }

  const payload = await loadJsonp(catalogUrl);
  const items = Array.isArray(payload) ? payload : payload.items;
  catalogEntries = Array.isArray(items) ? normalizeCatalogItems(items) : [];
  populateCollegeSelect();
  renderPublishedEntries();
}

adminForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!uploadEndpoint) {
    setStatus("Add your deployed Apps Script URL to site-config.js first.", "warning");
    return;
  }

  const formData = new FormData(adminForm);
  setStatus("Saving catalog entry...", "loading");

  try {
    const college = resolveCollegeName(formData);
    const params = new URLSearchParams({
      mode: "save",
      rowId: String(formData.get("rowId") || "").trim(),
      college,
      year: String(formData.get("year") || "").trim(),
      title: String(formData.get("title") || "").trim(),
      description: String(formData.get("description") || "").trim(),
      tags: String(formData.get("tags") || "")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
        .join(", "),
      downloadUrl: String(formData.get("downloadUrl") || "").trim()
    });

    const result = await loadJsonp(`${uploadEndpoint}?${params.toString()}`);
    if (result.ok === false) {
      throw new Error(result.error || "Save failed.");
    }

    renderResult(result);
    resetForm();
    await refreshCatalog();
    setStatus("Catalog entry saved.", "success");
  } catch (error) {
    setStatus(error.message || "Save failed.", "error");
  }
});

adminCollegeSelect?.addEventListener("change", (event) => {
  setCollegeMode(event.target.value);
  updateYearAvailability();
});

adminCancelButton?.addEventListener("click", () => {
  resetForm();
  setStatus("Edit cancelled.", "default");
});

adminPublishedList?.addEventListener("click", (event) => {
  const editButton = event.target.closest(".admin-edit-button");
  if (!editButton) {
    return;
  }
  startEdit(editButton.dataset.rowId);
});

refreshCatalog()
  .then(() => {
    setStatus("Catalog ready.", "default");
  })
  .catch((error) => {
    adminCatalogMeta.textContent = "Catalog could not be loaded.";
    adminPublishedList.innerHTML = `<p class="admin-empty-state">Published entries could not be loaded right now.</p>`;
    setStatus(error.message || "Catalog load failed.", "error");
  });
