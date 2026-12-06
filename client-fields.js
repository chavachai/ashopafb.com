/* =====================================================================
   Client form helpers (used by the New fitting form and the Edit client pop-up)
   - Phone: country-code picker (default India +91) with per-country digit rules
   - PIN code: looks up the area (India Post data) and feeds address suggestions
   - Suggestions: first/last names from saved clients (+ common surnames),
     addresses from PIN areas and saved clients, email domains
   Fields opt in with data attributes, so markup added later (pop-ups) is
   picked up automatically:
     <input type="tel" data-phone>
     <input data-suggest="firstName|lastName|email|address">
     <input data-pin>             (PIN code input)
   ===================================================================== */
(function () {
  "use strict";

  const tr = (key, vars, fallback) => {
    try {
      const out = typeof t === "function" ? t(key, vars) : null;
      if (out && out !== key) return out;
    } catch (_) { /* fall through */ }
    let s = fallback || key;
    Object.entries(vars || {}).forEach(([k, v]) => { s = s.split(`{${k}}`).join(String(v)); });
    return s;
  };

  // ---------------------------------------------------------------- Phone
  // len: allowed national-number lengths (digits after the country code)
  // start: allowed first digit(s) of the national number, startHint for the message
  const PHONE_COUNTRIES = [
    { iso: "IN", name: "India", code: "91", len: [10], start: /^[6-9]/, startHint: "6, 7, 8 or 9", groups: [5, 5] },
    { iso: "US", name: "USA / Canada", code: "1", len: [10], start: /^[2-9]/, startHint: "2–9", groups: [3, 3, 4] },
    { iso: "GB", name: "United Kingdom", code: "44", len: [10], start: /^[1-9]/, startHint: "1–9", groups: [4, 6] },
    { iso: "AE", name: "UAE", code: "971", len: [8, 9], start: /^[2-9]/, startHint: "2–9", groups: [2, 3, 4] },
    { iso: "SA", name: "Saudi Arabia", code: "966", len: [9], start: /^[1-9]/, startHint: "1–9", groups: [2, 3, 4] },
    { iso: "QA", name: "Qatar", code: "974", len: [8], groups: [4, 4] },
    { iso: "KW", name: "Kuwait", code: "965", len: [8], groups: [4, 4] },
    { iso: "OM", name: "Oman", code: "968", len: [8], groups: [4, 4] },
    { iso: "BH", name: "Bahrain", code: "973", len: [8], groups: [4, 4] },
    { iso: "SG", name: "Singapore", code: "65", len: [8], start: /^[3689]/, startHint: "3, 6, 8 or 9", groups: [4, 4] },
    { iso: "MY", name: "Malaysia", code: "60", len: [9, 10], groups: [2, 4, 4] },
    { iso: "AU", name: "Australia", code: "61", len: [9], start: /^[2-478]/, startHint: "2, 3, 4, 7 or 8", groups: [3, 3, 3] },
    { iso: "NZ", name: "New Zealand", code: "64", len: [8, 9, 10], groups: [2, 4, 4] },
    { iso: "DE", name: "Germany", code: "49", len: [10, 11], groups: [4, 7] },
    { iso: "NP", name: "Nepal", code: "977", len: [10], groups: [3, 7] },
    { iso: "LK", name: "Sri Lanka", code: "94", len: [9], groups: [2, 3, 4] },
    { iso: "BD", name: "Bangladesh", code: "880", len: [10], start: /^1/, startHint: "1", groups: [4, 6] },
    { iso: "OTHER", name: "Other country", code: "", len: [8, 9, 10, 11, 12, 13, 14, 15], groups: [] }
  ];
  const DEFAULT_COUNTRY = PHONE_COUNTRIES[0];
  const byIso = iso => PHONE_COUNTRIES.find(c => c.iso === iso) || DEFAULT_COUNTRY;
  const maxLen = c => Math.max(...c.len);

  function groupDigits(digits, groups) {
    if (!groups.length) return digits;
    const parts = [];
    let i = 0;
    for (let g = 0; g < groups.length && i < digits.length; g++) {
      const size = g === groups.length - 1 ? digits.length - i : groups[g];
      parts.push(digits.slice(i, i + size));
      i += size;
    }
    if (i < digits.length) parts.push(digits.slice(i));
    return parts.join(" ");
  }

  // Turn any stored/typed phone text into { country, national }.
  // Old records were typed freely ("9876543210", "+91 98765 43210", "09876543210").
  function parsePhone(raw) {
    const s = String(raw || "").trim();
    let digits = s.replace(/\D+/g, "");
    if (!digits) return { country: DEFAULT_COUNTRY, national: "" };

    const international = s.startsWith("+") || s.startsWith("00");
    if (international) {
      if (s.startsWith("00")) digits = digits.replace(/^00/, "");
      const match = PHONE_COUNTRIES
        .filter(c => c.code && digits.startsWith(c.code))
        .sort((a, b) => b.code.length - a.code.length)[0];
      if (match) return { country: match, national: digits.slice(match.code.length).replace(/^0+/, "") };
      return { country: byIso("OTHER"), national: digits };
    }
    if (digits.length === 12 && digits.startsWith("91")) return { country: DEFAULT_COUNTRY, national: digits.slice(2) };
    return { country: DEFAULT_COUNTRY, national: digits.replace(/^0+/, "") };
  }

  function formatPhone(country, national) {
    if (!national) return "";
    if (country.iso === "OTHER") return `+${national}`;
    return `+${country.code} ${groupDigits(national, country.groups)}`;
  }

  // Canonical digits incl. country code — for duplicate checks, search and WhatsApp.
  function phoneKey(raw) {
    const { country, national } = parsePhone(raw);
    if (!national) return "";
    return country.iso === "OTHER" ? national : country.code + national;
  }

  function validatePhoneParts(country, national) {
    if (!national) return null;
    if (!country.len.includes(national.length)) {
      const lens = country.len.length > 2
        ? `${country.len[0]}–${country.len[country.len.length - 1]}`
        : country.len.join(" or ");
      if (country.iso === "OTHER") {
        return tr("phoneInvalidOther", { n: lens }, "International numbers have {n} digits including the country code.");
      }
      return tr("phoneInvalidLength", { country: country.name, n: lens, code: `+${country.code}`, got: national.length },
        "{country} numbers have {n} digits after {code}. This one has {got}.");
    }
    if (country.start && !country.start.test(national)) {
      return tr("phoneInvalidStart", { country: country.name, starts: country.startHint },
        "{country} mobile numbers start with {starts}.");
    }
    return null;
  }

  // Sample numbers for placeholders (national digits, grouped per country when shown)
  const PHONE_EXAMPLES = {
    IN: "9876543210", US: "4155552671", GB: "7911123456", AE: "501234567", SA: "501234567",
    QA: "33123456", KW: "50123456", OM: "92123456", BH: "36001234", SG: "81234567",
    MY: "123456789", AU: "412345678", NZ: "212345678", DE: "15123456789", NP: "9841234567",
    LK: "712345678", BD: "1812345678"
  };

  function enhancePhone(input) {
    if (input.dataset.phoneReady) return;
    input.dataset.phoneReady = "1";

    const wrap = document.createElement("div");
    wrap.className = "phone-field";

    // Closed state: a compact "+91 ▾" button styled like the other inputs
    const cc = document.createElement("button");
    cc.type = "button";
    cc.className = "phone-cc lux-input";
    cc.setAttribute("aria-haspopup", "listbox");
    cc.setAttribute("aria-expanded", "false");
    const ccText = document.createElement("span");
    ccText.className = "phone-cc-text";
    const caret = document.createElement("span");
    caret.className = "phone-cc-caret";
    caret.setAttribute("aria-hidden", "true");
    caret.innerHTML = '<svg width="10" height="10" viewBox="0 0 10 10"><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    cc.append(ccText, caret);

    // Open state: searchable list, India pinned on top
    const pop = document.createElement("div");
    pop.className = "cc-pop";
    pop.hidden = true;
    const search = document.createElement("input");
    search.type = "text";
    search.className = "cc-search";
    search.setAttribute("autocomplete", "off");
    search.setAttribute("spellcheck", "false");
    search.placeholder = tr("phoneSearchCountry", null, "Search country or code");
    const list = document.createElement("div");
    list.className = "cc-list";
    list.setAttribute("role", "listbox");
    pop.append(search, list);

    input.parentNode.insertBefore(wrap, input);
    wrap.append(cc, input, pop);
    input.setAttribute("inputmode", "tel");
    input.setAttribute("autocomplete", "off");

    const state = { country: DEFAULT_COUNTRY };
    input._phoneState = state;

    let visible = [];
    let active = -1;

    const countryName = c => c.iso === "OTHER" ? tr("phoneOtherCountry", null, "Other country") : c.name;

    const renderList = () => {
      const q = search.value.trim().toLowerCase().replace(/^\+/, "");
      visible = PHONE_COUNTRIES.filter(c =>
        !q || countryName(c).toLowerCase().includes(q) || (c.code && c.code.startsWith(q)) || c.iso.toLowerCase() === q);
      if (active >= visible.length) active = visible.length - 1;
      let html = "";
      visible.forEach((c, i) => {
        if (!q && i === 1) html += `<div class="cc-sep">${esc(tr("phoneOtherCountries", null, "Other countries"))}</div>`;
        const sel = c.iso === state.country.iso;
        html += `<button type="button" class="cc-item${sel ? " is-selected" : ""}${i === active ? " is-active" : ""}" role="option" aria-selected="${sel}" data-i="${i}">
          <span class="cc-name">${esc(countryName(c))}</span>
          <span class="cc-code">${c.code ? `+${c.code}` : ""}</span>
          <span class="cc-check" aria-hidden="true">${sel ? "✓" : ""}</span>
        </button>`;
      });
      list.innerHTML = html || `<div class="cc-empty">${esc(tr("phoneNoCountry", null, "No match"))}</div>`;
      const act = list.querySelector(".is-active");
      if (act) act.scrollIntoView({ block: "nearest" });
    };

    const openPop = () => {
      search.value = "";
      active = -1;
      renderList();
      pop.hidden = false;
      cc.setAttribute("aria-expanded", "true");
      const selEl = list.querySelector(".is-selected");
      if (selEl) selEl.scrollIntoView({ block: "nearest" });
      // On touch screens don't pop the keyboard over the list; search is still a tap away.
      if (!window.matchMedia || !window.matchMedia("(pointer: coarse)").matches) search.focus();
    };
    const closePop = (refocus) => {
      if (pop.hidden) return;
      pop.hidden = true;
      cc.setAttribute("aria-expanded", "false");
      if (refocus) cc.focus();
    };
    const choose = (c) => {
      if (!c) return;
      applyCountry(c);
      reformat();
      clearHighlight(input);
      showPhoneHint(input, null);
      closePop(false);
      input.focus();
    };

    const applyCountry = (country) => {
      state.country = country;
      ccText.textContent = country.code ? `+${country.code}` : tr("phoneOtherShort", null, "Intl");
      cc.setAttribute("aria-label", `${tr("phoneCountryLabel", null, "Country code")}: ${countryName(country)}${country.code ? ` +${country.code}` : ""}`);
      cc.title = countryName(country);
      input.maxLength = maxLen(country) + 6; // room for spaces
      input.placeholder = country.iso === "OTHER"
        ? tr("phoneOtherHint", null, "Full number with country code")
        : groupDigits(PHONE_EXAMPLES[country.iso] || "", country.groups);
    };
    input._phoneApplyCountry = applyCountry;

    cc.addEventListener("click", () => (pop.hidden ? openPop() : closePop(true)));
    cc.addEventListener("keydown", (e) => {
      if ((e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") && pop.hidden) { openPop(); e.preventDefault(); }
    });
    search.addEventListener("input", () => { active = visible.length ? 0 : -1; renderList(); });
    search.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { active = Math.min(active + 1, visible.length - 1); renderList(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { active = Math.max(active - 1, 0); renderList(); e.preventDefault(); }
      else if (e.key === "Enter") { choose(visible[active >= 0 ? active : 0]); e.preventDefault(); }
      else if (e.key === "Escape") { closePop(true); e.preventDefault(); }
      else if (e.key === "Tab") { closePop(false); }
    });
    list.addEventListener("click", (e) => {
      const el = e.target.closest(".cc-item");
      if (el) choose(visible[Number(el.dataset.i)]);
    });
    document.addEventListener("pointerdown", (e) => {
      if (!pop.hidden && !wrap.contains(e.target)) closePop(false);
    });

    const reformat = () => {
      const digits = input.value.replace(/\D+/g, "").slice(0, maxLen(state.country));
      input.value = groupDigits(digits, state.country.groups);
    };

    input.addEventListener("input", () => {
      // Pasted a full international number? Switch country to match.
      if (/^\s*(\+|00)/.test(input.value)) {
        const parsed = parsePhone(input.value);
        applyCountry(parsed.country);
        input.value = parsed.national;
      } else if (state.country.iso !== "OTHER") {
        input.value = input.value.replace(/^\s*0+/, "");
      }
      reformat();
      clearHighlight(input);
      showPhoneHint(input, null);
    });
    input.addEventListener("blur", () => {
      const err = validatePhoneParts(state.country, input.value.replace(/\D+/g, ""));
      showPhoneHint(input, err);
    });

    setPhoneFieldValue(input, input.value);
  }

  function showPhoneHint(input, msg) {
    const host = input.closest(".floating-field") || input.parentNode.parentNode;
    let hint = host.querySelector(".field-hint[data-for-phone]");
    if (!hint) {
      hint = document.createElement("div");
      hint.className = "field-hint";
      hint.dataset.forPhone = "1";
      host.appendChild(hint);
    }
    hint.textContent = msg || "";
    hint.classList.toggle("is-error", Boolean(msg));
    hint.hidden = !msg;
  }

  function setPhoneFieldValue(input, raw) {
    if (!input) return;
    if (!input._phoneState) { input.value = raw || ""; return; }
    const parsed = parsePhone(raw);
    input._phoneApplyCountry(parsed.country);
    input.value = groupDigits(parsed.national, parsed.country.groups);
    showPhoneHint(input, null);
  }

  function getPhoneFieldValue(input) {
    if (!input) return "";
    if (!input._phoneState) return input.value.trim();
    return formatPhone(input._phoneState.country, input.value.replace(/\D+/g, ""));
  }

  function validatePhoneField(input) {
    if (!input || !input._phoneState) return null;
    const err = validatePhoneParts(input._phoneState.country, input.value.replace(/\D+/g, ""));
    showPhoneHint(input, err);
    return err;
  }

  // ---------------------------------------------------------------- PIN lookup
  const PIN_CACHE_KEY = "fitfolio.pinCache.v1";
  let pinCache = {};
  try { pinCache = JSON.parse(localStorage.getItem(PIN_CACHE_KEY) || "{}") || {}; } catch (_) { pinCache = {}; }
  const pinInflight = {};

  function isIndianPin(pin) { return /^[1-9]\d{5}$/.test(pin); }

  // Returns [{ name, district, state }] or [] (not found) or null (couldn't check: offline etc.)
  async function lookupPin(pin) {
    if (!isIndianPin(pin)) return [];
    if (pinCache[pin]) return pinCache[pin];
    if (pinInflight[pin]) return pinInflight[pin];
    pinInflight[pin] = (async () => {
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), 7000) : null;
      try {
        const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`, ctrl ? { signal: ctrl.signal } : {});
        if (!res.ok) return null;
        const data = await res.json();
        const offices = (data && data[0] && data[0].Status === "Success" && data[0].PostOffice) || [];
        const seen = new Set();
        const areas = offices
          .map(o => ({
            name: String(o.Name || "").trim(),
            district: String(o.District || "").trim(),
            state: String(o.State || "").trim()
          }))
          .filter(a => a.name && !seen.has(a.name) && seen.add(a.name));
        pinCache[pin] = areas;
        try { localStorage.setItem(PIN_CACHE_KEY, JSON.stringify(pinCache)); } catch (_) { /* storage full/blocked */ }
        return areas;
      } catch (_) {
        return null;
      } finally {
        if (timer) clearTimeout(timer);
        delete pinInflight[pin];
      }
    })();
    return pinInflight[pin];
  }

  function findAddressInputFor(pinInput) {
    const scope = pinInput.closest("form, .modal, .client-details-plum-panel") || document;
    return scope.querySelector('[data-suggest="address"]');
  }

  // City and State boxes next to a PIN / address field (data-city, data-state)
  function cityStateFor(el) {
    const scope = el.closest("form, .modal, .client-details-plum-panel") || document;
    return { city: scope.querySelector("[data-city]"), state: scope.querySelector("[data-state]") };
  }
  // Fill a box from the PIN, but never over something the person typed themselves
  function autoFill(input, value) {
    if (!input || !value) return;
    const cur = input.value.trim();
    if (cur && cur !== input.dataset.autoValue) return;
    input.value = value;
    input.dataset.autoValue = value;
    input.classList.remove("field-error");
  }

  function enhancePin(input) {
    if (input.dataset.pinReady) return;
    input.dataset.pinReady = "1";
    input.setAttribute("autocomplete", "off");
    const host = input.closest(".floating-field") || input.parentNode;
    const hint = document.createElement("div");
    hint.className = "field-hint";
    hint.hidden = true;
    host.appendChild(hint);
    input._pinHint = hint;

    let seq = 0;
    const check = async () => {
      const pin = input.value.replace(/\D+/g, "");
      const my = ++seq;
      if (!pin || pin.length < 6) {
        hint.hidden = true;
        return;
      }
      if (!isIndianPin(pin)) {
        hint.hidden = true; // could be a foreign postcode; don't nag
        return;
      }
      hint.hidden = false;
      hint.classList.remove("is-error", "is-ok");
      hint.textContent = tr("pinLooking", null, "Looking up PIN…");
      const areas = await lookupPin(pin);
      if (my !== seq) return;
      if (areas === null) { hint.hidden = true; return; } // offline — stay quiet
      if (!areas.length) {
        hint.textContent = tr("pinNotFound", null, "PIN not found — please check it");
        hint.classList.add("is-error");
        return;
      }
      const a = areas[0];
      hint.textContent = `✓ ${a.district}, ${a.state}`;
      hint.classList.add("is-ok");
      const cs = cityStateFor(input);
      autoFill(cs.city, a.district);
      autoFill(cs.state, a.state);
      const addr = findAddressInputFor(input);
      if (addr && document.activeElement === addr) addr.dispatchEvent(new Event("input"));
    };
    input.addEventListener("input", check);
    input._pinCheck = check;
    if (input.value) check();
  }

  // ---------------------------------------------------------------- Suggestions data
  const COMMON_SURNAMES = [
    "Reddy", "Rao", "Naidu", "Chowdary", "Chowdhury", "Goud", "Yadav", "Varma", "Verma", "Raju", "Sharma", "Shastri",
    "Kumar", "Kumari", "Devi", "Prasad", "Murthy", "Babu", "Patel", "Shah", "Gupta", "Agarwal", "Jain", "Singh",
    "Khan", "Ali", "Mohammed", "Begum", "Iyer", "Iyengar", "Nair", "Menon", "Pillai", "Kurup", "Shetty", "Hegde",
    "Kamath", "Bhat", "Joshi", "Kulkarni", "Deshpande", "Patil", "Pawar", "Mehta", "Desai", "Das", "Ghosh", "Banerjee",
    "Mukherjee", "Chatterjee", "Sen", "Bose", "Mishra", "Tiwari", "Pandey", "Dubey", "Srivastava", "Saxena",
    "Kapoor", "Malhotra", "Khanna", "Arora", "Bhatia", "Chopra", "Thomas", "George", "Joseph", "Fernandes", "D'Souza",
    "Chava", "Kondapalli", "Gadde", "Nallamothu", "Vemula", "Konda", "Mandava", "Bandi", "Pasupuleti", "Tummala",
    "Kommineni", "Yarlagadda", "Ravuri", "Jasti", "Bollineni", "Ponnam", "Tadepalli", "Akula", "Bommu", "Dasari"
  ];
  // States and union territories (names as India Post writes them)
  const INDIAN_STATES = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
    "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
    "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
    "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh",
    "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
  ];
  // Common cities for suggestions when no PIN code is given (saved clients' cities come first)
  const COMMON_CITIES = [
    ["Hyderabad", "Telangana"], ["Secunderabad", "Telangana"], ["Warangal", "Telangana"], ["Karimnagar", "Telangana"],
    ["Nizamabad", "Telangana"], ["Khammam", "Telangana"], ["Vijayawada", "Andhra Pradesh"], ["Visakhapatnam", "Andhra Pradesh"],
    ["Guntur", "Andhra Pradesh"], ["Nellore", "Andhra Pradesh"], ["Tirupati", "Andhra Pradesh"], ["Kakinada", "Andhra Pradesh"],
    ["Rajahmundry", "Andhra Pradesh"], ["Kurnool", "Andhra Pradesh"], ["Amaravati", "Andhra Pradesh"], ["Bengaluru", "Karnataka"],
    ["Mysuru", "Karnataka"], ["Chennai", "Tamil Nadu"], ["Coimbatore", "Tamil Nadu"], ["Madurai", "Tamil Nadu"],
    ["Mumbai", "Maharashtra"], ["Pune", "Maharashtra"], ["Nagpur", "Maharashtra"], ["New Delhi", "Delhi"], ["Delhi", "Delhi"],
    ["Kolkata", "West Bengal"], ["Ahmedabad", "Gujarat"], ["Surat", "Gujarat"], ["Jaipur", "Rajasthan"], ["Lucknow", "Uttar Pradesh"],
    ["Noida", "Uttar Pradesh"], ["Gurugram", "Haryana"], ["Chandigarh", "Chandigarh"], ["Bhopal", "Madhya Pradesh"],
    ["Indore", "Madhya Pradesh"], ["Patna", "Bihar"], ["Bhubaneswar", "Odisha"], ["Kochi", "Kerala"],
    ["Thiruvananthapuram", "Kerala"], ["Panaji", "Goa"], ["Guwahati", "Assam"], ["Raipur", "Chhattisgarh"], ["Ranchi", "Jharkhand"],
    ["Dehradun", "Uttarakhand"]
  ];
  const EMAIL_DOMAINS = ["gmail.com", "yahoo.com", "yahoo.co.in", "outlook.com", "hotmail.com", "icloud.com", "rediffmail.com", "live.com"];

  let clientCache = { at: 0, list: [] };
  async function getClients() {
    if (Date.now() - clientCache.at < 20000) return clientCache.list;
    try {
      const all = typeof getActiveCustomers === "function" ? await getActiveCustomers() : await db.customers.toArray();
      clientCache = { at: Date.now(), list: all.filter(c => !c.deletedAt) };
    } catch (_) {
      clientCache = { at: Date.now(), list: [] };
    }
    return clientCache.list;
  }

  function rankedDistinct(values, q) {
    const counts = new Map();
    values.forEach(v => {
      const s = String(v || "").trim();
      if (!s) return;
      const key = s.toLowerCase();
      const cur = counts.get(key);
      counts.set(key, { value: cur ? cur.value : s, n: (cur ? cur.n : 0) + 1 });
    });
    return [...counts.entries()]
      .filter(([key]) => key.startsWith(q) && key !== q)
      .sort((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0]))
      .map(([, v]) => v);
  }

  const providers = {
    // State: states used by saved clients first, then the full list (shown on focus too)
    async state(q) {
      const clients = await getClients();
      const counts = new Map();
      clients.forEach(c => { const s = String(c.state || "").trim(); if (s) counts.set(s.toLowerCase(), (counts.get(s.toLowerCase()) || 0) + 1); });
      const matches = (name) => !q || name.toLowerCase().includes(q);
      return INDIAN_STATES
        .filter(name => matches(name) && name.toLowerCase() !== q)
        .sort((a, b) => (counts.get(b.toLowerCase()) || 0) - (counts.get(a.toLowerCase()) || 0)
          || (a.toLowerCase().startsWith(q) ? 0 : 1) - (b.toLowerCase().startsWith(q) ? 0 : 1)
          || a.localeCompare(b))
        .slice(0, 8)
        .map(name => ({
          label: name,
          hint: counts.get(name.toLowerCase()) ? tr("suggestSavedClients", { n: counts.get(name.toLowerCase()) }, "{n} saved") : "",
          value: name
        }));
    },
    // City: saved clients' cities, places seen from PIN codes, then common cities; limited to the
    // chosen state when there is one. Picking a city fills an empty State box.
    async city(q, input) {
      const { state: stateInput } = cityStateFor(input);
      const wantState = (stateInput?.value || "").trim().toLowerCase();
      const seen = new Map();   // city (lower) → { name, state, n }
      const add = (name, state, n = 0) => {
        name = String(name || "").trim(); state = String(state || "").trim();
        if (!name) return;
        const key = name.toLowerCase();
        const cur = seen.get(key);
        if (cur) { cur.n += n; if (!cur.state && state) cur.state = state; }
        else seen.set(key, { name, state, n });
      };
      (await getClients()).forEach(c => add(c.city, c.state, 1));
      Object.values(pinCache).forEach(areas => (areas || []).forEach(a => add(a.district, a.state)));
      COMMON_CITIES.forEach(([name, state]) => add(name, state));
      return [...seen.values()]
        .filter(c => (!q || c.name.toLowerCase().includes(q)) && c.name.toLowerCase() !== q)
        .filter(c => !wantState || !c.state || c.state.toLowerCase() === wantState)
        .sort((a, b) => b.n - a.n
          || (a.name.toLowerCase().startsWith(q) ? 0 : 1) - (b.name.toLowerCase().startsWith(q) ? 0 : 1)
          || a.name.localeCompare(b.name))
        .slice(0, 8)
        .map(c => ({
          label: c.name,
          hint: [c.state, c.n ? tr("suggestSavedClients", { n: c.n }, "{n} saved") : ""].filter(Boolean).join(" · "),
          apply: () => {
            input.value = c.name;
            input.dataset.autoValue = "";          // typed/picked by the person: a PIN won't replace it
            if (stateInput && !stateInput.value.trim() && c.state) stateInput.value = c.state;
          }
        }));
    },
    async firstName(q) {
      if (!q) return [];
      const clients = await getClients();
      return rankedDistinct(clients.map(c => c.firstName), q).slice(0, 6)
        .map(v => ({ label: v.value, hint: v.n > 1 ? `${v.n}×` : "", value: v.value }));
    },
    async lastName(q) {
      if (!q) return [];
      const clients = await getClients();
      const saved = rankedDistinct(clients.map(c => c.lastName), q);
      const savedKeys = new Set(saved.map(v => v.value.toLowerCase()));
      const common = COMMON_SURNAMES
        .filter(s => s.toLowerCase().startsWith(q) && s.toLowerCase() !== q && !savedKeys.has(s.toLowerCase()));
      return [
        ...saved.slice(0, 5).map(v => ({ label: v.value, hint: tr("suggestSavedClients", { n: v.n }, "{n} saved"), value: v.value })),
        ...common.slice(0, 6).map(s => ({ label: s, hint: "", value: s }))
      ].slice(0, 7);
    },
    async email(q, input) {
      const raw = input.value.trim();
      const at = raw.indexOf("@");
      if (at < 1) return [];
      const local = raw.slice(0, at);
      const dom = raw.slice(at + 1).toLowerCase();
      return EMAIL_DOMAINS
        .filter(d => d.startsWith(dom) && d !== dom)
        .slice(0, 5)
        .map(d => ({ label: `${local}@${d}`, hint: "", value: `${local}@${d}` }));
    },
    async address(q, input) {
      const items = [];
      const scope = input.closest("form, .modal, .client-details-plum-panel") || document;
      const pinInput = scope.querySelector("[data-pin]");
      const pin = pinInput ? pinInput.value.replace(/\D+/g, "") : "";
      const lastPart = (q.split(",").pop() || "").trim();

      if (isIndianPin(pin) && pinCache[pin] && pinCache[pin].length) {
        const areas = pinCache[pin];
        const already = areas.some(a => q.includes(a.name.toLowerCase()));
        if (!already) {
          const matching = lastPart ? areas.filter(a => a.name.toLowerCase().includes(lastPart)) : areas;
          const list = matching.length || !lastPart ? (matching.length ? matching : areas) : [];
          const cs = cityStateFor(input);
          const hasCityState = Boolean(cs.city && cs.state);
          list.slice(0, 8).forEach(a => {
            // With City / State boxes: just the area goes in the street line, city and state in their boxes.
            // Without them: "Hyderabad, Hyderabad, Telangana" → "Hyderabad, Telangana"
            const parts = hasCityState ? [a.name] : [a.name, a.district, a.state].filter(Boolean);
            const suffix = parts.filter((p, i) => parts.findIndex(x => x.toLowerCase() === p.toLowerCase()) === i).join(", ");
            items.push({
              label: a.name,
              hint: `${a.district}, ${a.state} · ${pin}`,
              group: tr("suggestFromPin", { pin }, "Areas in PIN {pin}"),
              apply: () => {
                applyAddressSuffix(input, suffix);
                if (hasCityState) { autoFill(cs.city, a.district); autoFill(cs.state, a.state); }
              }
            });
          });
        }
      }

      if (q.length >= 3) {
        const clients = await getClients();
        const seen = new Set();
        clients
          .filter(c => c.address && c.address.toLowerCase().includes(q) && c.address.toLowerCase() !== q)
          .forEach(c => {
            const key = c.address.trim().toLowerCase();
            if (seen.has(key) || seen.size >= 4) return;
            seen.add(key);
            items.push({
              label: c.address,
              hint: [`${c.firstName || ""} ${c.lastName || ""}`.trim(), c.zipCode].filter(Boolean).join(" · "),
              group: tr("suggestSavedAddresses", null, "Saved addresses"),
              apply: () => {
                input.value = c.address;
                delete input.dataset.autoSuffix;
                const cs = cityStateFor(input);
                if (cs.city && !cs.city.value.trim() && c.city) cs.city.value = c.city;
                if (cs.state && !cs.state.value.trim() && c.state) cs.state.value = c.state;
                if (pinInput && !pinInput.value && c.zipCode) {
                  pinInput.value = String(c.zipCode).replace(/\D+/g, "");
                  if (pinInput._pinCheck) pinInput._pinCheck();
                }
              }
            });
          });
      }
      return items;
    }
  };

  // Append "Area, District, State" to whatever the user typed (house no, street),
  // replacing a previously auto-added area instead of stacking them.
  function applyAddressSuffix(input, suffix) {
    let base = input.value.trim();
    const prev = input.dataset.autoSuffix;
    if (prev && base.endsWith(prev)) base = base.slice(0, -prev.length);
    base = base.replace(/[,\s]+$/, "");
    input.value = base ? `${base}, ${suffix}` : suffix;
    input.dataset.autoSuffix = suffix;
    if (!base) {
      // Put the cursor at the start so the house / street can be typed in front.
      requestAnimationFrame(() => { try { input.setSelectionRange(0, 0); } catch (_) {} });
    }
  }

  // ---------------------------------------------------------------- Suggestion dropdown
  function enhanceSuggest(input) {
    if (input.dataset.suggestReady) return;
    input.dataset.suggestReady = "1";
    const kind = input.dataset.suggest;
    const provider = providers[kind];
    if (!provider) return;

    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocorrect", "off");
    input.setAttribute("spellcheck", "false");
    if (kind === "firstName" || kind === "lastName") input.setAttribute("autocapitalize", "words");
    if (kind === "email") input.setAttribute("autocapitalize", "none");

    const host = input.closest(".floating-field") || input.parentNode;
    host.classList.add("has-suggest");
    const list = document.createElement("div");
    list.className = "suggest-list";
    list.setAttribute("role", "listbox");
    list.hidden = true;
    host.appendChild(list);
    input.setAttribute("aria-autocomplete", "list");

    let items = [];
    let active = -1;
    let seq = 0;

    const close = () => { list.hidden = true; active = -1; };
    const pick = (i) => {
      const it = items[i];
      if (!it) return;
      if (it.apply) it.apply(); else input.value = it.value;
      close();
      clearHighlight(input);
      input.dispatchEvent(new CustomEvent("suggest-picked", { bubbles: true }));
      input.focus();
    };
    const render = () => {
      if (!items.length) { close(); return; }
      let lastGroup = null;
      list.innerHTML = items.map((it, i) => {
        const head = it.group && it.group !== lastGroup ? `<div class="suggest-group">${esc(it.group)}</div>` : "";
        lastGroup = it.group || lastGroup;
        return `${head}<div class="suggest-item${i === active ? " is-active" : ""}" role="option" data-i="${i}">
          <span class="suggest-label">${esc(it.label)}</span>${it.hint ? `<span class="suggest-hint">${esc(it.hint)}</span>` : ""}
        </div>`;
      }).join("");
      list.hidden = false;
    };
    const refresh = async () => {
      const my = ++seq;
      const q = input.value.trim().toLowerCase();
      const res = await provider(q, input);
      if (my !== seq || document.activeElement !== input) return;
      items = res || [];
      active = -1;
      render();
    };

    input.addEventListener("input", refresh);
    input.addEventListener("focus", refresh);
    input.addEventListener("blur", () => setTimeout(close, 120));
    input.addEventListener("keydown", (e) => {
      if (list.hidden) return;
      if (e.key === "ArrowDown") { active = (active + 1) % items.length; render(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { active = (active - 1 + items.length) % items.length; render(); e.preventDefault(); }
      else if (e.key === "Enter" && active >= 0) { pick(active); e.preventDefault(); }
      else if (e.key === "Escape") { close(); }
    });
    // pointerdown + preventDefault keeps the keyboard open on iPad while picking
    list.addEventListener("pointerdown", (e) => {
      const el = e.target.closest(".suggest-item");
      if (!el) return;
      e.preventDefault();
      pick(Number(el.dataset.i));
    });

    if (kind === "firstName" || kind === "lastName") {
      // Tidy "ananya" → "Ananya" when leaving the field (leaves mixed case alone).
      input.addEventListener("blur", () => {
        const v = input.value.trim();
        if (v && v === v.toLowerCase()) {
          input.value = v.replace(/(^|[\s'-])(\p{L})/gu, (m, sep, ch) => sep + ch.toUpperCase());
          input.dispatchEvent(new Event("input"));
          setTimeout(close, 0);
        }
      });
    }
  }

  // ---------------------------------------------------------------- helpers + wiring
  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }
  function clearHighlight(el) {
    if (typeof clearFieldHighlight === "function") clearFieldHighlight(el);
    else el.classList.remove("field-error");
  }

  function enhanceClientFields(root) {
    const scope = root || document;
    scope.querySelectorAll("input[data-phone]").forEach(enhancePhone);
    scope.querySelectorAll("input[data-pin]").forEach(enhancePin);
    scope.querySelectorAll("input[data-suggest]").forEach(enhanceSuggest);
  }

  enhanceClientFields(document);
  // Pick up fields in pop-ups that are rendered later.
  new MutationObserver(muts => {
    for (const m of muts) {
      for (const n of m.addedNodes) {
        if (n.nodeType === 1 && (n.matches?.("input[data-phone],input[data-pin],input[data-suggest]") || n.querySelector?.("input[data-phone],input[data-pin],input[data-suggest]"))) {
          enhanceClientFields(n.parentNode || n);
        }
      }
    }
  }).observe(document.body, { childList: true, subtree: true });

  // Public API used by app.js / remote-intake.js
  window.setPhoneFieldValue = setPhoneFieldValue;
  window.getPhoneFieldValue = getPhoneFieldValue;
  window.validatePhoneField = validatePhoneField;
  window.phoneKey = phoneKey;
  window.formatStoredPhone = raw => {
    const p = parsePhone(raw);
    return p.national ? formatPhone(p.country, p.national) : String(raw || "");
  };
  window.invalidateClientSuggestCache = () => { clientCache.at = 0; };
})();
