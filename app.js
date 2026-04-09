const STORAGE_KEY = "registro-emocional-v2";
const DAY_ORDER = [5, 6, 0, 1, 2, 3, 4];
const DAY_LABELS = ["Vie", "Sáb", "Dom", "Lun", "Mar", "Mié", "Jue"];
const DAY_NAME_MAP = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const CATEGORY_COLORS = {
  ira: "#df5e6d",
  disgusto: "#ec9b39",
  tristeza: "#9abb3a",
  felicidad: "#f0cf53",
  sorpresa: "#4d82c8",
  miedo: "#9b74c2"
};

const EMOTION_TREE = [
  {
    key: "ira",
    label: "Ira",
    color: CATEGORY_COLORS.ira,
    branches: [
      { label: "Amenazado", emotions: ["Celoso", "Resentido"] },
      { label: "Odioso", emotions: ["Enfurecido", "Violado"] },
      { label: "Desquiciado", emotions: ["Rabioso", "Provocado"] },
      { label: "Agresivo", emotions: ["Hostil", "Enfadado"] },
      { label: "Frustrado", emotions: ["Irritado", "Fastidiado"] },
      { label: "Distante", emotions: ["Suspicaz", "Retraído"] }
    ]
  },
  {
    key: "disgusto",
    label: "Disgusto",
    color: CATEGORY_COLORS.disgusto,
    branches: [
      { label: "Crítico", emotions: ["Sentencioso", "Escéptico"] },
      { label: "Desaprobado", emotions: ["Aborrecido", "Repugnante"] },
      { label: "Decepcionado", emotions: ["Repulsivo", "Detestable"] },
      { label: "Terrible", emotions: ["Aversivo", "Rebelado"] },
      { label: "Evasivo", emotions: ["Indeciso", "Atormentado"] },
      { label: "Culpable", emotions: ["Avergonzado", "Arrepentido"] }
    ]
  },
  {
    key: "tristeza",
    label: "Tristeza",
    color: CATEGORY_COLORS.tristeza,
    branches: [
      { label: "Ansioso", emotions: ["Anhelante", "Abrumado"] },
      { label: "Abandonado", emotions: ["Ignorado", "Discriminado"] },
      { label: "Desesperado", emotions: ["Impotente", "Vulnerable"] },
      { label: "Deprimido", emotions: ["Desanimado", "Vacío"] },
      { label: "Solitario", emotions: ["Aislado", "Apartado"] },
      { label: "Aburrido", emotions: ["Apático", "Indiferente"] }
    ]
  },
  {
    key: "felicidad",
    label: "Felicidad",
    color: CATEGORY_COLORS.felicidad,
    branches: [
      { label: "Optimista", emotions: ["Inspirado", "Receptivo"] },
      { label: "Íntimo", emotions: ["Juguetón", "Sensible"] },
      { label: "Pacífico", emotions: ["Esperanzado", "Amoroso"] },
      { label: "Poderoso", emotions: ["Valiente", "Provocativo"] },
      { label: "Aceptado", emotions: ["Realizado", "Respetado"] },
      { label: "Orgulloso", emotions: ["Confiado", "Importante"] }
    ]
  },
  {
    key: "sorpresa",
    label: "Sorpresa",
    color: CATEGORY_COLORS.sorpresa,
    branches: [
      { label: "Interesado", emotions: ["Entretenido", "Curioso"] },
      { label: "Sorprendido", emotions: ["Impresionado", "Consternado"] },
      { label: "Confundido", emotions: ["Desilusionado", "Perplejo"] },
      { label: "Asombrado", emotions: ["Atónito", "Pasmado"] },
      { label: "Efusivo", emotions: ["Inquieto", "Enérgico"] },
      { label: "Jubiloso", emotions: ["Liberado", "Eufórico"] }
    ]
  },
  {
    key: "miedo",
    label: "Miedo",
    color: CATEGORY_COLORS.miedo,
    branches: [
      { label: "Asustado", emotions: ["Espantado", "Aterrado"] },
      { label: "Inseguro", emotions: ["Pobre", "Inadecuado"] },
      { label: "Sumiso", emotions: ["Insignificante", "Perturbado"] },
      { label: "Rechazado", emotions: ["Irrespetado", "Ridiculizado"] },
      { label: "Humillado", emotions: ["Devastado", "Apenado"] },
      { label: "Herido", emotions: ["Dolido", "Indignado"] }
    ]
  }
];

const EMOTION_INDEX = buildEmotionIndex();

const state = {
  selectedMonth: "",
  selectedDate: "",
  activeCategory: EMOTION_TREE[0].key,
  pickerMode: "primary",
  search: "",
  activeTab: "wheel",
  entries: {},
  reportRequested: false
};

let deferredInstallPrompt = null;
let els = {};

document.addEventListener("DOMContentLoaded", init);

function init() {
  loadState();
  cacheElements();
  bindEvents();
  ensureSelection();
  updateReportAvailability();
  renderAll();
  registerServiceWorker();
}

function cacheElements() {
  els = {
    shareAppBtn: document.getElementById("shareAppBtn"),
    installBtn: document.getElementById("installBtn"),
    backupBtn: document.getElementById("backupBtn"),
    restoreInput: document.getElementById("restoreInput"),
    statusTitle: document.getElementById("statusTitle"),
    statusText: document.getElementById("statusText"),
    completionBadge: document.getElementById("completionBadge"),
    historyBadge: document.getElementById("historyBadge"),
    prevMonthBtn: document.getElementById("prevMonthBtn"),
    monthPicker: document.getElementById("monthPicker"),
    nextMonthBtn: document.getElementById("nextMonthBtn"),
    todayBtn: document.getElementById("todayBtn"),
    registeredCount: document.getElementById("registeredCount"),
    distinctCount: document.getElementById("distinctCount"),
    monthCompleteText: document.getElementById("monthCompleteText"),
    calendarGrid: document.getElementById("calendarGrid"),
    editorTitle: document.getElementById("editorTitle"),
    primaryPreview: document.getElementById("primaryPreview"),
    secondaryPreview: document.getElementById("secondaryPreview"),
    secondaryChips: document.getElementById("secondaryChips"),
    pickPrimaryBtn: document.getElementById("pickPrimaryBtn"),
    addSecondaryBtn: document.getElementById("addSecondaryBtn"),
    clearDayBtn: document.getElementById("clearDayBtn"),
    pickerTitle: document.getElementById("pickerTitle"),
    emotionSearch: document.getElementById("emotionSearch"),
    categoryTabs: document.getElementById("categoryTabs"),
    recentBox: document.getElementById("recentBox"),
    emotionGroups: document.getElementById("emotionGroups"),
    historyList: document.getElementById("historyList"),
    createReportBtn: document.getElementById("createReportBtn"),
    printBtn: document.getElementById("printBtn"),
    reportEmptyState: document.getElementById("reportEmptyState"),
    reportContent: document.getElementById("reportContent"),
    wheelCanvas: document.getElementById("wheelCanvas"),
    wheelMonthLabel: document.getElementById("wheelMonthLabel"),
    wheelSelections: document.getElementById("wheelSelections"),
    wheelTop: document.getElementById("wheelTop"),
    shareWheelBtn: document.getElementById("shareWheelBtn"),
    downloadWheelBtn: document.getElementById("downloadWheelBtn"),
    reportGridTable: document.getElementById("reportGridTable"),
    dailySummaryTable: document.getElementById("dailySummaryTable"),
    topEmotionStats: document.getElementById("topEmotionStats"),
    categoryStats: document.getElementById("categoryStats"),
    copySummaryBtn: document.getElementById("copySummaryBtn")
  };
}

function bindEvents() {
  els.shareAppBtn.addEventListener("click", shareApp);

  els.monthPicker.addEventListener("change", (event) => {
    state.selectedMonth = event.target.value || monthKey(new Date());
    ensureSelection();
    updateReportAvailability();
    persist();
    renderAll();
  });

  els.prevMonthBtn.addEventListener("click", () => {
    changeMonth(-1);
  });

  els.nextMonthBtn.addEventListener("click", () => {
    changeMonth(1);
  });

  els.todayBtn.addEventListener("click", () => {
    state.selectedMonth = monthKey(new Date());
    state.selectedDate = dateKey(new Date());
    updateReportAvailability();
    persist();
    renderAll();
  });

  els.pickPrimaryBtn.addEventListener("click", () => {
    state.pickerMode = "primary";
    renderPicker();
  });

  els.addSecondaryBtn.addEventListener("click", () => {
    state.pickerMode = "secondary";
    renderPicker();
  });

  els.clearDayBtn.addEventListener("click", () => {
    if (!state.selectedDate) {
      return;
    }
    delete state.entries[state.selectedDate];
    updateReportAvailability();
    persist();
    renderAll();
  });

  els.emotionSearch.addEventListener("input", (event) => {
    state.search = event.target.value.trim();
    renderPicker();
  });

  document.querySelectorAll(".tab-btn").forEach((button) => {
    button.addEventListener("click", () => {
      state.activeTab = button.dataset.tab;
      renderTabs();
    });
  });

  els.createReportBtn.addEventListener("click", () => {
    state.reportRequested = true;
    persist();
    renderReport();
    document.querySelector(".panel-report")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  els.printBtn.addEventListener("click", () => window.print());
  els.downloadWheelBtn.addEventListener("click", () => exportWheel("download"));
  els.shareWheelBtn.addEventListener("click", () => exportWheel("share"));
  els.copySummaryBtn.addEventListener("click", copySummary);
  els.backupBtn.addEventListener("click", downloadBackup);
  els.restoreInput.addEventListener("change", restoreBackup);

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    els.installBtn.hidden = false;
  });

  els.installBtn.addEventListener("click", async () => {
    if (!deferredInstallPrompt) {
      return;
    }
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    els.installBtn.hidden = true;
  });
}

function renderAll() {
  els.monthPicker.value = state.selectedMonth;
  renderStatus();
  renderCalendar();
  renderEditor();
  renderHistory();
  renderReport();
}

function renderStatus() {
  const stats = getMonthStats(state.selectedMonth);
  const totalDays = daysInMonth(state.selectedMonth);
  els.completionBadge.textContent = `${stats.daysWithPrimary} / ${totalDays} días con emoción principal`;
  els.historyBadge.textContent = `${getHistoryMonths().length} meses en historial`;
  els.registeredCount.textContent = String(stats.daysWithPrimary);
  els.distinctCount.textContent = String(stats.distinctEmotions);
  els.monthCompleteText.textContent = stats.daysWithPrimary === totalDays ? "Sí" : "No";
  els.statusTitle.textContent = "Guardado local activo";
  els.statusText.textContent = "Todo se guarda en este navegador del móvil. También puedes hacer copia JSON por seguridad.";
}

function renderCalendar() {
  const grid = els.calendarGrid;
  grid.innerHTML = "";

  DAY_LABELS.forEach((label) => {
    const header = document.createElement("div");
    header.className = "calendar-header";
    header.textContent = label;
    grid.appendChild(header);
  });

  buildCalendarCells(state.selectedMonth).forEach((cell) => {
    if (!cell.inMonth) {
      const spacer = document.createElement("div");
      spacer.className = "calendar-spacer";
      grid.appendChild(spacer);
      return;
    }

    const template = document.getElementById("dayCellTemplate");
    const button = template.content.firstElementChild.cloneNode(true);
    const entry = state.entries[cell.dateKey];

    button.dataset.dateKey = cell.dateKey;
    button.classList.toggle("selected", cell.dateKey === state.selectedDate);
    button.querySelector(".day-number").textContent = String(cell.day);
    button.querySelector(".day-name").textContent = DAY_NAME_MAP[cell.jsDay];

    const emotionTag = button.querySelector(".day-emotion");
    if (entry?.primary) {
      button.classList.add("has-entry");
      emotionTag.textContent = `${abbrev(entry.primary.label)} · ${entry.primary.label}`;
      emotionTag.style.background = alpha(entry.primary.color, 0.18);
      emotionTag.style.color = entry.primary.color;
      button.style.background = `linear-gradient(180deg, ${alpha(entry.primary.color, 0.22)}, rgba(255,255,255,0.96))`;
    } else {
      emotionTag.textContent = "Sin registrar";
      button.style.background = "rgba(255,255,255,0.86)";
    }

    button.addEventListener("click", () => {
      state.selectedDate = cell.dateKey;
      persist();
      renderCalendar();
      renderEditor();
    });

    grid.appendChild(button);
  });
}

function renderEditor() {
  const selected = state.selectedDate ? state.entries[state.selectedDate] : null;
  const selectedDate = state.selectedDate ? new Date(`${state.selectedDate}T12:00:00`) : null;
  els.editorTitle.textContent = selectedDate ? humanDate(selectedDate) : "Selecciona un día";
  els.primaryPreview.textContent = selected?.primary?.label || "Sin seleccionar";
  els.primaryPreview.style.color = selected?.primary?.color || "var(--ink)";
  els.secondaryPreview.textContent = `${selected?.secondary?.length || 0} emociones`;

  els.secondaryChips.innerHTML = "";
  if (selected?.secondary?.length) {
    selected.secondary.forEach((emotion) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "remove-chip";
      chip.style.background = emotion.color;
      chip.textContent = `${emotion.label} ×`;
      chip.addEventListener("click", () => {
        selected.secondary = selected.secondary.filter((item) => item.label !== emotion.label);
        persist();
        renderEditor();
        renderCalendar();
        renderReport();
      });
      els.secondaryChips.appendChild(chip);
    });
  } else {
    const empty = document.createElement("span");
    empty.className = "badge badge-soft";
    empty.textContent = "Sin emociones secundarias";
    els.secondaryChips.appendChild(empty);
  }

  els.clearDayBtn.disabled = !selected;
  els.pickerTitle.textContent = state.pickerMode === "primary" ? "Elige la emoción principal" : "Elige emociones secundarias";
  renderPicker();
}

function renderPicker() {
  els.categoryTabs.innerHTML = "";
  EMOTION_TREE.forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "category-tab";
    button.textContent = category.label;
    button.style.background = state.activeCategory === category.key ? category.color : alpha(category.color, 0.16);
    button.style.color = state.activeCategory === category.key ? "#fff" : category.color;
    button.classList.toggle("active", state.activeCategory === category.key);
    button.addEventListener("click", () => {
      state.activeCategory = category.key;
      renderPicker();
    });
    els.categoryTabs.appendChild(button);
  });

  const currentCategory = EMOTION_TREE.find((item) => item.key === state.activeCategory) || EMOTION_TREE[0];
  renderRecent(currentCategory.key);

  els.emotionGroups.innerHTML = "";
  currentCategory.branches.forEach((branch) => {
    const choices = [branch.label, ...branch.emotions].filter((emotionName) =>
      !state.search || emotionName.toLowerCase().includes(state.search.toLowerCase())
    );

    if (!choices.length) {
      return;
    }

    const group = document.createElement("section");
    group.className = "emotion-group";

    const title = document.createElement("h4");
    title.textContent = branch.label;
    title.style.color = currentCategory.color;
    group.appendChild(title);

    const chipWrap = document.createElement("div");
    chipWrap.className = "chip-wrap";

    choices.forEach((emotionName) => {
      const emotion = EMOTION_INDEX.get(emotionName);
      if (!emotion) {
        return;
      }
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "emotion-chip";
      chip.textContent = emotionName;
      chip.style.background = isEmotionSelected(emotionName) ? emotion.color : alpha(emotion.color, 0.14);
      chip.style.color = isEmotionSelected(emotionName) ? "#fff" : emotion.color;
      chip.classList.toggle("selected", isEmotionSelected(emotionName));
      chip.addEventListener("click", () => applyEmotionSelection(emotion));
      chipWrap.appendChild(chip);
    });

    group.appendChild(chipWrap);
    els.emotionGroups.appendChild(group);
  });
}

function renderRecent(categoryKey) {
  const recent = getRecentEmotions(categoryKey);
  els.recentBox.innerHTML = "";
  if (!recent.length) {
    return;
  }

  const title = document.createElement("p");
  title.className = "recent-title";
  title.textContent = "Usadas recientemente";
  els.recentBox.appendChild(title);

  const list = document.createElement("div");
  list.className = "recent-list";

  recent.forEach((emotionName) => {
    const emotion = EMOTION_INDEX.get(emotionName);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "emotion-chip";
    button.textContent = emotionName;
    button.style.background = alpha(emotion.color, 0.16);
    button.style.color = emotion.color;
    button.addEventListener("click", () => applyEmotionSelection(emotion));
    list.appendChild(button);
  });

  els.recentBox.appendChild(list);
}

function renderHistory() {
  const history = getHistoryMonths();
  els.historyList.innerHTML = "";
  if (!history.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Cuando empieces a registrar meses, aparecerán aquí para volver a abrirlos.";
    els.historyList.appendChild(empty);
    return;
  }

  history.forEach(({ month, daysWithPrimary }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "history-item";
    button.innerHTML = `<span>${humanMonth(month)}</span><small>${daysWithPrimary} días completos</small>`;
    button.addEventListener("click", () => {
      state.selectedMonth = month;
      ensureSelection();
      updateReportAvailability();
      persist();
      renderAll();
    });
    els.historyList.appendChild(button);
  });
}

function renderReport() {
  const stats = getMonthStats(state.selectedMonth);
  const hasData = stats.totalSelections > 0;
  els.createReportBtn.disabled = !hasData;
  els.printBtn.disabled = !hasData;
  els.reportEmptyState.hidden = hasData && state.reportRequested;
  els.reportContent.hidden = !(hasData && state.reportRequested);

  if (!(hasData && state.reportRequested)) {
    return;
  }

  renderTabs();
  renderWheel(stats);
  renderReportTable();
  renderStats(stats);
}

function renderTabs() {
  document.querySelectorAll(".tab-btn").forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === state.activeTab);
  });
  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.panel === state.activeTab);
  });
}

function renderWheel(stats) {
  drawWheel(els.wheelCanvas, stats);
  els.wheelMonthLabel.textContent = humanMonth(state.selectedMonth);
  els.wheelSelections.textContent = String(stats.totalSelections);
  els.wheelTop.textContent = stats.topEmotion ? `${stats.topEmotion.label} (${stats.topEmotion.count})` : "Sin datos";
}

function renderReportTable() {
  const grid = els.reportGridTable;
  grid.innerHTML = "";
  DAY_LABELS.forEach((label) => {
    const header = document.createElement("div");
    header.className = "calendar-header";
    header.textContent = label;
    grid.appendChild(header);
  });

  buildCalendarCells(state.selectedMonth).forEach((cell) => {
    const element = document.createElement("div");
    if (!cell.inMonth) {
      element.className = "report-cell empty";
      grid.appendChild(element);
      return;
    }

    const entry = state.entries[cell.dateKey];
    element.className = "report-cell";
    if (entry?.primary) {
      element.style.background = `linear-gradient(180deg, ${alpha(entry.primary.color, 0.22)}, rgba(255,255,255,0.96))`;
      element.style.borderColor = alpha(entry.primary.color, 0.4);
    }

    const short = entry?.primary ? abbrev(entry.primary.label) : "—";
    const secondaryText = entry?.secondary?.length ? entry.secondary.map((emotion) => emotion.label).join(", ") : "Sin secundarias";
    element.innerHTML = `
      <strong>${cell.day} · ${DAY_NAME_MAP[cell.jsDay]}</strong>
      <span>${short}</span>
      <span>${entry?.primary?.label || "Sin registrar"}</span>
      <span>${secondaryText}</span>
    `;
    grid.appendChild(element);
  });

  els.dailySummaryTable.innerHTML = "";
  getMonthEntries(state.selectedMonth).forEach(({ dateKey: currentDateKey, entry }) => {
    if (!entry.primary) {
      return;
    }
    const row = document.createElement("div");
    row.className = "summary-row";
    const emotionColor = entry.primary.color;
    const secondaries = entry.secondary?.length ? entry.secondary.map((item) => item.label).join(", ") : "Sin secundarias";
    row.innerHTML = `
      <div>${humanDate(new Date(`${currentDateKey}T12:00:00`))}</div>
      <strong style="background:${emotionColor}; color:#fff;">${entry.primary.label}</strong>
      <div>${secondaries}</div>
    `;
    els.dailySummaryTable.appendChild(row);
  });
}

function renderStats(stats) {
  els.topEmotionStats.innerHTML = "";
  stats.sortedEmotions.slice(0, 10).forEach((item) => {
    els.topEmotionStats.appendChild(makeStatItem(item.label, item.count, stats.maxEmotionCount, item.color));
  });

  els.categoryStats.innerHTML = "";
  stats.sortedCategories.forEach((item) => {
    const percentage = stats.totalSelections ? Math.round((item.count / stats.totalSelections) * 100) : 0;
    els.categoryStats.appendChild(makeStatItem(`${item.label} · ${percentage}%`, item.count, stats.maxCategoryCount, item.color));
  });
}

function makeStatItem(label, count, max, color) {
  const wrapper = document.createElement("div");
  wrapper.className = "stat-item";
  wrapper.innerHTML = `
    <label><span>${label}</span><strong>${count}</strong></label>
    <div class="bar-track"><div class="bar-fill" style="width:${max ? (count / max) * 100 : 0}%; background:${color};"></div></div>
  `;
  return wrapper;
}

function applyEmotionSelection(emotion) {
  if (!state.selectedDate) {
    return;
  }

  const entry = state.entries[state.selectedDate] || { primary: null, secondary: [], updatedAt: Date.now() };

  if (state.pickerMode === "primary") {
    entry.primary = emotion;
    entry.secondary = (entry.secondary || []).filter((item) => item.label !== emotion.label);
  } else {
    const currentSecondary = entry.secondary || [];
    const exists = currentSecondary.some((item) => item.label === emotion.label);
    if (entry.primary?.label === emotion.label) {
      return;
    }
    entry.secondary = exists
      ? currentSecondary.filter((item) => item.label !== emotion.label)
      : [...currentSecondary, emotion];
  }

  entry.updatedAt = Date.now();
  state.entries[state.selectedDate] = entry;
  updateReportAvailability();
  persist();
  renderAll();
}

function isEmotionSelected(emotionName) {
  const entry = state.entries[state.selectedDate];
  if (!entry) {
    return false;
  }
  return entry.primary?.label === emotionName || (entry.secondary || []).some((emotion) => emotion.label === emotionName);
}

function getMonthStats(month) {
  const emotionCounts = new Map();
  const categoryCounts = new Map();
  let daysWithPrimary = 0;
  let totalSelections = 0;

  getMonthEntries(month).forEach(({ entry }) => {
    if (entry.primary) {
      daysWithPrimary += 1;
      addCount(emotionCounts, entry.primary.label, entry.primary.color);
      addCount(categoryCounts, entry.primary.categoryLabel, entry.primary.color);
      totalSelections += 1;
    }
    (entry.secondary || []).forEach((emotion) => {
      addCount(emotionCounts, emotion.label, emotion.color);
      addCount(categoryCounts, emotion.categoryLabel, emotion.color);
      totalSelections += 1;
    });
  });

  const sortedEmotions = [...emotionCounts.values()].sort((left, right) => right.count - left.count || left.label.localeCompare(right.label, "es"));
  const sortedCategories = [...categoryCounts.values()].sort((left, right) => right.count - left.count);

  return {
    daysWithPrimary,
    distinctEmotions: sortedEmotions.length,
    totalSelections,
    topEmotion: sortedEmotions[0] || null,
    sortedEmotions,
    sortedCategories,
    maxEmotionCount: sortedEmotions[0]?.count || 0,
    maxCategoryCount: sortedCategories[0]?.count || 0,
    emotionCounts,
    categoryCounts
  };
}

function addCount(map, label, color) {
  const current = map.get(label) || { label, color, count: 0 };
  current.count += 1;
  map.set(label, current);
}

function buildEmotionIndex() {
  const index = new Map();
  EMOTION_TREE.forEach((category) => {
    category.branches.forEach((branch) => {
      const branchItem = {
        label: branch.label,
        category: category.key,
        categoryLabel: category.label,
        branch: branch.label,
        color: category.color,
        level: "branch"
      };
      index.set(branch.label, branchItem);

      branch.emotions.forEach((emotionName) => {
        index.set(emotionName, {
          label: emotionName,
          category: category.key,
          categoryLabel: category.label,
          branch: branch.label,
          color: category.color,
          level: "leaf"
        });
      });
    });
  });
  return index;
}

function buildCalendarCells(month) {
  const [year, monthNumber] = month.split("-").map(Number);
  const totalDays = new Date(year, monthNumber, 0).getDate();
  const firstDate = new Date(year, monthNumber - 1, 1);
  const firstOffset = DAY_ORDER.indexOf(firstDate.getDay());
  const rows = Math.ceil((firstOffset + totalDays) / 7);
  const totalCells = rows * 7;
  const cells = [];

  for (let index = 0; index < totalCells; index += 1) {
    const dayNumber = index - firstOffset + 1;
    if (dayNumber < 1 || dayNumber > totalDays) {
      cells.push({ inMonth: false });
      continue;
    }
    const currentDate = new Date(year, monthNumber - 1, dayNumber);
    cells.push({
      inMonth: true,
      dateKey: dateKey(currentDate),
      day: dayNumber,
      jsDay: currentDate.getDay()
    });
  }
  return cells;
}

function getMonthEntries(month) {
  return Object.keys(state.entries)
    .filter((currentDateKey) => currentDateKey.startsWith(`${month}-`))
    .sort()
    .map((currentDateKey) => ({ dateKey: currentDateKey, entry: state.entries[currentDateKey] }));
}

function getHistoryMonths() {
  return [...new Set(Object.keys(state.entries).map((item) => item.slice(0, 7)))]
    .sort((left, right) => right.localeCompare(left))
    .map((month) => ({
      month,
      daysWithPrimary: getMonthStats(month).daysWithPrimary
    }));
}

function getRecentEmotions(categoryKey) {
  return Object.values(state.entries)
    .sort((left, right) => (right.updatedAt || 0) - (left.updatedAt || 0))
    .flatMap((entry) => [entry.primary?.label, ...(entry.secondary || []).map((item) => item.label)].filter(Boolean))
    .filter((name, index, array) => array.indexOf(name) === index)
    .filter((name) => EMOTION_INDEX.get(name)?.category === categoryKey)
    .slice(0, 6);
}

function updateReportAvailability() {
  state.reportRequested = state.reportRequested && getMonthStats(state.selectedMonth).totalSelections > 0;
}

function ensureSelection() {
  if (!state.selectedMonth) {
    state.selectedMonth = monthKey(new Date());
  }

  const candidate = state.selectedDate && state.selectedDate.startsWith(state.selectedMonth) ? state.selectedDate : null;
  if (candidate) {
    return;
  }

  const today = new Date();
  if (monthKey(today) === state.selectedMonth) {
    state.selectedDate = dateKey(today);
    return;
  }

  const [year, monthNumber] = state.selectedMonth.split("-").map(Number);
  state.selectedDate = dateKey(new Date(year, monthNumber - 1, 1));
}

function changeMonth(offset) {
  const [year, monthNumber] = state.selectedMonth.split("-").map(Number);
  const targetDate = new Date(year, monthNumber - 1 + offset, 1);
  state.selectedMonth = monthKey(targetDate);
  ensureSelection();
  updateReportAvailability();
  persist();
  renderAll();
}

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    state.selectedMonth = monthKey(new Date());
    state.selectedDate = dateKey(new Date());
    return;
  }

  try {
    const parsed = JSON.parse(saved);
    state.selectedMonth = parsed.selectedMonth || monthKey(new Date());
    state.selectedDate = parsed.selectedDate || dateKey(new Date());
    state.activeCategory = parsed.activeCategory || EMOTION_TREE[0].key;
    state.pickerMode = parsed.pickerMode || "primary";
    state.search = "";
    state.activeTab = parsed.activeTab || "wheel";
    state.entries = sanitizeEntries(parsed.entries || {});
    state.reportRequested = Boolean(parsed.reportRequested);
  } catch {
    state.selectedMonth = monthKey(new Date());
    state.selectedDate = dateKey(new Date());
    state.entries = {};
  }
}

function sanitizeEntries(entries) {
  const clean = {};
  Object.entries(entries).forEach(([currentDateKey, entry]) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(currentDateKey) || !entry) {
      return;
    }
    clean[currentDateKey] = {
      primary: entry.primary ? normalizeEmotion(entry.primary) : null,
      secondary: Array.isArray(entry.secondary) ? entry.secondary.map(normalizeEmotion).filter(Boolean) : [],
      updatedAt: entry.updatedAt || Date.now()
    };
  });
  return clean;
}

function normalizeEmotion(emotion) {
  const label = typeof emotion === "string" ? emotion : emotion?.label;
  const found = EMOTION_INDEX.get(label);
  return found ? { ...found } : null;
}

function persist() {
  const payload = {
    selectedMonth: state.selectedMonth,
    selectedDate: state.selectedDate,
    activeCategory: state.activeCategory,
    pickerMode: state.pickerMode,
    activeTab: state.activeTab,
    reportRequested: state.reportRequested,
    entries: state.entries
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

function dateKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function monthKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function daysInMonth(month) {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(year, monthNumber, 0).getDate();
}

function humanDate(date) {
  return date.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function humanMonth(month) {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(year, monthNumber - 1, 1).toLocaleDateString("es-ES", {
    month: "long",
    year: "numeric"
  });
}

function abbrev(text) {
  return text.slice(0, 3).toUpperCase();
}

function alpha(hex, opacity) {
  const normalized = hex.replace("#", "");
  const number = parseInt(normalized, 16);
  const red = (number >> 16) & 255;
  const green = (number >> 8) & 255;
  const blue = number & 255;
  return `rgba(${red}, ${green}, ${blue}, ${opacity})`;
}

function drawWheel(canvas, stats) {
  const context = canvas.getContext("2d");
  const size = canvas.width;
  const center = size / 2;
  const outerRadius = size * 0.46;
  const middleOuter = size * 0.34;
  const innerOuter = size * 0.2;
  const innerRadius = size * 0.04;
  const startAngle = -Math.PI / 2;
  const categorySweep = (Math.PI * 2) / EMOTION_TREE.length;

  context.clearRect(0, 0, size, size);
  context.fillStyle = "#fffdfa";
  context.fillRect(0, 0, size, size);

  EMOTION_TREE.forEach((category, categoryIndex) => {
    const categoryStart = startAngle + categoryIndex * categorySweep;
    const categoryEnd = categoryStart + categorySweep;
    const categoryCount = stats.categoryCounts.get(category.label)?.count || 0;
    const categoryOpacity = intensity(categoryCount, stats.maxCategoryCount);

    drawSegment(context, center, center, innerRadius, innerOuter, categoryStart, categoryEnd, alpha(category.color, categoryOpacity));
    drawSegmentLabel(context, category.label, center, center, (innerRadius + innerOuter) / 2, categoryStart, categoryEnd, 42, "#2d2a26");

    const branchSweep = categorySweep / category.branches.length;
    category.branches.forEach((branch, branchIndex) => {
      const branchStart = categoryStart + branchIndex * branchSweep;
      const branchEnd = branchStart + branchSweep;
      const branchCount = countBranch(branch.label, stats.emotionCounts, branch.emotions);
      const branchOpacity = intensity(branchCount, stats.maxEmotionCount);

      drawSegment(context, center, center, innerOuter, middleOuter, branchStart, branchEnd, alpha(category.color, branchOpacity));
      drawSegmentLabel(context, branch.label, center, center, (innerOuter + middleOuter) / 2, branchStart, branchEnd, 24, "#2d2a26");

      const emotionSweep = branchSweep / branch.emotions.length;
      branch.emotions.forEach((emotionName, emotionIndex) => {
        const emotionStart = branchStart + emotionIndex * emotionSweep;
        const emotionEnd = emotionStart + emotionSweep;
        const emotionCount = stats.emotionCounts.get(emotionName)?.count || 0;
        const emotionOpacity = intensity(emotionCount, stats.maxEmotionCount);
        drawSegment(context, center, center, middleOuter, outerRadius, emotionStart, emotionEnd, alpha(category.color, emotionOpacity));
        drawSegmentLabel(context, emotionName, center, center, (middleOuter + outerRadius) / 2, emotionStart, emotionEnd, 18, "#2d2a26");
      });
    });
  });

  context.beginPath();
  context.arc(center, center, innerRadius * 0.92, 0, Math.PI * 2);
  context.fillStyle = "#fffdfa";
  context.fill();
  context.fillStyle = "#5f564d";
  context.font = "600 28px Segoe UI";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(humanMonth(state.selectedMonth), center, center - 14);
  context.font = "400 24px Segoe UI";
  context.fillText(`${stats.totalSelections} selecciones`, center, center + 22);
}

function drawSegment(context, cx, cy, innerRadius, outerRadius, startAngle, endAngle, fillStyle) {
  context.beginPath();
  context.moveTo(cx + innerRadius * Math.cos(startAngle), cy + innerRadius * Math.sin(startAngle));
  context.arc(cx, cy, outerRadius, startAngle, endAngle);
  context.lineTo(cx + innerRadius * Math.cos(endAngle), cy + innerRadius * Math.sin(endAngle));
  context.arc(cx, cy, innerRadius, endAngle, startAngle, true);
  context.closePath();
  context.fillStyle = fillStyle;
  context.fill();
  context.lineWidth = 3;
  context.strokeStyle = "#fffdfa";
  context.stroke();
}

function drawSegmentLabel(context, text, cx, cy, radius, startAngle, endAngle, fontSize, color) {
  const midAngle = (startAngle + endAngle) / 2;
  context.save();
  context.translate(cx + Math.cos(midAngle) * radius, cy + Math.sin(midAngle) * radius);
  context.rotate(midAngle);
  if (midAngle > Math.PI / 2 && midAngle < (Math.PI * 3) / 2) {
    context.rotate(Math.PI);
  }
  context.fillStyle = color;
  context.font = `500 ${fontSize}px Segoe UI`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, 0, 0);
  context.restore();
}

function intensity(count, maxCount) {
  if (!count || !maxCount) {
    return 0.08;
  }
  const ratio = count / maxCount;
  return 0.2 + ratio * 0.8;
}

function countBranch(branchLabel, counts, leafNames) {
  const own = counts.get(branchLabel)?.count || 0;
  const leaves = leafNames.reduce((total, emotionName) => total + (counts.get(emotionName)?.count || 0), 0);
  return own + leaves;
}

async function exportWheel(mode) {
  const stats = getMonthStats(state.selectedMonth);
  if (!stats.totalSelections) {
    return;
  }

  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = 1800;
  tempCanvas.height = 1800;
  drawWheel(tempCanvas, stats);

  const blob = await new Promise((resolve) => tempCanvas.toBlob(resolve, "image/png"));
  if (!blob) {
    return;
  }

  const file = new File([blob], `rueda-emocional-${state.selectedMonth}.png`, { type: "image/png" });

  if (
    mode === "share" &&
    navigator.share &&
    navigator.canShare &&
    navigator.canShare({ files: [file] })
  ) {
    await navigator.share({
      title: `Rueda emocional ${humanMonth(state.selectedMonth)}`,
      text: "Te comparto mi rueda emocional del mes.",
      files: [file]
    });
    return;
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  URL.revokeObjectURL(url);
}

async function shareApp() {
  const url = new URL("./", window.location.href).href;
  const payload = {
    title: "Registro Emocional",
    text: "Te paso la app del registro emocional para que la abras en el móvil y se te guarde el historial.",
    url
  };

  if (navigator.share) {
    try {
      await navigator.share(payload);
      return;
    } catch (error) {
      if (error && error.name === "AbortError") {
        return;
      }
    }
  }

  await writeClipboardText(url);
  els.statusTitle.textContent = "Enlace copiado";
  els.statusText.textContent = "Ya puedes pegar el enlace y enviarlo por WhatsApp.";
}

async function copySummary() {
  const lines = getMonthEntries(state.selectedMonth)
    .filter(({ entry }) => entry.primary)
    .map(({ dateKey: currentDateKey, entry }) => {
      const date = humanDate(new Date(`${currentDateKey}T12:00:00`));
      const secondary = entry.secondary?.length ? entry.secondary.map((item) => item.label).join(", ") : "Sin secundarias";
      return `${date}: ${entry.primary.label} | ${secondary}`;
    });

  if (!lines.length) {
    return;
  }

  await writeClipboardText(lines.join("\n"));
  els.statusTitle.textContent = "Resumen copiado";
  els.statusText.textContent = "Puedes pegarlo en WhatsApp, Notes o donde quieras.";
}

function downloadBackup() {
  const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), state }, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `registro-emocional-backup-${monthKey(new Date())}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

async function restoreBackup(event) {
  const [file] = event.target.files || [];
  if (!file) {
    return;
  }

  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    if (!parsed.state) {
      throw new Error("Formato inválido");
    }
    const imported = parsed.state;
    state.selectedMonth = imported.selectedMonth || monthKey(new Date());
    state.selectedDate = imported.selectedDate || dateKey(new Date());
    state.activeCategory = imported.activeCategory || EMOTION_TREE[0].key;
    state.pickerMode = imported.pickerMode || "primary";
    state.activeTab = imported.activeTab || "wheel";
    state.entries = sanitizeEntries(imported.entries || {});
    state.reportRequested = Boolean(imported.reportRequested);
    ensureSelection();
    persist();
    renderAll();
  } catch {
    els.statusTitle.textContent = "No se pudo importar";
    els.statusText.textContent = "Revisa que el archivo JSON venga de esta app.";
  } finally {
    event.target.value = "";
  }
}

async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    return;
  }
  try {
    await navigator.serviceWorker.register("./sw.js");
  } catch {
    // La app sigue funcionando aunque no haya service worker.
  }
}

async function writeClipboardText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}
