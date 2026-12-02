// ================= CLOUD DATABASE CONFIGURATION =================
const RAW_SUPABASE_URL = "https://qwdnssjnvgyctuvmgwzs.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_E0s6i84THVhpYnyggTLvtg_a5aY2Tst";
const LAST_SYNC_STORAGE_KEY = "fitfolio_last_pulled_at";// ================= CLOUD DATABASE CONFIGURATION =================
// const RAW_SUPABASE_URL = "https://qwdnssjnvgyctuvmgwzs.supabase.co";
// const SUPABASE_ANON_KEY = "YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY";
// const LAST_SYNC_STORAGE_KEY = "fitfolio_last_pulled_at";
const REMEMBERED_DEVICE_KEY = "fitfolio_remembered_user_v1";

function normalizeSupabaseUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim().replace(/^["']|["']$/g, "");
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return "";
    return parsed.origin;
  } catch (_) {
    return "";
  }
}

const SUPABASE_URL = normalizeSupabaseUrl(RAW_SUPABASE_URL);
const hasValidKey =
  typeof SUPABASE_ANON_KEY === "string" &&
  SUPABASE_ANON_KEY.trim().length > 10 &&
  !SUPABASE_ANON_KEY.trim().startsWith("YOUR_");

const supabaseClient =
  window.supabase && SUPABASE_URL && hasValidKey
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY.trim())
    : null;

// ================= LOCAL OFFLINE DATABASE (DEXIE / INDEXEDDB) =================
const db = new Dexie("FitFolioAaswaniDB");
db.version(1).stores({
  customers: "id, firstName, lastName, phone, updatedAt, syncStatus",
  measurements: "id, customerId, garmentType, createdAt, syncStatus"
});
db.version(2).stores({
  customers: "id, firstName, lastName, phone, updatedAt, deletedAt, syncStatus",
  measurements: "id, customerId, garmentType, createdAt, syncStatus"
});
db.version(3).stores({
  customers: "id, firstName, lastName, phone, updatedAt, deletedAt, syncStatus",
  measurements: "id, customerId, garmentType, createdAt, syncStatus",
  users: "id, email, displayName, updatedAt, syncStatus"
});

if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist();
}

const GARMENT_TEMPLATES = {
  Frock: [
    "Full Length", "Yoke", "Shoulder", "Chest",
    "Waist", "Hip", "Sleeve", "Round",
    "Armhole", "Front Neck", "Back Neck"
  ],
  Blouse: [
    "Full Length", "Shoulder", "Chest", "Waist",
    "Sleeve", "Round", "Armhole", "Front Neck",
    "Back Neck", "Front 1", "Front 2"
  ],
  Lehanga: [
    "Skirt Length", "Skirt Waist", "Skirt Hip",
    "Blouse Length", "Blouse Chest", "Blouse Waist",
    "Sleeve Length", "Dupatta Length", "Dupatta Width"
  ]
};

let activeUser = null;
let activeCustomerId = null;
let currentUnit = "in";
let isSyncing = false;
let lastSyncError = "";

// ================= PASSWORD HASHING (WEB CRYPTO PBKDF2) =================
function bytesToHex(bytes) {
  return Array.from(bytes).map(b => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

async function hashPassword(password, existingSaltHex = null) {
  const saltBytes = existingSaltHex
    ? hexToBytes(existingSaltHex)
    : crypto.getRandomValues(new Uint8Array(16));

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBytes,
      iterations: 150000,
      hash: "SHA-256"
    },
    keyMaterial,
    256
  );

  return {
    saltHex: bytesToHex(saltBytes),
    hashHex: bytesToHex(new Uint8Array(derivedBits))
  };
}

function constantTimeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// ================= AUTH & REMEMBER ON DEVICE =================
function normalizeIdentifier(raw) {
  return String(raw || "").trim().toLowerCase();
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  const errEl = document.getElementById("loginErr");
  const identifier = normalizeIdentifier(document.getElementById("loginEmail").value);
  const password = document.getElementById("loginPassword").value;
  const rememberDevice = Boolean(document.getElementById("rememberDeviceCheck")?.checked);

  if (errEl) errEl.textContent = "";
  if (!identifier || !password) {
    if (errEl) errEl.textContent = "Enter your email/username and password.";
    return;
  }

  // Pull latest users from Supabase if online so accounts created on another device work
  if (navigator.onLine && supabaseClient) {
    await pullUsersFromCloud();
  }

  const localUser = await db.users.where("email").equals(identifier).first();
  if (!localUser) {
    if (errEl) errEl.textContent = "No account found for that email/username.";
    return;
  }

  const computed = await hashPassword(password, localUser.passwordSalt);
  if (!constantTimeEqual(computed.hashHex, localUser.passwordHash)) {
    if (errEl) errEl.textContent = "Incorrect password.";
    return;
  }

  await completeSignIn(localUser, rememberDevice);
}

async function handleRegisterOrUpdateUser(e) {
  e.preventDefault();
  const statusEl = document.getElementById("authFormMsg");
  const email = normalizeIdentifier(document.getElementById("regEmail").value);
  const displayName = (document.getElementById("regName")?.value || "").trim();
  const password = document.getElementById("regPassword").value;
  const rememberDevice = Boolean(document.getElementById("rememberDeviceCheck")?.checked);

  if (!email || password.length < 6) {
    if (statusEl) statusEl.textContent = "Provide a valid email/username and a password (min 6 chars).";
    return;
  }

  if (navigator.onLine && supabaseClient) {
    await pullUsersFromCloud();
  }

  const existing = await db.users.where("email").equals(email).first();
  const hashed = await hashPassword(password);
  const now = new Date().toISOString();

  const userRecord = {
    id: existing ? existing.id : crypto.randomUUID(),
    email,
    displayName: displayName || (existing ? existing.displayName : email.split("@")[0]),
    passwordHash: hashed.hashHex,
    passwordSalt: hashed.saltHex,
    updatedAt: now,
    syncStatus: "pending"
  };

  await db.users.put(userRecord);
  if (statusEl) statusEl.textContent = existing ? "Credentials updated." : "Account created.";
  await completeSignIn(userRecord, rememberDevice);
}

async function completeSignIn(userRecord, rememberDevice) {
  activeUser = {
    id: userRecord.id,
    email: userRecord.email,
    displayName: userRecord.displayName
  };

  if (rememberDevice) {
    const tokenBytes = crypto.getRandomValues(new Uint8Array(16));
    localStorage.setItem(
      REMEMBERED_DEVICE_KEY,
      JSON.stringify({
        userId: userRecord.id,
        email: userRecord.email,
        deviceToken: bytesToHex(tokenBytes),
        rememberedAt: new Date().toISOString()
      })
    );
  } else {
    localStorage.removeItem(REMEMBERED_DEVICE_KEY);
  }

  const userBadge = document.getElementById("activeUserLabel");
  if (userBadge) userBadge.textContent = activeUser.displayName || activeUser.email;

  await switchView("hubView");
  if (navigator.onLine) await syncNow(false);
}

async function tryRememberedDeviceLogin() {
  const raw = localStorage.getItem(REMEMBERED_DEVICE_KEY);
  if (!raw) return false;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed.email) return false;
    const emailInput = document.getElementById("loginEmail");
    const rememberBox = document.getElementById("rememberDeviceCheck");
    if (emailInput) emailInput.value = parsed.email;
    if (rememberBox) rememberBox.checked = true;

    if (navigator.onLine && supabaseClient) {
      await pullUsersFromCloud();
    }
    const localUser = await db.users.where("email").equals(normalizeIdentifier(parsed.email)).first();
    if (localUser) {
      await completeSignIn(localUser, true);
      return true;
    }
  } catch (_) {
    localStorage.removeItem(REMEMBERED_DEVICE_KEY);
  }
  return false;
}

function lockPortal() {
  activeUser = null;
  const pwInput = document.getElementById("loginPassword");
  if (pwInput) pwInput.value = "";
  switchView("loginView");
}

function forgetThisDevice() {
  localStorage.removeItem(REMEMBERED_DEVICE_KEY);
  const rememberBox = document.getElementById("rememberDeviceCheck");
  if (rememberBox) rememberBox.checked = false;
  lockPortal();
}

function handleBrandClick() {
  if (activeUser) switchView("hubView");
}

// ================= VIEW ROUTING =================
async function switchView(viewId) {
  if (viewId !== "loginView" && !activeUser) {
    viewId = "loginView";
  }

  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  const target = document.getElementById(viewId);
  if (target) target.classList.add("active");

  const unlocked = Boolean(activeUser) && viewId !== "loginView";
  const navTabs = document.getElementById("navTabs");
  const lockBtn = document.getElementById("lockBtn");
  if (navTabs) navTabs.classList.toggle("visible", unlocked);
  if (lockBtn) lockBtn.style.display = unlocked ? "inline-block" : "none";

  document.querySelectorAll(".nav-tab").forEach(tab => {
    tab.classList.toggle("active", tab.dataset.view === viewId);
  });

  if (viewId === "hubView") await refreshHubStats();
  if (viewId === "archiveView") await renderArchiveDirectory();
  await updateQueueStatus();
}

// ================= HUB & STATS =================
async function getActiveCustomers() {
  const all = await db.customers.orderBy("updatedAt").reverse().toArray();
  return all.filter(c => !c.deletedAt);
}

async function refreshHubStats() {
  const customers = await getActiveCustomers();
  const activeIds = new Set(customers.map(c => c.id));
  const allMeasurements = await db.measurements.toArray();
  const activeMeasurementsCount = allMeasurements.filter(m => activeIds.has(m.customerId)).length;

  document.getElementById("statClients").textContent = customers.length;
  document.getElementById("statFittings").textContent = activeMeasurementsCount;

  const recentWrap = document.getElementById("recentClientsList");
  if (customers.length === 0) {
    recentWrap.innerHTML = `<p style="color:var(--muted); font-size:0.9rem;">No clients recorded yet. Click <strong>New Customer Fitting</strong> to begin.</p>`;
    return;
  }

  recentWrap.innerHTML = customers.slice(0, 6).map(c => `
    <div class="client-mini-card" onclick="jumpToCustomer('${c.id}')">
      <div>
        <div style="font-weight:700; color:var(--ink);">${escapeHtml(c.firstName)} ${escapeHtml(c.lastName || "")}</div>
        <div style="font-size:0.8rem; color:var(--muted); margin-top:2px;">${escapeHtml(c.phone || "No phone on file")}</div>
      </div>
      <span style="color:var(--gold); font-weight:700;">→</span>
    </div>
  `).join("");
}

async function jumpToCustomer(customerId) {
  activeCustomerId = customerId;
  await switchView("archiveView");
}

// ================= NUMERIC & UNIT HELPERS =================
function sanitizeDecimalInput(inputEl) {
  let cleaned = inputEl.value.replace(/[^0-9.]/g, "");
  const parts = cleaned.split(".");
  if (parts.length > 2) cleaned = parts[0] + "." + parts.slice(1).join("");
  inputEl.value = cleaned;
}

function setMeasurementUnit(newUnit) {
  if (newUnit === currentUnit) return;
  const factor = newUnit === "cm" ? 2.54 : 1 / 2.54;
  currentUnit = newUnit;

  document.querySelectorAll(".unit-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.unit === newUnit);
  });
  document.querySelectorAll(".unit-suffix").forEach(el => {
    el.textContent = newUnit;
  });
  document.querySelectorAll("#dynamicSheetWrap input[data-field]").forEach(inp => {
    const raw = parseFloat(inp.value);
    if (!Number.isNaN(raw) && raw > 0) {
      inp.value = parseFloat((raw * factor).toFixed(2)).toString();
    }
  });
}

// ================= NEW FITTING =================
function openNewEntry(prefillCustomer = null) {
  document.getElementById("fittingForm").reset();
  document.getElementById("selectedGarment").value = "";
  document.getElementById("dynamicSheetWrap").innerHTML = "";
  document.querySelectorAll(".garment-option").forEach(el => el.classList.remove("selected"));

  const banner = document.getElementById("saveBanner");
  banner.className = "alert-pill";
  banner.textContent = "";

  if (prefillCustomer) {
    document.getElementById("formHeading").textContent = `New Fitting — ${prefillCustomer.firstName} ${prefillCustomer.lastName || ""}`;
    document.getElementById("firstName").value = prefillCustomer.firstName || "";
    document.getElementById("lastName").value = prefillCustomer.lastName || "";
    document.getElementById("phone").value = prefillCustomer.phone || "";
    document.getElementById("email").value = prefillCustomer.email || "";
    document.getElementById("address").value = prefillCustomer.address || "";
    document.getElementById("zipCode").value = prefillCustomer.zipCode || "";
  } else {
    document.getElementById("formHeading").textContent = "New Customer Fitting";
  }

  switchView("newView");
}

function selectGarment(garment) {
  document.getElementById("selectedGarment").value = garment;
  document.querySelectorAll(".garment-option").forEach(card => {
    card.classList.toggle("selected", card.dataset.garment === garment);
  });

  const fields = GARMENT_TEMPLATES[garment] || [];
  const wrap = document.getElementById("dynamicSheetWrap");

  wrap.innerHTML = `
    <div class="atelier-sheet">
      <div class="atelier-sheet-head">
        <div>
          <h3>${garment} Measurement Sheet</h3>
          <span style="font-size:0.78rem; color:var(--muted);">Numeric & decimal values only</span>
        </div>
        <div class="unit-toggle" role="group" aria-label="Measurement Unit">
          <button type="button" class="unit-btn ${currentUnit === "in" ? "active" : ""}" data-unit="in" onclick="setMeasurementUnit('in')">Inches (in)</button>
          <button type="button" class="unit-btn ${currentUnit === "cm" ? "active" : ""}" data-unit="cm" onclick="setMeasurementUnit('cm')">Centimeters (cm)</button>
        </div>
      </div>
      <div class="measure-grid">
        ${fields.map((f, i) => `
          <div class="measure-cell">
            <label for="mf_${i}">${f}</label>
            <div class="measure-input-row">
              <input
                type="text"
                inputmode="decimal"
                pattern="^[0-9]*\\.?[0-9]+$"
                id="mf_${i}"
                data-field="${f}"
                placeholder="0.0"
                oninput="sanitizeDecimalInput(this)"
              />
              <span class="unit-suffix">${currentUnit}</span>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

async function handleSaveFitting(e) {
  e.preventDefault();
  const banner = document.getElementById("saveBanner");

  const firstName = document.getElementById("firstName").value.trim();
  const lastName = document.getElementById("lastName").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const email = document.getElementById("email").value.trim();
  const address = document.getElementById("address").value.trim();
  const zipCode = document.getElementById("zipCode").value.trim();
  const garmentType = document.getElementById("selectedGarment").value;

  if (!firstName) {
    banner.className = "alert-pill warn";
    banner.textContent = "Please enter the client's first name.";
    return;
  }

  const values = {};
  let hasInvalidNumber = false;

  document.querySelectorAll("#dynamicSheetWrap input[data-field]").forEach(inp => {
    const rawStr = inp.value.trim();
    if (!rawStr) return;
    const numVal = Number(rawStr);
    if (!Number.isFinite(numVal) || numVal <= 0) {
      hasInvalidNumber = true;
      return;
    }
    values[inp.dataset.field] = numVal;
  });

  if (hasInvalidNumber) {
    banner.className = "alert-pill warn";
    banner.textContent = "Please enter valid positive numbers or decimals for measurements.";
    return;
  }

  const now = new Date().toISOString();
  const sameFirst = await db.customers.where("firstName").equalsIgnoreCase(firstName).toArray();
  const existing = sameFirst.find(c => (c.lastName || "").toLowerCase() === lastName.toLowerCase());
  const customerId = existing ? existing.id : crypto.randomUUID();

  await db.transaction("rw", db.customers, db.measurements, async () => {
    await db.customers.put({
      id: customerId,
      firstName,
      lastName,
      phone: phone || (existing ? existing.phone : ""),
      email: email || (existing ? existing.email : ""),
      address: address || (existing ? existing.address : ""),
      zipCode: zipCode || (existing ? existing.zipCode : ""),
      updatedAt: now,
      deletedAt: null,
      syncStatus: "pending"
    });

    if (garmentType) {
      await db.measurements.add({
        id: crypto.randomUUID(),
        customerId,
        garmentType,
        unit: currentUnit,
        values,
        createdAt: now,
        syncStatus: "pending"
      });
    }
  });

  activeCustomerId = customerId;
  await updateQueueStatus();

  if (!supabaseClient) {
    banner.className = "alert-pill warn";
    banner.textContent = `Saved ${firstName} ${lastName} locally. Configure RAW_SUPABASE_URL and SUPABASE_ANON_KEY in app.js to sync.`;
    return;
  }

  if (navigator.onLine) {
    const result = await syncNow(false);
    if (result && result.ok) {
      banner.className = "alert-pill ok";
      banner.textContent = `Saved ${firstName} ${lastName} locally and synced to Supabase database.`;
    } else {
      banner.className = "alert-pill warn";
      banner.textContent = `Saved locally; database sync failed: ${result?.error || "unknown error"}.`;
    }
  } else {
    banner.className = "alert-pill ok";
    banner.textContent = `Offline Mode: Saved ${firstName} ${lastName} locally. Will sync to database when online.`;
  }
}

// ================= ARCHIVE & DELETE CUSTOMER =================
function openArchive() {
  switchView("archiveView");
}

async function renderArchiveDirectory() {
  const q = document.getElementById("liveSearchInput").value.trim().toLowerCase();
  const all = await getActiveCustomers();
  const filtered = all.filter(c => {
    const full = `${c.firstName} ${c.lastName || ""} ${c.phone || ""}`.toLowerCase();
    return full.includes(q);
  });

  const dirEl = document.getElementById("clientDirectory");
  if (filtered.length === 0) {
    dirEl.innerHTML = `<p style="color:var(--muted); font-size:0.9rem;">No matching clients found.</p>`;
    document.getElementById("clientDetailPane").innerHTML = `<p style="color:var(--muted);">No client selected.</p>`;
    return;
  }

  if (!activeCustomerId || !filtered.some(c => c.id === activeCustomerId)) {
    activeCustomerId = filtered[0].id;
  }

  dirEl.innerHTML = filtered.map(c => `
    <div class="dir-item ${c.id === activeCustomerId ? "active" : ""}" onclick="selectArchiveClient('${c.id}')">
      <h4>${escapeHtml(c.firstName)} ${escapeHtml(c.lastName || "")}</h4>
      <span>${escapeHtml(c.phone || "No phone")}</span>
    </div>
  `).join("");

  await renderClientDetail(activeCustomerId);
}

async function selectArchiveClient(customerId) {
  activeCustomerId = customerId;
  await renderArchiveDirectory();
}

async function renderClientDetail(customerId) {
  const pane = document.getElementById("clientDetailPane");
  const cust = await db.customers.get(customerId);
  if (!cust || cust.deletedAt) {
    pane.innerHTML = `<p style="color:var(--muted);">No client selected.</p>`;
    return;
  }

  const records = await db.measurements
    .where("customerId").equals(customerId)
    .reverse()
    .sortBy("createdAt");

  const recordsHtml = records.length === 0
    ? `<p style="color:var(--muted); margin-top:18px;">No garment fittings recorded yet for this client.</p>`
    : records.map(r => {
        const unitLabel = escapeHtml(r.unit || "in");
        const entries = Object.entries(r.values || {});
        return `
          <div class="record-card">
            <div class="record-card-head">
              <h4>${escapeHtml(r.garmentType)} <span style="font-size:0.8rem; font-weight:600; color:var(--gold);">(${unitLabel})</span></h4>
              <span style="font-size:0.78rem; color:var(--muted);">${new Date(r.createdAt).toLocaleDateString()}</span>
            </div>
            <div class="spec-tags">
              ${entries.length
                ? entries.map(([k, v]) => `<span class="spec-tag"><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)} ${unitLabel}</span>`).join("")
                : `<span style="color:var(--muted); font-size:0.85rem;">No measurement numbers entered</span>`}
            </div>
          </div>
        `;
      }).join("");

  pane.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; flex-wrap:wrap;">
      <div>
        <h3 style="font-family:var(--font-display); font-size:1.9rem; color:var(--burgundy);">
          ${escapeHtml(cust.firstName)} ${escapeHtml(cust.lastName || "")}
        </h3>
        <p style="font-size:0.86rem; color:var(--muted); margin-top:4px;">
          ${escapeHtml(cust.phone || "—")} • ${escapeHtml(cust.email || "—")} • ${escapeHtml(cust.address || "—")} ${escapeHtml(cust.zipCode || "")}
        </p>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn-couture" style="padding:10px 18px; font-size:0.82rem;"
                onclick='addFittingForClient("${cust.id}")'>+ Add Fitting</button>
        <button type="button" class="icon-btn" style="padding:10px 16px; font-size:0.82rem; border-color:#fca5a5; color:#b91c1c;"
                onclick='deleteCustomerRecord("${cust.id}")'>Delete Customer</button>
      </div>
    </div>
    ${recordsHtml}
  `;
}

async function deleteCustomerRecord(customerId) {
  const cust = await db.customers.get(customerId);
  if (!cust) return;

  const fullName = `${cust.firstName} ${cust.lastName || ""}`.trim();
  const confirmed = confirm(
    `Delete ${fullName} and all of their saved measurements? This will also sync to the cloud database when online.`
  );
  if (!confirmed) return;

  const now = new Date().toISOString();

  await db.transaction("rw", db.customers, db.measurements, async () => {
    await db.customers.put({
      ...cust,
      updatedAt: now,
      deletedAt: now,
      syncStatus: "pending"
    });
    await db.measurements.where("customerId").equals(customerId).delete();
  });

  if (activeCustomerId === customerId) {
    activeCustomerId = null;
  }

  await updateQueueStatus();
  await renderArchiveDirectory();

  if (navigator.onLine && supabaseClient) {
    await syncNow(false);
  }
}

async function addFittingForClient(customerId) {
  const cust = await db.customers.get(customerId);
  if (cust) openNewEntry(cust);
}

// ================= TWO-WAY SUPABASE SYNC (USERS + CUSTOMERS + MEASUREMENTS) =================
async function pushUsersToCloud() {
  if (!supabaseClient || !navigator.onLine) return;
  const pendingUsers = await db.users.where("syncStatus").equals("pending").toArray();
  if (pendingUsers.length === 0) return;

  const rows = pendingUsers.map(u => ({
    id: u.id,
    email: u.email,
    display_name: u.displayName || "",
    password_hash: u.passwordHash,
    password_salt: u.passwordSalt,
    updated_at: u.updatedAt || new Date().toISOString()
  }));

  const { error } = await supabaseClient
    .from("boutique_users")
    .upsert(rows, { onConflict: "id" });

  if (error) throw new Error(`boutique_users upsert: ${error.message}`);

  await db.transaction("rw", db.users, async () => {
    for (const u of pendingUsers) {
      await db.users.update(u.id, { syncStatus: "synced" });
    }
  });
}

async function pullUsersFromCloud() {
  if (!supabaseClient || !navigator.onLine) return;
  const { data, error } = await supabaseClient
    .from("boutique_users")
    .select("id, email, display_name, password_hash, password_salt, updated_at");

  if (error || !data || data.length === 0) return;

  const mapped = data.map(r => ({
    id: r.id,
    email: normalizeIdentifier(r.email),
    displayName: r.display_name || "",
    passwordHash: r.password_hash,
    passwordSalt: r.password_salt,
    updatedAt: r.updated_at,
    syncStatus: "synced"
  }));

  await db.users.bulkPut(mapped);
}

async function syncNow(fullPull = false) {
  updateNetIndicator();
  await updateQueueStatus();

  if (!navigator.onLine) {
    lastSyncError = "Offline";
    await updateQueueStatus();
    return { ok: false, error: "offline" };
  }
  if (!supabaseClient) {
    lastSyncError = "Invalid RAW_SUPABASE_URL or SUPABASE_ANON_KEY in app.js";
    await updateQueueStatus();
    return { ok: false, error: lastSyncError };
  }
  if (isSyncing) return { ok: true };

  isSyncing = true;
  document.getElementById("queueText").textContent = "Syncing...";

  try {
    await pushUsersToCloud();
    await pullUsersFromCloud();

    const allLocalCustomers = await db.customers.toArray();
    const customersToPush = allLocalCustomers.filter(c => c.syncStatus !== "synced" || fullPull);

    if (customersToPush.length > 0) {
      const customerRows = customersToPush.map(c => ({
        id: c.id,
        first_name: c.firstName,
        last_name: c.lastName || "",
        phone: c.phone || "",
        email: c.email || "",
        address: c.address || "",
        zip_code: c.zipCode || "",
        updated_at: c.updatedAt || new Date().toISOString(),
        deleted_at: c.deletedAt || null
      }));

      const { error: custErr } = await supabaseClient
        .from("customers")
        .upsert(customerRows, { onConflict: "id" });

      if (custErr) throw new Error(`customers upsert: ${custErr.message}`);

      const deletedIds = customersToPush.filter(c => c.deletedAt).map(c => c.id);
      if (deletedIds.length > 0) {
        const { error: delMeasErr } = await supabaseClient
          .from("measurements")
          .delete()
          .in("customer_id", deletedIds);
        if (delMeasErr) throw new Error(`measurements delete: ${delMeasErr.message}`);
      }

      await db.transaction("rw", db.customers, async () => {
        for (const c of customersToPush) {
          await db.customers.update(c.id, { syncStatus: "synced" });
        }
      });
    }

    const allLocalMeasurements = await db.measurements.toArray();
    const measurementsToPush = allLocalMeasurements.filter(m => m.syncStatus !== "synced" || fullPull);

    if (measurementsToPush.length > 0) {
      const measurementRows = measurementsToPush.map(m => ({
        id: m.id,
        customer_id: m.customerId,
        garment_type: m.garmentType,
        unit: m.unit || "in",
        values: m.values || {},
        created_at: m.createdAt || new Date().toISOString()
      }));

      const { error: measErr } = await supabaseClient
        .from("measurements")
        .upsert(measurementRows, { onConflict: "id" });

      if (measErr) throw new Error(`measurements upsert: ${measErr.message}`);

      await db.transaction("rw", db.measurements, async () => {
        for (const m of measurementsToPush) {
          await db.measurements.update(m.id, { syncStatus: "synced" });
        }
      });
    }

    const lastPulledAt = fullPull
      ? "1970-01-01T00:00:00.000Z"
      : (localStorage.getItem(LAST_SYNC_STORAGE_KEY) || "1970-01-01T00:00:00.000Z");
    let maxWatermark = localStorage.getItem(LAST_SYNC_STORAGE_KEY) || "1970-01-01T00:00:00.000Z";

    const { data: remoteCustomers, error: pullCustErr } = await supabaseClient
      .from("customers")
      .select("*")
      .gt("updated_at", lastPulledAt);

    if (pullCustErr) throw new Error(`customers pull: ${pullCustErr.message}`);

    if (remoteCustomers && remoteCustomers.length > 0) {
      const mappedCustomers = remoteCustomers.map(r => {
        if (r.updated_at && r.updated_at > maxWatermark) maxWatermark = r.updated_at;
        return {
          id: r.id,
          firstName: r.first_name,
          lastName: r.last_name || "",
          phone: r.phone || "",
          email: r.email || "",
          address: r.address || "",
          zipCode: r.zip_code || "",
          updatedAt: r.updated_at,
          deletedAt: r.deleted_at || null,
          syncStatus: "synced"
        };
      });
      await db.customers.bulkPut(mappedCustomers);

      const pulledDeletedIds = mappedCustomers.filter(c => c.deletedAt).map(c => c.id);
      if (pulledDeletedIds.length > 0) {
        await db.measurements.where("customerId").anyOf(pulledDeletedIds).delete();
      }
    }

    const { data: remoteMeasurements, error: pullMeasErr } = await supabaseClient
      .from("measurements")
      .select("*")
      .gt("created_at", lastPulledAt);

    if (pullMeasErr) throw new Error(`measurements pull: ${pullMeasErr.message}`);

    if (remoteMeasurements && remoteMeasurements.length > 0) {
      const mappedMeasurements = remoteMeasurements.map(r => {
        if (r.created_at && r.created_at > maxWatermark) maxWatermark = r.created_at;
        return {
          id: r.id,
          customerId: r.customer_id,
          garmentType: r.garment_type,
          unit: r.unit || "in",
          values: r.values || {},
          createdAt: r.created_at,
          syncStatus: "synced"
        };
      });
      await db.measurements.bulkPut(mappedMeasurements);
    }

    localStorage.setItem(LAST_SYNC_STORAGE_KEY, maxWatermark);
    lastSyncError = "";

    await updateQueueStatus();
    if (document.getElementById("hubView").classList.contains("active")) {
      await refreshHubStats();
    }
    if (document.getElementById("archiveView").classList.contains("active")) {
      await renderArchiveDirectory();
    }
    return { ok: true };
  } catch (err) {
    lastSyncError = err.message || "sync failed";
    console.error("FitFolio Sync Error:", lastSyncError);
    await updateQueueStatus();
    return { ok: false, error: lastSyncError };
  } finally {
    isSyncing = false;
  }
}

async function updateQueueStatus() {
  const c = await db.customers.where("syncStatus").equals("pending").count();
  const m = await db.measurements.where("syncStatus").equals("pending").count();
  const u = await db.users.where("syncStatus").equals("pending").count();
  const total = c + m + u;
  const labelEl = document.getElementById("queueText");
  const hubBanner = document.getElementById("hubDbBanner");
  const hubMsg = document.getElementById("hubDbMessage");

  if (!supabaseClient) {
    if (labelEl) labelEl.textContent = "Local Only";
    if (hubBanner && hubMsg) {
      hubBanner.className = "db-status-bar warn";
      hubMsg.textContent = "Check RAW_SUPABASE_URL and SUPABASE_ANON_KEY in app.js.";
    }
    return;
  }

  if (lastSyncError && lastSyncError !== "Offline") {
    if (labelEl) labelEl.textContent = "Sync Error";
    if (hubBanner && hubMsg) {
      hubBanner.className = "db-status-bar err";
      hubMsg.textContent = `Supabase Sync Error: ${lastSyncError}`;
    }
    return;
  }

  if (!navigator.onLine) {
    if (labelEl) labelEl.textContent = total === 0 ? "Offline" : `${total} queued`;
    if (hubBanner && hubMsg) {
      hubBanner.className = "db-status-bar warn";
      hubMsg.textContent = `Offline Mode: ${total} item(s) saved locally on this device.`;
    }
    return;
  }

  if (labelEl) labelEl.textContent = total === 0 ? "DB Synced" : `${total} queued`;
  if (hubBanner && hubMsg) {
    hubBanner.className = "db-status-bar ok";
    hubMsg.textContent = total === 0
      ? "Connected to Supabase: Local device and cloud database are in sync."
      : `Connected to Supabase: ${total} item(s) pending upload.`;
  }
}

function updateNetIndicator() {
  const online = navigator.onLine;
  const dot = document.getElementById("netDot");
  const text = document.getElementById("netText");
  if (dot) dot.className = `status-dot ${online ? "online" : "offline"}`;
  if (text) text.textContent = online ? "Online" : "Offline";
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

window.addEventListener("online", () => {
  updateNetIndicator();
  syncNow(false);
});
window.addEventListener("offline", () => {
  updateNetIndicator();
  updateQueueStatus();
});

updateNetIndicator();
updateQueueStatus();
tryRememberedDeviceLogin();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js");
}