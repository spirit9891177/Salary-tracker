// app.js — Full working salary tracker (localStorage persistence)

const STORAGE_KEY = "salary_tracker_pro_v1";

// State
let state = {
  profiles: [], // { id, name, job, salary, daysPerMonth, hoursPerDay, otRate, pfEnable, pfPercent, esiPercent }
  entries: {} // map profileId -> [{date, hours, otHours, amount, note}]
};

// UI references
const profileList = document.getElementById("profileList");
const profileModal = document.getElementById("profileModal");
const entryModal = document.getElementById("entryModal");
const summaryModal = document.getElementById("summaryModal");

const profileName = document.getElementById("profileName");
const profileJob = document.getElementById("profileJob");
const profileSalary = document.getElementById("profileSalary");
const profileDays = document.getElementById("profileDays");
const profileHoursPerDay = document.getElementById("profileHoursPerDay");
const profileOTRate = document.getElementById("profileOTRate");
const pfEnableEl = document.getElementById("pfEnable");
const pfFields = document.getElementById("pfFields");
const pfPercent = document.getElementById("pfPercent");
const esiPercent = document.getElementById("esiPercent");
const profileModalTitle = document.getElementById("profileModalTitle");

const entryDate = document.getElementById("entryDate");
const entryHours = document.getElementById("entryHours");
const entryOTHours = document.getElementById("entryOTHours");
const entryNote = document.getElementById("entryNote");
const entryModalTitle = document.getElementById("entryModalTitle");

const profileTitle = document.getElementById("profileTitle");
const entrySection = document.getElementById("entrySection");
const entriesTable = document.getElementById("entriesTable");
const noProfile = document.getElementById("noProfile");

let editingProfileId = null;
let currentProfileId = null;
let editingEntryIndex = null;

// load / save
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) state = JSON.parse(raw);
    // ensure structure
    if (!state.profiles) state.profiles = [];
    if (!state.entries) state.entries = {};
  } catch (e) {
    console.error("load error", e);
    state = { profiles: [], entries: {} };
  }
}
function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  renderAll();
}

// helpers
const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const $ = (sel) => document.querySelector(sel);

// UI rendering
function renderAll() {
  renderProfiles();
  renderEntries();
  applyThemeFromStorage();
}
function renderProfiles() {
  profileList.innerHTML = "";
  if (state.profiles.length === 0) {
    noProfile.classList.remove("hidden");
    entrySection.classList.add("hidden");
  } else {
    noProfile.classList.add("hidden");
  }

  state.profiles.forEach((p) => {
    const card = document.createElement("div");
    card.className = "profile-card";
    card.innerHTML = `
      <div>
        <div style="font-weight:600">${p.name}</div>
        <div class="meta">${p.job} • ₹${Number(p.salary).toLocaleString()}</div>
      </div>
      <div style="display:flex;gap:6px;align-items:center">
        <button class="btn" title="Open" data-id="${p.id}">Open</button>
        <button class="btn" title="Edit" data-edit="${p.id}">Edit</button>
        <button class="btn" title="Delete" data-del="${p.id}">Delete</button>
      </div>
    `;
    profileList.appendChild(card);
  });

  // Attach events
  profileList.querySelectorAll("[data-id]").forEach((btn) => {
    btn.onclick = (e) => openProfile(btn.getAttribute("data-id"));
  });
  profileList.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.onclick = (e) => openProfileEditor(btn.getAttribute("data-edit"));
  });
  profileList.querySelectorAll("[data-del]").forEach((btn) => {
    btn.onclick = (e) => {
      const id = btn.getAttribute("data-del");
      if (!confirm("Delete this profile and its entries?")) return;
      deleteProfile(id);
    };
  });
}

function openProfile(id) {
  const p = state.profiles.find((x) => x.id === id);
  if (!p) return;
  currentProfileId = id;
  profileTitle.textContent = `${p.name} — ${p.job}`;
  entrySection.classList.remove("hidden");
  noProfile.classList.add("hidden");
  renderEntries();
}

function openProfileEditor(id) {
  editingProfileId = id || null;
  profileModalTitle.textContent = editingProfileId
    ? "Edit Profile"
    : "Add Profile";
  if (editingProfileId) {
    const p = state.profiles.find((x) => x.id === editingProfileId);
    profileName.value = p.name;
    profileJob.value = p.job;
    profileSalary.value = p.salary;
    profileDays.value = p.daysPerMonth || 26;
    profileHoursPerDay.value = p.hoursPerDay || 8;
    profileOTRate.value = p.otRate || 0;
    pfEnableEl.checked = !!p.pfEnable;
    pfFields.classList.toggle("hidden", !p.pfEnable);
    pfPercent.value = p.pfPercent || 12;
    esiPercent.value = p.esiPercent || 1.75;
  } else {
    profileName.value = "";
    profileJob.value = "";
    profileSalary.value = "";
    profileDays.value = 26;
    profileHoursPerDay.value = 8;
    profileOTRate.value = 0;
    pfEnableEl.checked = false;
    pfFields.classList.add("hidden");
    pfPercent.value = 12;
    esiPercent.value = 1.75;
  }
  profileModal.classList.remove("hidden");
}

// profile save
document.getElementById("saveProfileBtn").onclick = () => {
  const name = profileName.value.trim();
  const job = profileJob.value.trim();
  const salary = Number(profileSalary.value) || 0;
  const days = Number(profileDays.value) || 26;
  const hoursPerDay = Number(profileHoursPerDay.value) || 8;
  const otRate = Number(profileOTRate.value) || 0;
  const pfEnable = pfEnableEl.checked;
  const pfP = Number(pfPercent.value) || 0;
  const esiP = Number(esiPercent.value) || 0;

  if (!name || !job || !salary) {
    alert("Please fill Name, Job and Salary.");
    return;
  }

  if (editingProfileId) {
    const p = state.profiles.find((x) => x.id === editingProfileId);
    if (!p) return;
    p.name = name;
    p.job = job;
    p.salary = salary;
    p.daysPerMonth = days;
    p.hoursPerDay = hoursPerDay;
    p.otRate = otRate;
    p.pfEnable = pfEnable;
    p.pfPercent = pfP;
    p.esiPercent = esiP;
  } else {
    const id = uid();
    state.profiles.push({
      id,
      name,
      job,
      salary,
      daysPerMonth: days,
      hoursPerDay: hoursPerDay,
      otRate: otRate,
      pfEnable: pfEnable,
      pfPercent: pfP,
      esiPercent: esiP
    });
  }
  editingProfileId = null;
  saveState();
  profileModal.classList.add("hidden");
  renderProfiles();
};

// cancel profile modal
document.getElementById("cancelProfileBtn").onclick = () => {
  editingProfileId = null;
  profileModal.classList.add("hidden");
};

// pf toggle
pfEnableEl.onchange = (e) =>
  pfFields.classList.toggle("hidden", !e.target.checked);

// delete profile
function deleteProfile(id) {
  state.profiles = state.profiles.filter((p) => p.id !== id);
  delete state.entries[id];
  if (currentProfileId === id) {
    currentProfileId = null;
    entrySection.classList.add("hidden");
    noProfile.classList.remove("hidden");
  }
  saveState();
}

// Entries handling
document.getElementById("addEntryBtn").onclick = () => openEntryModal(null);
document.getElementById("cancelEntryBtn").onclick = () => {
  editingEntryIndex = null;
  entryModal.classList.add("hidden");
};

function openEntryModal(index) {
  if (!currentProfileId) {
    alert("Open a profile first.");
    return;
  }
  editingEntryIndex = typeof index === "number" ? index : null;
  entryModalTitle.textContent =
    editingEntryIndex != null ? "Edit Entry" : "Add Entry";
  if (editingEntryIndex != null) {
    const e = (state.entries[currentProfileId] || [])[editingEntryIndex];
    if (!e) return;
    entryDate.value = e.date;
    entryHours.value = e.hours;
    entryOTHours.value = e.otHours;
    entryNote.value = e.note || "";
  } else {
    entryDate.value = new Date().toISOString().slice(0, 10);
    entryHours.value = "";
    entryOTHours.value = "0";
    entryNote.value = "";
  }
  entryModal.classList.remove("hidden");
}

document.getElementById("saveEntryBtn").onclick = () => {
  if (!currentProfileId) {
    alert("Open a profile first.");
    return;
  }
  const date = entryDate.value;
  const hours = Number(entryHours.value) || 0;
  const otHours = Number(entryOTHours.value) || 0;
  const note = entryNote.value || "";

  const profile = state.profiles.find((p) => p.id === currentProfileId);
  if (!profile) {
    alert("Profile missing");
    return;
  }

  // Calculate amount automatically according to profile
  // amount = hourlyRate * hours + otRate * otHours
  const dailyRate = profile.salary / (profile.daysPerMonth || 26);
  const hourlyRate = dailyRate / (profile.hoursPerDay || 8);
  const amount = +(hourlyRate * hours + profile.otRate * otHours).toFixed(2);

  const entryObj = { date, hours, otHours, amount, note };

  if (!state.entries[currentProfileId]) state.entries[currentProfileId] = [];
  if (editingEntryIndex != null) {
    state.entries[currentProfileId][editingEntryIndex] = entryObj;
  } else {
    state.entries[currentProfileId].push(entryObj);
  }

  editingEntryIndex = null;
  saveState();
  entryModal.classList.add("hidden");
  renderEntries();
};

function renderEntries() {
  entriesTable.innerHTML = "";
  if (!currentProfileId) return;
  const arr = state.entries[currentProfileId] || [];
  arr.forEach((e, idx) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${e.date}</td>
      <td>${e.hours}</td>
      <td>${e.otHours}</td>
      <td>₹${Number(e.amount).toLocaleString()}</td>
      <td>${e.note || ""}</td>
      <td>
        <button class="btn" data-edit="${idx}">Edit</button>
        <button class="btn" data-del="${idx}">Delete</button>
      </td>
    `;
    entriesTable.appendChild(tr);
  });

  // attach actions
  entriesTable.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.onclick = () => openEntryModal(Number(btn.getAttribute("data-edit")));
  });
  entriesTable.querySelectorAll("[data-del]").forEach((btn) => {
    btn.onclick = () => {
      const i = Number(btn.getAttribute("data-del"));
      if (confirm("Delete this entry?")) {
        state.entries[currentProfileId].splice(i, 1);
        saveState();
        renderEntries();
      }
    };
  });
}

// Monthly Summary calculation
document.getElementById("summaryBtn").onclick = () => {
  if (!currentProfileId) return alert("Open a profile first");
  const p = state.profiles.find((x) => x.id === currentProfileId);
  const arr = state.entries[currentProfileId] || [];
  const total = arr.reduce((s, e) => s + Number(e.amount || 0), 0);
  let pf = 0,
    esi = 0;
  if (p.pfEnable) {
    pf = +(total * (Number(p.pfPercent || 0) / 100));
    esi = +(total * (Number(p.esiPercent || 0) / 100));
  }
  const net = +(total - pf - esi);
  document.getElementById("summaryContent").innerHTML = `
    <p><b>Profile:</b> ${p.name} — ${p.job}</p>
    <p><b>Total Earnings:</b> ₹${total.toLocaleString()}</p>
    ${
      p.pfEnable
        ? `<p>PF (${p.pfPercent}%): ₹${pf.toFixed(2)}</p><p>ESI (${
            p.esiPercent
          }%): ₹${esi.toFixed(2)}</p>`
        : ""
    }
    <p><b>Net Salary:</b> ₹${net.toLocaleString()}</p>
  `;
  summaryModal.classList.remove("hidden");
};
document.getElementById("closeSummaryBtn").onclick = () =>
  summaryModal.classList.add("hidden");

// Backup / Restore / CSV export
document.getElementById("backupBtn").onclick = () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: "application/json"
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `salary_backup_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
};

document.getElementById("restoreBtn").onclick = () => {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json";
  input.onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const text = await f.text();
    try {
      const obj = JSON.parse(text);
      state = obj;
      saveState();
      alert("Restore successful");
    } catch (err) {
      alert("Invalid backup file");
    }
  };
  input.click();
};

document.getElementById("exportCsvBtn").onclick = () => {
  if (!currentProfileId) return alert("Open a profile first");
  const arr = state.entries[currentProfileId] || [];
  const p = state.profiles.find((x) => x.id === currentProfileId);
  const rows = [["Date", "Hours", "OT Hours", "Amount", "Note"]];
  arr.forEach((r) =>
    rows.push([
      r.date,
      r.hours,
      r.otHours,
      r.amount,
      `"${(r.note || "").replace(/"/g, '""')}"`
    ])
  );
  const csv = rows.map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${p.name.replace(
    /\s+/g,
    "_"
  )}_entries_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
};

// theme & color
const colorTheme = document.getElementById("colorTheme");
colorTheme.onchange = (e) => {
  document.documentElement.setAttribute("data-theme", e.target.value);
  localStorage.setItem("salary_theme", e.target.value);
};
document.getElementById("themeToggle").onclick = () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("salary_dark", document.body.classList.contains("dark"));
};

function applyThemeFromStorage() {
  const th = localStorage.getItem("salary_theme") || "blue";
  document.documentElement.setAttribute("data-theme", th);
  colorTheme.value = th;
  const dark = localStorage.getItem("salary_dark") === "true";
  if (dark) document.body.classList.add("dark");
  else document.body.classList.remove("dark");
}

// initial setup
function init() {
  loadState();
  renderAll();

  // wire controls
  document.getElementById("addProfileBtn").onclick = () =>
    openProfileEditor(null);
  document.getElementById("addEntryBtn").onclick = () => openEntryModal(null);
  pfEnableEl.onchange = (e) =>
    pfFields.classList.toggle("hidden", !e.target.checked);
}

init();
// Open profile modal for add/edit
function openProfileEditor(id) {
  editingProfileId = id || null;
  profileModalTitle.textContent = editingProfileId
    ? "Edit Profile"
    : "Add Profile";

  if (editingProfileId) {
    const p = state.profiles.find((x) => x.id === editingProfileId);
    profileName.value = p.name;
    profileJob.value = p.job;
    profileSalary.value = p.salary;
    profileDays.value = p.daysPerMonth || 26;
    profileHoursPerDay.value = p.hoursPerDay || 8;
    profileOTRate.value = p.otRate || 0;
    pfEnableEl.checked = !!p.pfEnable;
    pfFields.classList.toggle("hidden", !p.pfEnable);
    pfPercent.value = p.pfPercent || 12;
    esiPercent.value = p.esiPercent || 1.75;
  } else {
    profileName.value = "";
    profileJob.value = "";
    profileSalary.value = "";
    profileDays.value = 26;
    profileHoursPerDay.value = 8;
    profileOTRate.value = 0;
    pfEnableEl.checked = false;
    pfFields.classList.add("hidden");
    pfPercent.value = 12;
    esiPercent.value = 1.75;
  }

  profileModal.classList.remove("hidden");
}

// Save profile
document.getElementById("saveProfileBtn").onclick = () => {
  const name = profileName.value.trim();
  const job = profileJob.value.trim();
  const salary = Number(profileSalary.value) || 0;
  const days = Number(profileDays.value) || 26;
  const hoursPerDay = Number(profileHoursPerDay.value) || 8;
  const otRate = Number(profileOTRate.value) || 0;
  const pfEnable = pfEnableEl.checked;
  const pfP = Number(pfPercent.value) || 0;
  const esiP = Number(esiPercent.value) || 0;

  if (!name || !job || !salary) {
    alert("Please fill Name, Job and Salary.");
    return;
  }

  if (editingProfileId) {
    // Edit existing profile
    const p = state.profiles.find((x) => x.id === editingProfileId);
    if (!p) return;
    p.name = name;
    p.job = job;
    p.salary = salary;
    p.daysPerMonth = days;
    p.hoursPerDay = hoursPerDay;
    p.otRate = otRate;
    p.pfEnable = pfEnable;
    p.pfPercent = pfP;
    p.esiPercent = esiP;
  } else {
    // Add new profile
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    state.profiles.push({
      id,
      name,
      job,
      salary,
      daysPerMonth: days,
      hoursPerDay: hoursPerDay,
      otRate: otRate,
      pfEnable: pfEnable,
      pfPercent: pfP,
      esiPercent: esiP
    });
  }

  editingProfileId = null;
  profileModal.classList.add("hidden");
  saveState();
};
