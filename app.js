/* app.js
   Full replacement for your current setup.

   Includes:
   - Page navigation
   - Daily quote (persistent per day)
   - Tasks & Reminders with dedicated modal
   - Personal category (color #f66f65)
   - Task behavior: fade + remove on check
   - Reminder behavior: Option C (past-due style, manual complete, auto-remove on/after date)
   - Calendar with personal + school events
   - Notes system
   - Focus timers
   - Simple AI chat placeholder
*/

/* =========================
   Basic helpers
   ========================= */
const PERSONAL_COLOR = "#f66f65";

function uid() {
  return "id-" + Math.random().toString(36).slice(2, 10);
}

function clearChildren(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
}

/* =========================
   Navigation
   ========================= */
document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const page = btn.dataset.page;

    document.querySelectorAll(".page-section").forEach(sec => {
      sec.style.display = "none";
    });

    const target = document.getElementById(page);
    if (target) target.style.display = "block";

    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    if (page === "dashboard" && window.calendar) {
      setTimeout(() => window.calendar.updateSize(), 50);
    }
  });
});

/* =========================
   Daily quotes
   ========================= */
const QUOTES = [
  "You are capable of more than you know.",
  "Small steps every day lead to big results.",
  "Your future self is proud of you already.",
  "Progress is progress, no matter how small.",
  "You’re building something beautiful with your effort.",
  "Every day is a fresh start.",
  "You are stronger than your doubts.",
  "Your consistency is your superpower.",
  "You’re allowed to take up space and grow.",
  "You’re doing better than you think.",
  "Your potential is limitless.",
  "You are becoming the person you once needed.",
  "You’re learning, improving, evolving.",
  "You’re allowed to rest without guilt.",
  "You’re building a life you love.",
  "You are worthy of good things.",
  "Your hard work is paying off.",
  "You’re allowed to take things one step at a time.",
  "You’re doing the best you can, and that’s enough.",
  "You’re allowed to be proud of yourself.",
  "You’re becoming someone amazing.",
  "You’re allowed to grow at your own pace.",
  "You’re capable of handling whatever comes next.",
  "You’re allowed to make mistakes and learn.",
  "You’re doing something incredible by showing up.",
  "You’re allowed to take breaks and breathe.",
  "You’re becoming more resilient every day.",
  "You’re allowed to choose what’s best for you.",
  "You’re doing something meaningful with your effort.",
  "You’re allowed to celebrate small wins.",
  "You’re becoming more confident with every step.",
  "You’re allowed to take things slow.",
  "You’re doing something brave by trying.",
  "You’re allowed to feel proud of your progress.",
  "You’re becoming someone future-you will admire.",
  "You’re allowed to rest and recharge.",
  "You’re doing something important by caring.",
  "You’re allowed to take care of yourself.",
  "You’re becoming more capable every day.",
  "You’re allowed to grow in your own way.",
  "You’re doing something powerful by learning.",
  "You’re allowed to feel hopeful.",
  "You’re becoming more focused and intentional.",
  "You’re allowed to take time for yourself.",
  "You’re doing something valuable by improving.",
  "You’re allowed to feel proud of your journey.",
  "You’re becoming more disciplined every day.",
  "You’re allowed to trust yourself.",
  "You’re doing something meaningful by showing up today."
];

function loadDailyQuote() {
  const saved = JSON.parse(localStorage.getItem("dailyQuote") || "{}");
  const today = new Date().toDateString();
  const quoteEl = document.getElementById("quote-text");
  if (!quoteEl) return;

  if (saved.date === today && QUOTES[saved.index]) {
    quoteEl.textContent = QUOTES[saved.index];
    return;
  }

  const index = Math.floor(Math.random() * QUOTES.length);
  quoteEl.textContent = QUOTES[index];

  localStorage.setItem("dailyQuote", JSON.stringify({
    date: today,
    index
  }));
}

/* =========================
   Tasks & Reminders state
   ========================= */
let tasksState = {
  personal: [],
  school: []
};

let remindersState = {
  personal: [],
  school: []
};

function loadTaskReminderState() {
  try {
    tasksState = JSON.parse(localStorage.getItem("tasksState-v2") || '{"personal":[],"school":[]}');
    remindersState = JSON.parse(localStorage.getItem("remindersState-v2") || '{"personal":[],"school":[]}');
  } catch {
    tasksState = { personal: [], school: [] };
    remindersState = { personal: [], school: [] };
  }
}

function saveTaskReminderState() {
  localStorage.setItem("tasksState-v2", JSON.stringify(tasksState));
  localStorage.setItem("remindersState-v2", JSON.stringify(remindersState));
}

/* =========================
   Render Tasks
   ========================= */
function renderTasks() {
  const list = document.getElementById("task-list");
  if (!list) return;
  list.innerHTML = "";

  function createTaskItem(task) {
    const div = document.createElement("div");
    div.className = "task-item";
    div.style.borderLeftColor = task.color || "#ccc";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";

    checkbox.addEventListener("change", () => {
      div.classList.add("completed");
      setTimeout(() => {
        if (task.category === "personal") {
          tasksState.personal = tasksState.personal.filter(t => t.id !== task.id);
        } else {
          tasksState.school = tasksState.school.filter(t => t.id !== task.id);
        }
        saveTaskReminderState();
        renderTasks();
        updateProgressFromTasks();
      }, 400);
    });

    const text = document.createElement("span");
    text.textContent = task.title;

    div.appendChild(checkbox);
    div.appendChild(text);
    return div;
  }

  tasksState.personal.forEach(task => list.appendChild(createTaskItem(task)));
  tasksState.school.forEach(task => list.appendChild(createTaskItem(task)));
}

/* =========================
   Render Reminders (Option C)
   ========================= */
function renderReminders() {
  const list = document.getElementById("reminder-list");
  if (!list) return;
  list.innerHTML = "";

  const today = new Date().toISOString().split("T")[0];

  remindersState.personal = remindersState.personal.filter(r => r.date >= today);
  remindersState.school = remindersState.school.filter(r => r.date >= today);
  saveTaskReminderState();

  function createReminderItem(rem) {
    const div = document.createElement("div");
    div.className = "reminder-item";
    div.style.borderLeftColor = rem.color || "#ccc";

    const title = document.createElement("span");
    title.textContent = rem.title;

    const date = document.createElement("span");
    date.className = "reminder-date";
    date.textContent = rem.date;

    if (rem.date < today) {
      div.classList.add("reminder-past-due");
    }

    const doneBtn = document.createElement("button");
    doneBtn.textContent = "✔";
    doneBtn.style.marginLeft = "auto";
    doneBtn.style.border = "none";
    doneBtn.style.background = "transparent";
    doneBtn.style.cursor = "pointer";

    doneBtn.addEventListener("click", () => {
      if (rem.category === "personal") {
        remindersState.personal = remindersState.personal.filter(r => r.id !== rem.id);
      } else {
        remindersState.school = remindersState.school.filter(r => r.id !== rem.id);
      }
      saveTaskReminderState();
      renderReminders();
    });

    div.appendChild(title);
    div.appendChild(date);
    div.appendChild(doneBtn);

    return div;
  }

  remindersState.personal.forEach(rem => list.appendChild(createReminderItem(rem)));
  remindersState.school.forEach(rem => list.appendChild(createReminderItem(rem)));
}

/* =========================
   Progress tracker (simple)
   ========================= */
function updateProgressFromTasks() {
  const slider = document.getElementById("progress-slider");
  const label = document.getElementById("progress-value");
  if (!slider || !label) return;

  const total = tasksState.personal.length + tasksState.school.length;
  const completed = 0; // tasks auto-remove; you can later store completed count if you want
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  slider.value = percent;
  label.textContent = percent + "%";
}

/* =========================
   Task/Reminder Modal logic
   ========================= */
const trOverlay = document.getElementById("task-reminder-overlay");
const trTitle = document.getElementById("task-reminder-title");
const trInputTitle = document.getElementById("tr-input-title");
const trInputDescription = document.getElementById("tr-input-description");
const trInputCategory = document.getElementById("tr-input-category");
const trInputClass = document.getElementById("tr-input-class");
const trClassLabel = document.getElementById("tr-class-label");
const trDateLabel = document.getElementById("tr-date-label");
const trInputDate = document.getElementById("tr-input-date");
const trCancelBtn = document.getElementById("tr-cancel-btn");
const trSaveBtn = document.getElementById("tr-save-btn");

let modalMode = "task"; // "task" or "reminder"

function populateTaskModalClassDropdown() {
  // For now, simple default. Later could pull from notes classes.
  trInputClass.innerHTML = "";
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Select class";
  trInputClass.appendChild(placeholder);
  // You can fill from notesState.classes if you want:
  if (notesState && notesState.classes) {
    notesState.classes.forEach(cls => {
      const opt = document.createElement("option");
      opt.value = cls.name;
      opt.textContent = cls.name;
      trInputClass.appendChild(opt);
    });
  }
}

document.getElementById("open-task-modal-btn").addEventListener("click", () => {
  modalMode = "task";
  trTitle.textContent = "Create Task";
  trInputTitle.value = "";
  trInputDescription.value = "";
  trInputCategory.value = "personal";
  trInputDate.value = "";
  populateTaskModalClassDropdown();

  trClassLabel.classList.add("hidden");
  trDateLabel.classList.add("hidden");
  trOverlay.classList.remove("hidden");
});

document.getElementById("open-reminder-modal-btn").addEventListener("click", () => {
  modalMode = "reminder";
  trTitle.textContent = "Create Reminder";
  trInputTitle.value = "";
  trInputDescription.value = "";
  trInputCategory.value = "personal";
  trInputDate.value = "";
  populateTaskModalClassDropdown();

  trClassLabel.classList.add("hidden");
  trDateLabel.classList.remove("hidden");
  trOverlay.classList.remove("hidden");
});

trInputCategory.addEventListener("change", () => {
  if (trInputCategory.value === "school") {
    trClassLabel.classList.remove("hidden");
  } else {
    trClassLabel.classList.add("hidden");
  }

  if (modalMode === "reminder") {
    trDateLabel.classList.remove("hidden");
  } else {
    trDateLabel.classList.add("hidden");
  }
});

trCancelBtn.addEventListener("click", () => {
  trOverlay.classList.add("hidden");
});

trOverlay.addEventListener("click", (e) => {
  if (e.target === trOverlay) {
    trOverlay.classList.add("hidden");
  }
});

trSaveBtn.addEventListener("click", () => {
  const title = trInputTitle.value.trim();
  const description = trInputDescription.value.trim();
  const category = trInputCategory.value; // "personal" or "school"
  const className = trInputClass.value || null;
  const date = trInputDate.value;

  if (!title) return;

  if (modalMode === "task") {
    const task = {
      id: uid(),
      title,
      description,
      category,
      className,
      color: category === "personal" ? PERSONAL_COLOR : "#1976d2"
    };
    if (category === "personal") {
      tasksState.personal.push(task);
    } else {
      tasksState.school.push(task);
    }
    saveTaskReminderState();
    renderTasks();
    updateProgressFromTasks();
  } else {
    if (!date) return;
    const reminder = {
      id: uid(),
      title,
      description,
      category,
      className,
      date,
      color: category === "personal" ? PERSONAL_COLOR : "#ff9800"
    };
    if (category === "personal") {
      remindersState.personal.push(reminder);
    } else {
      remindersState.school.push(reminder);
    }
    saveTaskReminderState();
    renderReminders();
  }

  trOverlay.classList.add("hidden");
});

/* =========================
   Calendar (FullCalendar)
   ========================= */
let calendar = null;

function loadCalendarEvents() {
  try {
    return JSON.parse(localStorage.getItem("sb_calendar_events_v1") || "[]");
  } catch {
    return [];
  }
}

function saveCalendarEvents() {
  if (!calendar) return;
  const events = calendar.getEvents().map(ev => ({
    id: ev.id,
    title: ev.title,
    start: ev.startStr,
    allDay: ev.allDay,
    backgroundColor: ev.backgroundColor,
    borderColor: ev.borderColor,
    textColor: ev.textColor,
    extendedProps: ev.extendedProps
  }));
  localStorage.setItem("sb_calendar_events_v1", JSON.stringify(events));
}

function getClassColorMap() {
  const map = {};
  notesState.classes.forEach(cls => {
    map[cls.name] = cls.color || "#1976d2";
  });
  return map;
}

function lightenColor(hex, amount) {
  let c = hex.replace("#", "");
  if (c.length === 3) {
    c = c.split("").map(ch => ch + ch).join("");
  }
  const num = parseInt(c, 16);
  let r = (num >> 16) & 255;
  let g = (num >> 8) & 255;
  let b = num & 255;
  r = Math.round(r + (255 - r) * amount);
  g = Math.round(g + (255 - g) * amount);
  b = Math.round(b + (255 - b) * amount);
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

const calCreateOverlay = document.getElementById("calendar-create-overlay");
const calDetailOverlay = document.getElementById("calendar-detail-overlay");
const calInputTitle = document.getElementById("cal-input-title");
const calInputDescription = document.getElementById("cal-input-description");
const calInputDate = document.getElementById("cal-input-date");
const calInputClass = document.getElementById("cal-input-class");
const calInputType = document.getElementById("cal-input-type");
const calCreateSave = document.getElementById("cal-create-save");
const calCreateCancel = document.getElementById("cal-create-cancel");

const calDetailTitle = document.getElementById("cal-detail-title");
const calDetailClass = document.getElementById("cal-detail-class");
const calDetailDate = document.getElementById("cal-detail-date");
const calDetailDescription = document.getElementById("cal-detail-description");
const calDetailType = document.getElementById("cal-detail-type");
const calDetailStatus = document.getElementById("cal-detail-status");
const calDetailClose = document.getElementById("cal-detail-close");
const calDetailComplete = document.getElementById("cal-detail-complete");
const calDetailEdit = document.getElementById("cal-detail-edit");
const calDetailDelete = document.getElementById("cal-detail-delete");

let activeEvent = null;

function populateCalendarClassDropdown() {
  calInputClass.innerHTML = "";
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "None / Personal";
  calInputClass.appendChild(placeholder);

  notesState.classes.forEach(cls => {
    const opt = document.createElement("option");
    opt.value = cls.name;
    opt.textContent = cls.name;
    calInputClass.appendChild(opt);
  });
}

function openCreateModal(dateStr, eventObj) {
  populateCalendarClassDropdown();

  if (eventObj) {
    activeEvent = eventObj;
    calInputTitle.value = eventObj.title;
    calInputDescription.value = eventObj.extendedProps.description || "";
    calInputDate.value = eventObj.startStr;
    calInputClass.value = eventObj.extendedProps.className || "";
    calInputType.value = eventObj.extendedProps.type || "event";
  } else {
    activeEvent = null;
    calInputTitle.value = "";
    calInputDescription.value = "";
    calInputDate.value = dateStr;
    calInputClass.value = "";
    calInputType.value = "event";
  }

  calCreateOverlay.classList.remove("hidden");
}

function closeCreateModal() {
  calCreateOverlay.classList.add("hidden");
}

function openDetailModal(eventObj) {
  activeEvent = eventObj;
  const props = eventObj.extendedProps || {};

  calDetailTitle.textContent = eventObj.title;
  calDetailClass.textContent = props.className ? `Class: ${props.className}` : "Personal";
  calDetailDate.textContent = `Date: ${eventObj.startStr}`;
  calDetailDescription.textContent = props.description || "(No description)";
  calDetailType.textContent = `Type: ${props.type || "event"}`;
  calDetailStatus.textContent = `Status: ${props.status || "open"}`;

  calDetailOverlay.classList.remove("hidden");
}

function closeDetailModal() {
  calDetailOverlay.classList.add("hidden");
}

document.addEventListener("DOMContentLoaded", () => {
  loadNotesState(); // needed before calendar for class colors
  loadTaskReminderState();
  loadDailyQuote();
  renderTasks();
  renderReminders();
  updateProgressFromTasks();

  const calendarEl = document.getElementById("calendar");
  const viewSelect = document.getElementById("calendar-view-select");

  if (calendarEl) {
    calendar = new FullCalendar.Calendar(calendarEl, {
      initialView: "dayGridMonth",
         headerToolbar: {
        left: "prev,next today",
        center: "title",
        right: ""
      },
      dateClick: info => {
        openCreateModal(info.dateStr);
      },
      eventClick: info => {
        openDetailModal(info.event);
      },
      events: loadCalendarEvents(),
      eventDidMount: function (info) {
        const props = info.event.extendedProps || {};
        const map = getClassColorMap();
        const classColor = props.className ? map[props.className] : PERSONAL_COLOR;
        let bg = classColor;

        if (props.type === "task") {
          bg = lightenColor(classColor, 0.6);
        }

        info.el.style.backgroundColor = bg;
        info.el.style.borderColor = bg;
        info.el.style.color = "#000";
      }
    });

    calendar.render();

    if (viewSelect) {
    viewSelect.addEventListener("change", () => {
  calendar.changeView(viewSelect.value);
});
    }
  }

  if (calCreateCancel) {
    calCreateCancel.addEventListener("click", closeCreateModal);
  }

  if (calCreateOverlay) {
    calCreateOverlay.addEventListener("click", (e) => {
      if (e.target === calCreateOverlay) closeCreateModal();
    });
  }

  if (calCreateSave) {
    calCreateSave.addEventListener("click", () => {
      if (!calendar) return;

      const title = calInputTitle.value.trim();
      const description = calInputDescription.value.trim();
      const date = calInputDate.value;
      const className = calInputClass.value;
      const type = calInputType.value;

      if (!title || !date) return;

      const map = getClassColorMap();
      const classColor = className ? map[className] : PERSONAL_COLOR;
      let bg = classColor;
      if (type === "task") {
        bg = lightenColor(classColor, 0.6);
      }

      if (activeEvent) {
        activeEvent.setProp("title", title);
        activeEvent.setStart(date);
        activeEvent.setExtendedProp("description", description);
        activeEvent.setExtendedProp("className", className || null);
        activeEvent.setExtendedProp("type", type);
        activeEvent.setExtendedProp("status", "open");
        activeEvent.setProp("backgroundColor", bg);
        activeEvent.setProp("borderColor", bg);
      } else {
        calendar.addEvent({
          id: uid(),
          title,
          start: date,
          allDay: true,
          backgroundColor: bg,
          borderColor: bg,
          textColor: "#000",
          extendedProps: {
            description,
            className: className || null,
            type,
            status: "open"
          }
        });
      }

      saveCalendarEvents();
      closeCreateModal();
    });
  }

  if (calDetailClose) {
    calDetailClose.addEventListener("click", closeDetailModal);
  }

  if (calDetailOverlay) {
    calDetailOverlay.addEventListener("click", (e) => {
      if (e.target === calDetailOverlay) closeDetailModal();
    });
  }

  if (calDetailDelete) {
    calDetailDelete.addEventListener("click", () => {
      if (activeEvent) {
        activeEvent.remove();
        saveCalendarEvents();
      }
      closeDetailModal();
    });
  }

  if (calDetailEdit) {
    calDetailEdit.addEventListener("click", () => {
      if (!activeEvent) return;
      closeDetailModal();
      openCreateModal(activeEvent.startStr, activeEvent);
    });
  }

  if (calDetailComplete) {
    calDetailComplete.addEventListener("click", () => {
      if (!activeEvent) return;
      activeEvent.setExtendedProp("status", "complete");
      activeEvent.setProp("backgroundColor", "#c8e6c9");
      activeEvent.setProp("borderColor", "#c8e6c9");
      saveCalendarEvents();
      closeDetailModal();
    });
  }
});

/* =========================
   Notes system
   ========================= */
let notesState = {
  classes: []
};

function loadNotesState() {
  const saved = localStorage.getItem("notesState-v2");
  if (!saved) return;
  try {
    notesState = JSON.parse(saved);
  } catch {
    notesState = { classes: [] };
  }
}

function saveNotesState() {
  localStorage.setItem("notesState-v2", JSON.stringify(notesState));
}

function renderClassGrid() {
  const grid = document.getElementById("class-grid");
  if (!grid) return;
  grid.innerHTML = "";

  notesState.classes.forEach(cls => {
    const card = document.createElement("div");
    card.className = "card";

    const colorBar = document.createElement("div");
    colorBar.className = "card-color";
    colorBar.style.background = cls.color;

    const name = document.createElement("div");
    name.textContent = cls.name;

    const desc = document.createElement("div");
    desc.textContent = cls.description || "";

    const editBtn = document.createElement("button");
    editBtn.className = "edit-btn";
    editBtn.textContent = "✎";

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "✕";

    editBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openClassModal(cls);
    });

    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      notesState.classes = notesState.classes.filter(c => c !== cls);
      saveNotesState();
      renderClassGrid();
    });

    card.appendChild(colorBar);
    card.appendChild(name);
    card.appendChild(desc);
    card.appendChild(editBtn);
    card.appendChild(deleteBtn);

    card.addEventListener("click", () => {
      openUnitGrid(cls);
    });

    grid.appendChild(card);
  });

  const addCard = document.createElement("div");
  addCard.className = "add-card";
  addCard.innerHTML = `
    <div class="add-card-icon">+</div>
    <div class="add-card-label">Add Class</div>
  `;
  addCard.addEventListener("click", () => openClassModal(null));
  grid.appendChild(addCard);
}

function openUnitGrid(cls) {
  const backBtn = document.getElementById("notes-back-btn");
  const classGrid = document.getElementById("class-grid");
  const unitGrid = document.getElementById("unit-grid");
  const notesGrid = document.getElementById("notes-grid");

  if (!backBtn || !classGrid || !unitGrid || !notesGrid) return;

  backBtn.style.display = "block";
  classGrid.style.display = "none";
  unitGrid.style.display = "grid";
  notesGrid.style.display = "none";

  renderUnitGrid(cls);
}

function renderUnitGrid(cls) {
  const grid = document.getElementById("unit-grid");
  if (!grid) return;
  grid.innerHTML = "";

  cls.units = cls.units || [];

  cls.units.forEach(unit => {
    const card = document.createElement("div");
    card.className = "card";

    const name = document.createElement("div");
    name.textContent = unit.name;

    const desc = document.createElement("div");
    desc.textContent = unit.description || "";

    const editBtn = document.createElement("button");
    editBtn.className = "edit-btn";
    editBtn.textContent = "✎";

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "✕";

    editBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openUnitModal(cls, unit);
    });

    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      cls.units = cls.units.filter(u => u !== unit);
      saveNotesState();
      renderUnitGrid(cls);
    });

    card.appendChild(name);
    card.appendChild(desc);
    card.appendChild(editBtn);
    card.appendChild(deleteBtn);

    card.addEventListener("click", () => {
      openNotesGrid(cls, unit);
    });

    grid.appendChild(card);
  });

  const addCard = document.createElement("div");
  addCard.className = "add-card";
  addCard.innerHTML = `
    <div class="add-card-icon">+</div>
    <div class="add-card-label">Add Unit</div>
  `;
  addCard.addEventListener("click", () => openUnitModal(cls, null));
  grid.appendChild(addCard);
}

function openNotesGrid(cls, unit) {
  const backBtn = document.getElementById("notes-back-btn");
  const classGrid = document.getElementById("class-grid");
  const unitGrid = document.getElementById("unit-grid");
  const notesGrid = document.getElementById("notes-grid");

  if (!backBtn || !classGrid || !unitGrid || !notesGrid) return;

  backBtn.style.display = "block";
  classGrid.style.display = "none";
  unitGrid.style.display = "none";
  notesGrid.style.display = "grid";

  renderNotesGrid(cls, unit);
}

function renderNotesGrid(cls, unit) {
  const grid = document.getElementById("notes-grid");
  if (!grid) return;
  grid.innerHTML = "";

  unit.notes = unit.notes || [];

  unit.notes.forEach(note => {
    const card = document.createElement("div");
    card.className = "card";

    const name = document.createElement("div");
    name.textContent = note.name;

    const editBtn = document.createElement("button");
    editBtn.className = "edit-btn";
    editBtn.textContent = "✎";

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "✕";

    editBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openNoteViewer(cls, unit, note);
    });

    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      unit.notes = unit.notes.filter(n => n !== note);
      saveNotesState();
      renderNotesGrid(cls, unit);
    });

    card.appendChild(name);
    card.appendChild(editBtn);
    card.appendChild(deleteBtn);

    card.addEventListener("click", () => {
      openNoteViewer(cls, unit, note);
    });

    grid.appendChild(card);
  });

  const addCard = document.createElement("div");
  addCard.className = "add-card";
  addCard.innerHTML = `
    <div class="add-card-icon">+</div>
    <div class="add-card-label">Add Note</div>
  `;
  addCard.addEventListener("click", () => {
    const input = document.getElementById("upload-input");
    if (!input) return;
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
        unit.notes.push({
          name: file.name,
          type: file.type,
          data: reader.result
        });
        saveNotesState();
        renderNotesGrid(cls, unit);
      };
      reader.readAsDataURL(file);
    };
    input.click();
  });

  grid.appendChild(addCard);
}

function openClassModal(cls) {
  const overlay = document.getElementById("class-modal-overlay");
  const title = document.getElementById("class-modal-title");
  const nameInput = document.getElementById("class-name-input");
  const descInput = document.getElementById("class-description-input");
  const colorPicker = document.getElementById("class-color-picker");
  const colorHex = document.getElementById("class-color-hex");

  if (!overlay) return;

  if (cls) {
    title.textContent = "Edit Class";
    nameInput.value = cls.name;
    descInput.value = cls.description || "";
    colorPicker.value = cls.color;
    colorHex.value = cls.color;
  } else {
    title.textContent = "Add Class";
    nameInput.value = "";
    descInput.value = "";
    colorPicker.value = "#4CAF50";
    colorHex.value = "#4CAF50";
  }

  overlay.classList.remove("hidden");

  document.getElementById("class-modal-cancel").onclick = () => {
    overlay.classList.add("hidden");
  };

  document.getElementById("class-modal-save").onclick = () => {
    const name = nameInput.value.trim();
    const desc = descInput.value.trim();
    const color = colorHex.value.trim();

    if (!name) return;

    if (cls) {
      cls.name = name;
      cls.description = desc;
      cls.color = color;
    } else {
      notesState.classes.push({
        name,
        description: desc,
        color,
        units: []
      });
    }

    saveNotesState();
    renderClassGrid();
    overlay.classList.add("hidden");
  };
}

function openUnitModal(cls, unit) {
  const overlay = document.getElementById("unit-modal-overlay");
  const title = document.getElementById("unit-modal-title");
  const nameInput = document.getElementById("unit-name-input");
  const descInput = document.getElementById("unit-description-input");

  if (!overlay) return;

  if (unit) {
    title.textContent = "Edit Unit";
    nameInput.value = unit.name;
    descInput.value = unit.description || "";
  } else {
    title.textContent = "Add Unit";
    nameInput.value = "";
    descInput.value = "";
  }

  overlay.classList.remove("hidden");

  document.getElementById("unit-modal-cancel").onclick = () => {
    overlay.classList.add("hidden");
  };

  document.getElementById("unit-modal-save").onclick = () => {
    const name = nameInput.value.trim();
    const desc = descInput.value.trim();
    if (!name) return;

    if (unit) {
      unit.name = name;
      unit.description = desc;
    } else {
      cls.units.push({
        name,
        description: desc,
        notes: []
      });
    }

    saveNotesState();
    renderUnitGrid(cls);
    overlay.classList.add("hidden");
  };
}

function openNoteViewer(cls, unit, note) {
  const overlay = document.getElementById("note-viewer-overlay");
  const title = document.getElementById("note-viewer-title");
  const body = document.getElementById("note-viewer-body");

  if (!overlay || !title || !body) return;

  title.textContent = note.name;
  body.innerHTML = "";

  if (note.type && note.type.startsWith("image/")) {
    const img = document.createElement("img");
    img.src = note.data;
    body.appendChild(img);
  } else if (note.type === "application/pdf") {
    const iframe = document.createElement("iframe");
    iframe.src = note.data;
    body.appendChild(iframe);
  }

  overlay.classList.remove("hidden");

  document.getElementById("note-close-btn").onclick = () => {
    overlay.classList.add("hidden");
  };

  document.getElementById("note-delete-btn").onclick = () => {
    unit.notes = unit.notes.filter(n => n !== note);
    saveNotesState();
    overlay.classList.add("hidden");
    renderNotesGrid(cls, unit);
  };

  document.getElementById("note-rename-btn").onclick = () => {
    const newName = prompt("New name:", note.name);
    if (newName) {
      note.name = newName.trim();
      saveNotesState();
      title.textContent = newName;
      renderNotesGrid(cls, unit);
    }
  };

  document.getElementById("note-save-btn").onclick = () => {
    saveNotesState();
  };

  document.getElementById("note-ai-btn").onclick = () => {
    alert("AI integration coming later.");
  };
}

document.getElementById("notes-back-btn").addEventListener("click", () => {
  const classGrid = document.getElementById("class-grid");
  const unitGrid = document.getElementById("unit-grid");
  const notesGrid = document.getElementById("notes-grid");
  const backBtn = document.getElementById("notes-back-btn");

  if (!classGrid || !unitGrid || !notesGrid || !backBtn) return;

  if (notesGrid.style.display === "grid") {
    notesGrid.style.display = "none";
    unitGrid.style.display = "grid";
    return;
  }

  if (unitGrid.style.display === "grid") {
    unitGrid.style.display = "none";
    classGrid.style.display = "grid";
    backBtn.style.display = "none";
    return;
  }
});

loadNotesState();
renderClassGrid();

/* =========================
   Focus page timers
   ========================= */
let swInterval = null;
let swSeconds = 0;

function updateStopwatch() {
  const content = document.getElementById("stopwatch-content");
  if (!content) return;
  const hrs = String(Math.floor(swSeconds / 3600)).padStart(2, "0");
  const mins = String(Math.floor((swSeconds % 3600) / 60)).padStart(2, "0");
  const secs = String(swSeconds % 60).padStart(2, "0");
  content.firstChild.textContent = `${hrs}:${mins}:${secs}`;
}

document.getElementById("sw-start").onclick = () => {
  if (swInterval) return;
  swInterval = setInterval(() => {
    swSeconds++;
    updateStopwatch();
  }, 1000);
};

document.getElementById("sw-stop").onclick = () => {
  clearInterval(swInterval);
  swInterval = null;
};

document.getElementById("sw-reset").onclick = () => {
  swSeconds = 0;
  updateStopwatch();
};

let ctInterval = null;
let ctRemaining = 0;

document.getElementById("ct-start").onclick = () => {
  const mins = parseInt(document.getElementById("ct-minutes").value);
  if (isNaN(mins) || mins <= 0) return;

  ctRemaining = mins * 60;

  if (ctInterval) clearInterval(ctInterval);

  ctInterval = setInterval(() => {
    ctRemaining--;
    const m = String(Math.floor(ctRemaining / 60)).padStart(2, "0");
    const s = String(ctRemaining % 60).padStart(2, "0");
    document.getElementById("ct-display").textContent = `${m}:${s}`;

    if (ctRemaining <= 0) {
      clearInterval(ctInterval);
      ctInterval = null;
      alert("Timer done!");
    }
  }, 1000);
};

document.getElementById("ct-pause").onclick = () => {
  clearInterval(ctInterval);
  ctInterval = null;
};

document.getElementById("ct-reset").onclick = () => {
  clearInterval(ctInterval);
  ctInterval = null;
  document.getElementById("ct-display").textContent = "00:00";
};

let studyInterval = null;
let studyRemaining = 0;
let breakRemaining = 0;
let studyMode = "study";

document.getElementById("study-start").onclick = () => {
  const studyMin = parseInt(document.getElementById("study-min").value);
  const breakMin = parseInt(document.getElementById("break-min").value);
  if (isNaN(studyMin) || isNaN(breakMin)) return;

  studyRemaining = studyMin * 60;
  breakRemaining = breakMin * 60;
  studyMode = "study";

  if (studyInterval) clearInterval(studyInterval);

  studyInterval = setInterval(() => {
    if (studyMode === "study") {
      studyRemaining--;
      document.getElementById("study-display").textContent = `Study: ${studyRemaining}s`;
      if (studyRemaining <= 0) studyMode = "break";
    } else {
      breakRemaining--;
      document.getElementById("study-display").textContent = `Break: ${breakRemaining}s`;
      if (breakRemaining <= 0) {
        clearInterval(studyInterval);
        studyInterval = null;
        alert("Session complete!");
      }
    }
  }, 1000);
};

document.getElementById("study-reset").onclick = () => {
  clearInterval(studyInterval);
  studyInterval = null;
  document.getElementById("study-display").textContent = "Ready";
};

/* =========================
   AI chat (smart router)
   ========================= */
document.getElementById("chat-send-btn").onclick = async () => {
  const input = document.getElementById("chat-input");
  const text = input.value.trim();
  if (!text) return;

  // Respect AI lock
  if (!isAIAllowed || !isAIAllowed()) {
    const winLocked = document.getElementById("chat-window");
    const warn = document.createElement("div");
    warn.textContent = "AI is unavailable right now due to your settings.";
    warn.style.color = "red";
    winLocked.appendChild(warn);
    winLocked.scrollTop = winLocked.scrollHeight;
    return;
  }

  const win = document.getElementById("chat-window");

  // Show user message
  const userDiv = document.createElement("div");
  userDiv.textContent = "You: " + text;
  win.appendChild(userDiv);
  win.scrollTop = win.scrollHeight;

  // Clear input
  input.value = "";
  input.disabled = true;
  const sendBtn = document.getElementById("chat-send-btn");
  sendBtn.disabled = true;

  // Show "thinking" message
  const thinkingDiv = document.createElement("div");
  thinkingDiv.textContent = "AI: ...thinking";
  thinkingDiv.style.opacity = "0.7";
  win.appendChild(thinkingDiv);
  win.scrollTop = win.scrollHeight;

  try {
    if (!window.aiBrain || !window.aiBrain.processAIMessage) {
      throw new Error("AI brain not loaded");
    }

    const reply = await window.aiBrain.processAIMessage(text);

    thinkingDiv.textContent = "AI: " + reply;
    thinkingDiv.style.opacity = "1";
  } catch (err) {
    thinkingDiv.textContent = "AI: Sorry, something went wrong talking to the AI.";
    console.error(err);
  } finally {
    input.disabled = false;
    sendBtn.disabled = false;
    win.scrollTop = win.scrollHeight;
  }
};

/* =========================
   AI Lock System
   ========================= */

const isMac = navigator.userAgent.includes("Macintosh");
const isChromebook = navigator.userAgent.includes("CrOS");

function isDuringSchoolHours() {
  const now = new Date();
  const day = now.getDay(); // 1–5 = Mon–Fri
  const hour = now.getHours();
  const minute = now.getMinutes();

  const inTime =
    (hour > 7 || (hour === 7 && minute >= 0)) &&
    (hour < 14 || (hour === 14 && minute <= 20));

  return day >= 1 && day <= 5 && inTime;
}

function isAIAllowed() {
  const override = localStorage.getItem("aiOverride") === "true";

  if (isMac && override) return true;
  if (isChromebook && isDuringSchoolHours()) return false;

  return true;
}

/* =========================
   Apply Lock to Chat
   ========================= */

function updateAIChatLock() {
  const allowed = isAIAllowed();
  const input = document.getElementById("chat-input");
  const sendBtn = document.getElementById("chat-send-btn");
  const win = document.getElementById("chat-window");

  if (!allowed) {
    input.disabled = true;
    sendBtn.disabled = true;

    const msg = document.createElement("div");
    msg.textContent = "AI is unavailable during school hours.";
    msg.style.color = "red";
    win.appendChild(msg);
  } else {
    input.disabled = false;
    sendBtn.disabled = false;
  }
}

/* =========================
   Settings Modal Logic
   ========================= */

const gear = document.getElementById("ai-settings-gear");
const overlay = document.getElementById("ai-settings-overlay");
const closeBtn = document.getElementById("ai-settings-close");

const deviceLabel = document.getElementById("ai-device-label");
const statusLabel = document.getElementById("ai-status-label");
const overrideRow = document.getElementById("ai-override-row");
const overrideToggle = document.getElementById("ai-override-toggle");

gear.addEventListener("click", () => {
  overlay.classList.remove("hidden");

  deviceLabel.textContent = isMac ? "Mac" : isChromebook ? "Chromebook" : "Other";

  const allowed = isAIAllowed();
  statusLabel.textContent = allowed ? "Unlocked" : "Locked";

  if (isMac) {
    overrideRow.style.display = "flex";
    overrideToggle.checked = localStorage.getItem("aiOverride") === "true";
  } else {
    overrideRow.style.display = "none";
  }
});

closeBtn.addEventListener("click", () => {
  overlay.classList.add("hidden");
});

overlay.addEventListener("click", (e) => {
  if (e.target === overlay) overlay.classList.add("hidden");
});

overrideToggle.addEventListener("change", () => {
  if (isMac) {
    localStorage.setItem("aiOverride", overrideToggle.checked ? "true" : "false");
    updateAIChatLock();
  }
});

/* Run lock check on load */
document.addEventListener("DOMContentLoaded", updateAIChatLock);



