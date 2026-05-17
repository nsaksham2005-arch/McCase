const defaultCaseBooks = [
  {
    title: "Wharton Consulting Club Case Book",
    college: "Wharton",
    year: "2024",
    description: "Broad mix of profitability, market entry, growth strategy, and operations cases.",
    tags: ["Strategy", "Market Entry", "Profitability"],
    fileType: "PDF",
    downloadUrl: "https://example.com/wharton-2024-case-book.pdf"
  },
  {
    title: "Kellogg Management Consulting Case Book",
    college: "Kellogg",
    year: "2023",
    description: "Popular structured interview cases with strong candidate-led frameworks.",
    tags: ["Candidate-led", "Frameworks", "Interview Prep"],
    fileType: "PDF",
    downloadUrl: "https://example.com/kellogg-2023-case-book.pdf"
  },
  {
    title: "Chicago Booth Consulting Case Book",
    college: "Chicago Booth",
    year: "2024",
    description: "Balanced set of quantitative and qualitative cases used in consulting club prep.",
    tags: ["Quant", "Operations", "Corporate Strategy"],
    fileType: "PDF",
    downloadUrl: "https://example.com/booth-2024-case-book.pdf"
  },
  {
    title: "INSEAD Case Book",
    college: "INSEAD",
    year: "2022",
    description: "Internationally oriented cases with strong coverage across industries and regions.",
    tags: ["Global", "Industry Mix", "Practice Cases"],
    fileType: "PDF",
    downloadUrl: "https://example.com/insead-2022-case-book.pdf"
  },
  {
    title: "Harvard Case Interview Guide",
    college: "Harvard",
    year: "2021",
    description: "Classic consulting prep guide with foundational case structures and drills.",
    tags: ["Beginner", "Core Cases", "Interview Guide"],
    fileType: "PDF",
    downloadUrl: "https://example.com/harvard-2021-case-guide.pdf"
  },
  {
    title: "Darden Consulting Club Case Book",
    college: "Darden",
    year: "2023",
    description: "Well-known for concise frameworks and cases suited to live mock interviews.",
    tags: ["Frameworks", "Mocks", "Consulting Club"],
    fileType: "PDF",
    downloadUrl: "https://example.com/darden-2023-case-book.pdf"
  },
  {
    title: "IIM Bangalore Consulting Case Book",
    college: "IIM Bangalore",
    year: "2022",
    description: "Local hosted case book opened directly inside the McCase reader for in-site practice.",
    tags: ["India", "Reader", "Hosted PDF"],
    fileType: "PDF",
    downloadUrl: "./Casebooks/IIM Bangalore - 2022.pdf"
  },
  {
    title: "IIM Ahmedabad Consulting Prep Book",
    college: "IIM Ahmedabad",
    year: "2022",
    description: "Local test entry wired to the uploaded 2022 case book PDF for repository validation.",
    tags: ["India", "Case Book", "Repository"],
    fileType: "PDF",
    downloadUrl: "https://jumpshare.com/s/XVl1Olep8nU8f0F8fl2q"
  },
  {
    title: "IIM Ahmedabad Consulting Prep Book",
    college: "IIM Ahmedabad",
    year: "2024",
    description: "Interview-focused collection with Indian business context and structured practice sets.",
    tags: ["India", "Structured Thinking", "Case Practice"],
    fileType: "PDF",
    downloadUrl: "https://example.com/iima-2024-consulting-book.pdf"
  },
  {
    title: "ISB Consulting Club Case Book",
    college: "ISB",
    year: "2023",
    description: "Short and approachable resource for management consulting recruiting preparation.",
    tags: ["Interview Prep", "Club Resource", "Practice"],
    fileType: "PDF",
    downloadUrl: "https://example.com/isb-2023-case-book.pdf"
  },
  {
    title: "London Business School Consulting Case Book",
    college: "LBS",
    year: "2024",
    description: "Modern case collection covering growth, pricing, and private equity style prompts.",
    tags: ["Pricing", "Growth", "Private Equity"],
    fileType: "PDF",
    downloadUrl: "https://example.com/lbs-2024-case-book.pdf"
  }
];

let caseBooks = [...defaultCaseBooks];

const searchInput = document.querySelector("#searchInput");
const collegeFilter = document.querySelector("#collegeFilter");
const yearFilter = document.querySelector("#yearFilter");
const resultsGrid = document.querySelector("#resultsGrid");
const resultsSummary = document.querySelector("#resultsSummary");
const chipBar = document.querySelector("#chipBar");
const detailTitle = document.querySelector("#detailTitle");
const detailDescription = document.querySelector("#detailDescription");
const detailTags = document.querySelector("#detailTags");
const detailMeta = document.querySelector("#detailMeta");
const detailDownload = document.querySelector("#detailDownload");
const topbar = document.querySelector(".topbar");
const customDropdowns = [...document.querySelectorAll(".custom-dropdown")];

const repositoryYears = ["2022", "2023", "2024", "2025"];

let activeChip = "all";
let activeSelectionKey = "";

function normalizeCatalogItems(items) {
  return items.map((item) => ({
    title: item.title || "Untitled case book",
    college: item.college || "Unknown college",
    year: String(item.year || ""),
    description: item.description || "",
    tags: Array.isArray(item.tags)
      ? item.tags
      : String(item.tags || "")
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
    fileType: item.fileType || "PDF",
    downloadUrl: item.downloadUrl || "#"
  }));
}

function mergeCatalogItems(remoteItems) {
  const merged = new Map();

  remoteItems.forEach((item) => {
    const key = `${item.college}::${item.year}::${item.title}`;
    merged.set(key, item);
  });

  defaultCaseBooks.forEach((item) => {
    const key = `${item.college}::${item.year}::${item.title}`;
    merged.set(key, item);
  });

  return [...merged.values()];
}

function loadJsonp(url) {
  return new Promise((resolve, reject) => {
    const callbackName = `mcCaseJsonp_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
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

async function loadCaseBooks() {
  const catalogUrl = window.MCCASE_SITE_CONFIG?.catalogUrl;
  if (!catalogUrl) {
    return;
  }

  try {
    const payload = await loadJsonp(catalogUrl);
    const items = Array.isArray(payload) ? payload : payload.items;
    if (Array.isArray(items) && items.length > 0) {
      caseBooks = mergeCatalogItems(normalizeCatalogItems(items));
    }
  } catch (error) {
    console.error("Unable to load remote catalog:", error);
  }
}

function uniqueValues(key) {
  return [...new Set(caseBooks.map((item) => item[key]))].sort((a, b) =>
    b.localeCompare(a, undefined, { numeric: true })
  );
}

function populateSelect(select, values) {
  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.append(option);
  });
}

function getDropdown(select) {
  return document.querySelector(`.custom-dropdown[data-target="${select.id}"]`);
}

function updateDropdownDisplay(select) {
  const dropdown = getDropdown(select);
  if (!dropdown) {
    return;
  }

  const selectedOption = select.options[select.selectedIndex];
  dropdown.querySelector(".dropdown-value").textContent = selectedOption ? selectedOption.textContent : "";
  [...dropdown.querySelectorAll(".dropdown-option")].forEach((option) => {
    option.classList.toggle("active", option.dataset.value === select.value);
  });
}

function buildDropdownOptions(select) {
  const dropdown = getDropdown(select);
  if (!dropdown) {
    return;
  }

  const panel = dropdown.querySelector(".dropdown-panel");
  panel.innerHTML = "";

  [...select.options].forEach((option) => {
    const button = document.createElement("button");
    button.className = "dropdown-option";
    button.type = "button";
    button.dataset.value = option.value;
    button.textContent = option.textContent;
    button.addEventListener("click", () => {
      setDropdownValue(select, option.value);
      closeDropdown(dropdown);
    });
    panel.append(button);
  });

  updateDropdownDisplay(select);
}

function closeDropdown(dropdown) {
  dropdown.classList.remove("open");
  dropdown.querySelector(".dropdown-trigger").setAttribute("aria-expanded", "false");
}

function closeAllDropdowns(exceptDropdown) {
  customDropdowns.forEach((dropdown) => {
    if (dropdown !== exceptDropdown) {
      closeDropdown(dropdown);
    }
  });
}

function setDropdownValue(select, value) {
  if (select.value === value) {
    updateDropdownDisplay(select);
    return;
  }

  select.value = value;
  updateDropdownDisplay(select);
  select.dispatchEvent(new Event("change", { bubbles: true }));
}

function populateChips(colleges) {
  const allChip = createChip("all", "All");
  allChip.classList.add("active");
  chipBar.append(allChip);

  colleges.forEach((college) => {
    chipBar.append(createChip(college, college));
  });
}

function createChip(value, label) {
  const button = document.createElement("button");
  button.className = "chip";
  button.type = "button";
  button.dataset.value = value;
  button.textContent = label;
  button.addEventListener("click", () => {
    activeChip = value;
    setDropdownValue(collegeFilter, value === "all" ? "all" : value);
    syncChipState();
  });
  return button;
}

function syncChipState() {
  [...chipBar.querySelectorAll(".chip")].forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.value === activeChip);
  });
}

function getFilteredBooks() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedCollege = collegeFilter.value;
  const selectedYear = yearFilter.value;

  return caseBooks.filter((book) => {
    const matchesQuery =
      query.length === 0 ||
      [book.title, book.college, book.year, book.description, ...book.tags]
        .join(" ")
        .toLowerCase()
        .includes(query);

    const matchesCollege = selectedCollege === "all" || book.college === selectedCollege;
    const matchesYear = selectedYear === "all" || book.year === selectedYear;
    const matchesChip = activeChip === "all" || book.college === activeChip;

    return matchesQuery && matchesCollege && matchesYear && matchesChip;
  });
}

function renderResults() {
  const books = getFilteredBooks();
  resultsGrid.innerHTML = "";

  if (books.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No case books match these filters yet. Try another college, year, or search term.";
    resultsGrid.append(empty);
  }

  const grouped = books.reduce((accumulator, book) => {
    if (!accumulator[book.college]) {
      accumulator[book.college] = [];
    }
    accumulator[book.college].push(book);
    return accumulator;
  }, {});

  Object.entries(grouped)
    .sort(([collegeA], [collegeB]) => collegeA.localeCompare(collegeB))
    .forEach(([college, collegeBooks], index) => {
      const row = document.createElement("article");
      row.className = "result-card glass-card";
      row.style.animationDelay = `${index * 45}ms`;

      const left = document.createElement("div");
      left.className = "card-topline";
      const collegeBadge = document.createElement("span");
      collegeBadge.className = "badge college-badge";
      collegeBadge.textContent = college;
      const countBadge = document.createElement("span");
      countBadge.className = "badge year-badge";
      countBadge.textContent = `${repositoryYears.length} year view`;
      left.append(collegeBadge, countBadge);

      const middle = document.createElement("div");
      const title = document.createElement("h3");
      title.className = "book-title";
      title.textContent = college;
      const description = document.createElement("p");
      description.className = "book-description";
      description.textContent = `Browse available case books from ${college} by clicking a year on the right.`;
      middle.append(title, description);

      const right = document.createElement("div");
      right.className = "year-button-row";

      repositoryYears.forEach((year) => {
        const book = collegeBooks.find((entry) => entry.year === year);
        const button = document.createElement("button");
        button.className = "year-button";
        button.type = "button";
        button.textContent = year;
        button.dataset.key = `${college}-${year}`;

        if (book) {
          button.addEventListener("click", () => selectBook(book, button.dataset.key));
          if (activeSelectionKey === button.dataset.key) {
            button.classList.add("active");
          }
        } else {
          button.classList.add("disabled");
          button.disabled = true;
        }

        right.append(button);
      });

      row.append(left, middle, right);
      resultsGrid.append(row);
    });

  const collegeCount = Object.keys(grouped).length;
  resultsSummary.textContent = `${collegeCount} college${collegeCount === 1 ? "" : "s"} and ${books.length} case book${books.length === 1 ? "" : "s"} shown.`;
}

function selectBook(book, key) {
  activeSelectionKey = key;
  detailTitle.textContent = `${book.college} ${book.year}`;
  detailDescription.textContent = book.description;
  detailMeta.textContent = `${book.fileType} • ${book.title}`;
  detailDownload.href = getBookActionUrl(book);
  detailDownload.textContent = getBookActionLabel(book);
  detailDownload.classList.remove("disabled");
  detailTags.innerHTML = "";

  book.tags.forEach((tag) => {
    const tagEl = document.createElement("span");
    tagEl.className = "tag";
    tagEl.textContent = tag;
    detailTags.append(tagEl);
  });

  [...document.querySelectorAll(".year-button")].forEach((button) => {
    button.classList.toggle("active", button.dataset.key === key);
  });
}

function canOpenInViewer(book) {
  return String(book.downloadUrl || "").toLowerCase().endsWith(".pdf");
}

function getBookActionUrl(book) {
  if (canOpenInViewer(book)) {
    const params = new URLSearchParams({
      file: book.downloadUrl,
      title: book.title,
      college: book.college,
      year: book.year
    });
    return `./viewer.html?${params.toString()}`;
  }

  return book.downloadUrl;
}

function getBookActionLabel(book) {
  return "Open Link";
}

function bindDropdownEvents() {
  customDropdowns.forEach((dropdown) => {
    const trigger = dropdown.querySelector(".dropdown-trigger");
    trigger.addEventListener("click", () => {
      const isOpen = dropdown.classList.contains("open");
      closeAllDropdowns(dropdown);
      dropdown.classList.toggle("open", !isOpen);
      trigger.setAttribute("aria-expanded", String(!isOpen));
    });
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".custom-dropdown")) {
      closeAllDropdowns();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeAllDropdowns();
    }
  });
}

function bindEvents() {
  searchInput.addEventListener("input", renderResults);
  collegeFilter.addEventListener("change", (event) => {
    activeChip = event.target.value;
    updateDropdownDisplay(collegeFilter);
    syncChipState();
    renderResults();
  });
  yearFilter.addEventListener("change", () => {
    updateDropdownDisplay(yearFilter);
    renderResults();
  });
  bindDropdownEvents();
  window.addEventListener("scroll", updateScrollEffects, { passive: true });
}

function updateStats() {}

async function init() {
  await loadCaseBooks();
  collegeFilter.innerHTML = `<option value="all">All colleges</option>`;
  yearFilter.innerHTML = `<option value="all">All years</option>`;
  const colleges = uniqueValues("college").sort((a, b) => a.localeCompare(b));
  const years = repositoryYears;
  populateSelect(collegeFilter, colleges);
  populateSelect(yearFilter, years);
  buildDropdownOptions(collegeFilter);
  buildDropdownOptions(yearFilter);
  populateChips(colleges);
  updateStats();
  bindEvents();
  updateScrollEffects();
  renderResults();
}

function updateScrollEffects() {
  const progress = Math.min(window.scrollY / 420, 1);
  document.documentElement.style.setProperty("--hero-progress", progress.toFixed(3));
  topbar.classList.toggle("scrolled", window.scrollY > 24);
}

init();
