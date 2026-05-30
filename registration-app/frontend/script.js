/* ═══════════════════════════════════════════════
   Registration Portal — Frontend JavaScript Logic
   ═══════════════════════════════════════════════ */

const API_BASE = "http://localhost:5000/api";

// ─── Chip selection ────────────────────────────────────────────────────────
document.querySelectorAll(".chip").forEach(chip => {
  chip.addEventListener("click", () => {
    const cb = chip.querySelector("input[type='checkbox']");
    cb.checked = !cb.checked;
    chip.classList.toggle("selected", cb.checked);
    updateProgress();
    clearError("errInterest", "fieldInterest");
  });
});

// ─── Real-time validation & progress ──────────────────────────────────────
const nameInput    = document.getElementById("name");
const sectionInput = document.getElementById("section");

nameInput.addEventListener("input", () => {
  validateName(false);
  updateProgress();
});
sectionInput.addEventListener("change", () => {
  validateSection(false);
  updateProgress();
});

function validateName(showError = true) {
  const val = nameInput.value.trim();
  if (val.length >= 2) {
    nameInput.classList.add("valid");
    nameInput.classList.remove("invalid");
    document.getElementById("checkName").classList.add("visible");
    clearError("errName", "fieldName");
    return true;
  } else {
    nameInput.classList.remove("valid");
    nameInput.classList.add("invalid");
    document.getElementById("checkName").classList.remove("visible");
    if (showError) showError2("errName", "fieldName");
    return false;
  }
}

function validateSection(showError = true) {
  if (sectionInput.value) {
    sectionInput.classList.add("valid");
    sectionInput.classList.remove("invalid");
    clearError("errSection", "fieldSection");
    return true;
  } else {
    sectionInput.classList.remove("valid");
    sectionInput.classList.add("invalid");
    if (showError) showError2("errSection", "fieldSection");
    return false;
  }
}

function validateInterests(showError = true) {
  const selected = getSelectedInterests();
  if (selected.length > 0) {
    clearError("errInterest", "fieldInterest");
    return true;
  } else {
    if (showError) showError2("errInterest", "fieldInterest");
    return false;
  }
}

function getSelectedInterests() {
  return [...document.querySelectorAll(".chip input:checked")].map(cb => cb.value);
}

// ─── Progress Bar ──────────────────────────────────────────────────────────
function updateProgress() {
  let score = 0;
  if (nameInput.value.trim().length >= 2) score += 33;
  if (sectionInput.value)                 score += 33;
  if (getSelectedInterests().length > 0)  score += 34;
  document.getElementById("progressFill").style.width = score + "%";
}

// ─── Error helpers ─────────────────────────────────────────────────────────
function showError2(errId, fieldId) {
  document.getElementById(errId).classList.add("visible");
  document.getElementById(fieldId)?.classList.add("has-error");
}
function clearError(errId, fieldId) {
  document.getElementById(errId).classList.remove("visible");
  document.getElementById(fieldId)?.classList.remove("has-error");
}

// ─── Toast ─────────────────────────────────────────────────────────────────
function showToast(message, type = "success") {
  const toast   = document.getElementById("toast");
  const toastMsg  = document.getElementById("toastMsg");
  const toastIcon = document.getElementById("toastIcon");

  toastMsg.textContent  = message;
  toastIcon.textContent = type === "success" ? "✅" : "❌";
  toast.className = `toast ${type}`;
  toast.classList.remove("hidden");

  setTimeout(() => toast.classList.add("hidden"), 4500);
}

// ─── Form Submit ───────────────────────────────────────────────────────────
document.getElementById("regForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const nameOk     = validateName(true);
  const sectionOk  = validateSection(true);
  const interestOk = validateInterests(true);

  if (!nameOk || !sectionOk || !interestOk) return;

  const payload = {
    name:          nameInput.value.trim(),
    section:       sectionInput.value,
    interested_in: getSelectedInterests().join(", "),
  };

  setLoading(true);

  try {
    const res  = await fetch(`${API_BASE}/register`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(payload),
    });
    const data = await res.json();

    if (res.ok && data.success) {
      // Show success overlay
      document.getElementById("successMsg").textContent =
        `Hi ${payload.name}! You've joined ${payload.section}.`;
      document.getElementById("successOverlay").classList.remove("hidden");

      // If panel is open, refresh it
      if (!document.getElementById("panelSection").classList.contains("hidden")) {
        loadRegistrations();
      }
    } else {
      showToast(data.message || "Registration failed.", "error");
    }
  } catch (err) {
    showToast("Cannot connect to server. Make sure the backend is running on port 5000.", "error");
    console.error(err);
  } finally {
    setLoading(false);
  }
});

// ─── Loading state ─────────────────────────────────────────────────────────
function setLoading(on) {
  const btn    = document.getElementById("submitBtn");
  const btnTxt = document.getElementById("btnText");
  const loader = document.getElementById("btnLoader");
  btn.disabled    = on;
  btnTxt.textContent = on ? "Registering…" : "Register Now";
  loader.classList.toggle("hidden", !on);
}

// ─── Close Success Overlay & Reset Form ───────────────────────────────────
function closeSuccess() {
  document.getElementById("successOverlay").classList.add("hidden");
  document.getElementById("regForm").reset();
  document.querySelectorAll(".chip").forEach(c => c.classList.remove("selected"));
  document.querySelectorAll(".chip input").forEach(cb => (cb.checked = false));
  ["name", "section"].forEach(id => {
    document.getElementById(id).classList.remove("valid", "invalid");
  });
  document.getElementById("checkName").classList.remove("visible");
  document.getElementById("progressFill").style.width = "0%";
}
window.closeSuccess = closeSuccess;

// ─── Toggle Registrations Panel ────────────────────────────────────────────
function togglePanel() {
  const panel = document.getElementById("panelSection");
  const isHidden = panel.classList.contains("hidden");
  panel.classList.toggle("hidden", !isHidden);
  document.getElementById("btnViewAll").innerHTML =
    isHidden
      ? '<span class="btn-icon">✖️</span> Hide Registrations'
      : '<span class="btn-icon">📋</span> View Registrations';
  if (isHidden) loadRegistrations();
}
window.togglePanel = togglePanel;

// ─── Load & Render Registrations ───────────────────────────────────────────
async function loadRegistrations() {
  const tbody = document.getElementById("regTableBody");
  tbody.innerHTML = `<tr><td colspan="6" class="no-data">Loading…</td></tr>`;

  try {
    const res  = await fetch(`${API_BASE}/registrations`);
    const data = await res.json();

    if (!data.success || data.data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="no-data">No registrations yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = data.data.map((r, i) => {
      const tags = r.interested_in
        .split(",")
        .map(t => `<span class="interest-tag">${t.trim()}</span>`)
        .join("");
      return `
        <tr>
          <td>${i + 1}</td>
          <td style="color:#f1f5f9;font-weight:600;">${escapeHtml(r.name)}</td>
          <td>${escapeHtml(r.section)}</td>
          <td>${tags}</td>
          <td style="font-size:0.78rem;">${r.created_at}</td>
          <td>
            <button class="btn-del" onclick="deleteRegistration(${r.id})">🗑 Delete</button>
          </td>
        </tr>`;
    }).join("");

  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6" class="no-data" style="color:#fca5a5;">Failed to load. Is the backend running?</td></tr>`;
  }
}
window.loadRegistrations = loadRegistrations;

// ─── Delete a Registration ─────────────────────────────────────────────────
async function deleteRegistration(id) {
  if (!confirm("Are you sure you want to delete this registration?")) return;
  try {
    const res  = await fetch(`${API_BASE}/registrations/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (data.success) {
      showToast("Registration deleted.", "success");
      loadRegistrations();
    }
  } catch (err) {
    showToast("Delete failed. Check backend connection.", "error");
  }
}
window.deleteRegistration = deleteRegistration;

// ─── HTML Escape Helper ────────────────────────────────────────────────────
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
