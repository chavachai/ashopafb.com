// Searchable client picker that replaces a plain <select> for choosing a family member.
// The original <select> stays in the page (hidden) and keeps the value, so existing code that
// reads select.value or listens for "change" keeps working.
//
//   enhanceClientSelect(select, { inline: false })
//     inline:false → a field that opens a rounded panel (used in the Add client form)
//     inline:true  → search + list shown directly (used inside pop-ups)
//
// Options can carry data-name, data-phone, data-nick and data-initials for richer rows;
// otherwise the option text is shown.
(function () {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tr = (key, fallback) => (typeof t === "function" ? t(key) : fallback);
  const CHEVRON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  const SEARCH = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';

  function optionData(opt) {
    const name = opt.dataset.name || opt.textContent.trim();
    return {
      value: opt.value,
      name,
      phone: opt.dataset.phone || "",
      nick: opt.dataset.nick || "",
      initials: opt.dataset.initials || name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase()
    };
  }

  window.enhanceClientSelect = function (select, { inline = false } = {}) {
    if (!select || select.dataset.picker === "1") return;
    select.dataset.picker = "1";
    select.classList.add("cpick-native");
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");

    const wrap = document.createElement("div");
    wrap.className = `cpick${inline ? " is-inline" : ""}`;
    wrap.innerHTML = `
      ${inline ? "" : `<button type="button" class="cpick-trigger" aria-haspopup="listbox" aria-expanded="false">
        <span class="cpick-value"></span>${CHEVRON}</button>`}
      <div class="cpick-panel"${inline ? "" : " hidden"}>
        <div class="cpick-search-wrap">${SEARCH}
          <input type="search" class="cpick-search" autocomplete="off" spellcheck="false"
                 placeholder="${esc(tr("phPickClient", "Search name or phone"))}" aria-label="${esc(tr("phPickClient", "Search name or phone"))}" />
        </div>
        <div class="cpick-list" role="listbox"></div>
      </div>`;
    select.insertAdjacentElement("afterend", wrap);

    const trigger = wrap.querySelector(".cpick-trigger");
    const panel = wrap.querySelector(".cpick-panel");
    const search = wrap.querySelector(".cpick-search");
    const list = wrap.querySelector(".cpick-list");
    let active = -1;

    const options = () => Array.from(select.options).map(optionData);

    function syncValue() {
      if (!trigger) return;
      const sel = options().find(o => o.value === select.value && o.value);
      const label = wrap.querySelector(".cpick-value");
      label.innerHTML = sel
        ? `<span class="cpick-chip-avatar">${esc(sel.initials)}</span><span class="cpick-chosen">${esc(sel.name)}</span>`
        : `<span class="cpick-placeholder">${esc(tr("pickClientPrompt", "Choose a client…"))}</span>`;
      wrap.classList.toggle("has-value", Boolean(sel));
    }

    function renderList() {
      const q = search.value.trim().toLowerCase();
      const qDigits = q.replace(/\D+/g, "");
      const rows = options().filter(o => {
        if (!o.value) return !q && o.name; // the "None" row (if the select has one), only without a search
        return !q || o.name.toLowerCase().includes(q) || o.nick.toLowerCase().includes(q) ||
          (qDigits.length >= 3 && o.phone.replace(/\D+/g, "").includes(qDigits));
      });
      list.innerHTML = rows.length ? rows.map((o, i) => {
        const selected = o.value === select.value;
        if (!o.value) {
          return `<button type="button" class="cpick-row is-none${selected ? " is-selected" : ""}" role="option" aria-selected="${selected}" data-value="" data-i="${i}">
            <span class="cpick-row-text"><span class="cpick-row-name">${esc(o.name)}</span></span></button>`;
        }
        return `<button type="button" class="cpick-row${selected ? " is-selected" : ""}" role="option" aria-selected="${selected}" data-value="${esc(o.value)}" data-i="${i}">
          <span class="cpick-avatar" aria-hidden="true">${esc(o.initials)}</span>
          <span class="cpick-row-text">
            <span class="cpick-row-name">${esc(o.name)}${o.nick ? ` <span class="cpick-row-nick">${esc(o.nick)}</span>` : ""}</span>
            ${o.phone ? `<span class="cpick-row-phone tabular-nums">${esc(o.phone)}</span>` : ""}
          </span>
          <span class="cpick-check" aria-hidden="true">✓</span>
        </button>`;
      }).join("") : `<p class="cpick-empty">${esc(tr("pickNoMatch", "No client matches that search."))}</p>`;
      active = -1;
    }

    function choose(value) {
      select.value = value;
      select.dispatchEvent(new Event("change", { bubbles: true }));
      syncValue();
      renderList();
      if (!inline) setOpen(false);
    }

    function setOpen(open) {
      if (inline || !trigger) return;
      panel.hidden = !open;
      trigger.setAttribute("aria-expanded", String(open));
      wrap.classList.toggle("is-open", open);
      if (open) {
        search.value = "";
        renderList();
        requestAnimationFrame(() => search.focus({ preventScroll: true }));
        list.querySelector(".is-selected")?.scrollIntoView({ block: "nearest" });
      }
    }

    trigger?.addEventListener("click", () => setOpen(panel.hidden));
    search.addEventListener("input", renderList);
    list.addEventListener("click", (e) => {
      const row = e.target.closest(".cpick-row");
      if (row) choose(row.dataset.value);
    });
    // Keyboard: arrows move, Enter picks, Escape closes
    wrap.addEventListener("keydown", (e) => {
      const rows = Array.from(list.querySelectorAll(".cpick-row"));
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (panel.hidden) { setOpen(true); return; }
        active = Math.max(0, Math.min(rows.length - 1, active + (e.key === "ArrowDown" ? 1 : -1)));
        rows.forEach((r, i) => r.classList.toggle("is-active", i === active));
        rows[active]?.scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter" && active >= 0 && rows[active]) {
        e.preventDefault();
        choose(rows[active].dataset.value);
      } else if (e.key === "Escape" && !inline && !panel.hidden) {
        e.preventDefault(); e.stopPropagation();
        setOpen(false); trigger.focus();
      }
    });
    if (!inline) document.addEventListener("pointerdown", (e) => { if (!wrap.contains(e.target)) setOpen(false); }, true);

    // Stay in step when the options are refilled or the value is set by code.
    new MutationObserver(() => { syncValue(); renderList(); }).observe(select, { childList: true });
    select.addEventListener("change", () => { syncValue(); });
    let last = select.value;
    const watch = setInterval(() => {
      if (!document.body.contains(select)) { clearInterval(watch); return; }
      if (select.value !== last) { last = select.value; syncValue(); renderList(); }
    }, 500);

    syncValue();
    renderList();
  };

  // One-tap relation chips under a relation text box (Mother, Father, Sister…).
  window.addRelationChips = function (input) {
    if (!input || input.dataset.chips === "1") return;
    input.dataset.chips = "1";
    const rels = ["Mother", "Daughter", "Sister"];
    const label = (r) => (typeof tx === "function" ? tx(r) : r);
    const row = document.createElement("div");
    row.className = "rel-chips";
    row.innerHTML = rels.map(r => `<button type="button" class="rel-chip" data-rel="${esc(r)}">${esc(label(r))}</button>`).join("");
    input.insertAdjacentElement("afterend", row);
    const mark = () => row.querySelectorAll(".rel-chip").forEach(c => c.classList.toggle("is-on", c.dataset.rel.toLowerCase() === input.value.trim().toLowerCase()));
    row.addEventListener("click", (e) => {
      const chip = e.target.closest(".rel-chip");
      if (!chip) return;
      input.value = chip.dataset.rel; // stored in English; shown translated
      input.dispatchEvent(new Event("input", { bubbles: true }));
      mark();
    });
    input.addEventListener("input", mark);
    mark();
  };

  // ---------------------------------------------------------------------------------------
  // Our own dropdown for every other <select> (gender, pant style, ...). The native select
  // stays hidden and holds the value. The list floats above everything (never clipped inside
  // a pop-up) and opens upwards when there isn't room below.
  // ---------------------------------------------------------------------------------------
  let openDropdown = null;
  window.enhanceSelect = function (select) {
    if (!select || select.dataset.picker === "1" || select.dataset.cselect === "1") return;
    select.dataset.cselect = "1";
    select.classList.add("cpick-native");
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "lux-input cselect-trigger";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    const label = select.id ? document.querySelector(`label[for="${CSS.escape(select.id)}"]`) : null;
    if (label) { if (!label.id) label.id = `${select.id}-label`; trigger.setAttribute("aria-labelledby", label.id); label.htmlFor = ""; label.addEventListener("click", () => trigger.focus()); }
    select.insertAdjacentElement("afterend", trigger);

    const panel = document.createElement("div");
    panel.className = "cselect-panel";
    panel.setAttribute("role", "listbox");
    panel.hidden = true;
    document.body.appendChild(panel);
    let active = -1;

    const opts = () => Array.from(select.options).map(o => ({ value: o.value, text: o.textContent.trim(), disabled: o.disabled }));
    const sync = () => {
      const cur = opts().find(o => o.value === select.value) || opts()[0];
      trigger.innerHTML = `<span class="cselect-value${cur && cur.value === "" ? " is-placeholder" : ""}">${esc(cur ? cur.text : "")}</span>${CHEVRON}`;
      trigger.classList.toggle("field-error", select.classList.contains("field-error"));
    };
    const render = () => {
      panel.innerHTML = opts().map((o, i) => `<button type="button" class="cselect-option${o.value === select.value ? " is-selected" : ""}" role="option"
          aria-selected="${o.value === select.value}" data-i="${i}"${o.disabled ? " disabled" : ""}>
          <span>${esc(o.text)}</span><span class="cselect-check" aria-hidden="true">✓</span></button>`).join("");
    };
    const place = () => {
      const r = trigger.getBoundingClientRect();
      panel.style.minWidth = `${r.width}px`;
      // The list can be wider than its box (it fits its longest option): keep it on screen
      // and clear of the window's edges (16px), scrolling inside itself when there isn't room
      const EDGE = 16;
      const pw = Math.min(Math.max(r.width, panel.offsetWidth || 180), innerWidth - EDGE * 2);
      panel.style.maxWidth = `${innerWidth - EDGE * 2}px`;
      panel.style.left = `${Math.max(EDGE, Math.min(r.left, innerWidth - pw - EDGE))}px`;
      const below = innerHeight - r.bottom - 6 - EDGE, above = r.top - 6 - EDGE;
      const needed = Math.min(panel.scrollHeight, 300);
      const up = below < needed && above > below;
      panel.style.maxHeight = `${Math.max(120, Math.min(300, up ? above : below))}px`;
      if (up) { panel.style.top = ""; panel.style.bottom = `${innerHeight - r.top + 6}px`; panel.classList.add("is-up"); }
      else { panel.style.bottom = ""; panel.style.top = `${r.bottom + 6}px`; panel.classList.remove("is-up"); }
    };
    const setOpen = (open) => {
      if (open && openDropdown && openDropdown !== close) openDropdown();
      panel.hidden = !open;
      trigger.setAttribute("aria-expanded", String(open));
      trigger.classList.toggle("is-open", open);
      if (open) {
        render(); place();
        active = opts().findIndex(o => o.value === select.value);
        panel.querySelector(".is-selected")?.scrollIntoView({ block: "nearest" });
        openDropdown = close;
      } else if (openDropdown === close) openDropdown = null;
    };
    const close = () => setOpen(false);
    const choose = (i) => {
      const o = opts()[i];
      if (!o || o.disabled) return;
      select.value = o.value;
      select.dispatchEvent(new Event("change", { bubbles: true }));
      select.dispatchEvent(new Event("input", { bubbles: true }));
      sync(); close(); trigger.focus();
    };

    trigger.addEventListener("click", () => setOpen(panel.hidden));
    panel.addEventListener("click", (e) => { const b = e.target.closest(".cselect-option"); if (b) choose(Number(b.dataset.i)); });
    trigger.addEventListener("keydown", (e) => {
      const list = opts();
      if (["ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        if (panel.hidden) { setOpen(true); return; }
        active = Math.max(0, Math.min(list.length - 1, active + (e.key === "ArrowDown" ? 1 : -1)));
        panel.querySelectorAll(".cselect-option").forEach((b, i) => b.classList.toggle("is-active", i === active));
        panel.children[active]?.scrollIntoView({ block: "nearest" });
      } else if ((e.key === "Enter" || e.key === " ") && !panel.hidden && active >= 0) {
        e.preventDefault(); choose(active);
      } else if (e.key === "Escape" && !panel.hidden) {
        e.preventDefault(); e.stopPropagation(); close();
      }
    });
    document.addEventListener("pointerdown", (e) => { if (!panel.hidden && !panel.contains(e.target) && e.target !== trigger && !trigger.contains(e.target)) close(); }, true);
    window.addEventListener("resize", () => { if (!panel.hidden) close(); });
    // Page scrolls while open: keep the list attached to its field; close once the field leaves the screen.
    document.addEventListener("scroll", (e) => {
      if (panel.hidden || panel.contains(e.target)) return;
      const r = trigger.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) close(); else place();
    }, true);

    // Keep in step with code that changes options, the value, or the error highlight
    new MutationObserver(sync).observe(select, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class"] });
    select.addEventListener("change", sync);
    let last = select.value;
    const watch = setInterval(() => {
      if (!document.body.contains(select)) { clearInterval(watch); panel.remove(); return; }
      if (select.value !== last) { last = select.value; sync(); }
    }, 400);
    sync();
  };

  // Enhance every select on the page now and whenever new ones appear (pop-ups, sheets).
  const LINK_SELECTS = ["linkExistingCustomerSelect", "modalLinkCustomerSelect"];
  const enhanceAll = (root = document) => {
    root.querySelectorAll?.("select").forEach(sel => {
      if (LINK_SELECTS.includes(sel.id) || sel.dataset.clientPicker === "1") return; // these get the searchable client picker
      enhanceSelect(sel);
    });
  };
  const start = () => {
    enhanceAll();
    const link = document.getElementById("linkExistingCustomerSelect");
    if (link) enhanceClientSelect(link);           // family link: searchable picker from the start
    const rel = document.getElementById("linkRelationType");
    if (rel) addRelationChips(rel);
    new MutationObserver((muts) => {
      for (const m of muts) m.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.tagName === "SELECT") enhanceAll(n.parentNode); else enhanceAll(n); } });
    }).observe(document.body, { childList: true, subtree: true });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

// App-styled date picker: replaces every <input type="date"> (the browser's own calendar looked
// different in every browser). The original input stays in the page, hidden, and keeps the value
// as yyyy-mm-dd, so code that reads or sets input.value, min, max, readOnly or hidden, or listens
// for "change"/"input", works as before. The visible box shows the date as "1 Nov 2026".
(function () {
  const lang = () => (typeof currentLang !== "undefined" && currentLang === "te" ? "te-IN" : "en-IN");
  const tr = (s) => (typeof window.tx === "function" ? window.tx(s) : s);
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(s || "") ? new Date(`${s}T12:00:00`) : null);
  const CAL = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
  const valueDesc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  let openPicker = null;   // close function of the open calendar

  window.enhanceDateInput = function (input) {
    if (!input || input.dataset.datePicker === "1") return;
    input.dataset.datePicker = "1";
    input.classList.add("cdate-native");
    input.tabIndex = -1;
    input.setAttribute("aria-hidden", "true");

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "lux-input cdate-trigger";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-expanded", "false");
    const label = input.id ? document.querySelector(`label[for="${CSS.escape(input.id)}"]`) : null;
    if (label) { if (!label.id) label.id = `${input.id}-label`; trigger.setAttribute("aria-labelledby", label.id); label.htmlFor = ""; label.addEventListener("click", () => trigger.focus()); }
    else if (input.getAttribute("aria-label")) trigger.setAttribute("aria-label", input.getAttribute("aria-label"));
    input.insertAdjacentElement("afterend", trigger);
    input.focus = () => trigger.focus();             // code that focuses the date box focuses this

    const panel = document.createElement("div");
    panel.className = "cdate-panel";
    panel.setAttribute("role", "dialog");
    panel.hidden = true;
    document.body.appendChild(panel);
    let view = null;          // first day of the month shown
    let focusDay = null;      // the day keyboard arrows move

    const bounds = () => ({ min: parse(input.min || input.getAttribute("min")), max: parse(input.max || input.getAttribute("max")) });
    const allowed = (d) => { const { min, max } = bounds(); return (!min || d >= min) && (!max || d <= max); };
    const sync = () => {
      const v = parse(valueDesc.get.call(input));
      const text = v ? v.toLocaleDateString(lang(), { day: "numeric", month: "short", year: "numeric" }) : (input.dataset.placeholder || tr("Pick a date"));
      trigger.innerHTML = `<span class="cdate-value${v ? "" : " is-placeholder"}">${text}</span>${CAL}`;
      trigger.hidden = input.hidden;
      const locked = input.readOnly || input.disabled;
      trigger.disabled = input.disabled;
      trigger.classList.toggle("is-locked", locked);
      trigger.classList.toggle("readonly-box", input.classList.contains("readonly-box"));
      trigger.classList.toggle("field-error", input.classList.contains("field-error"));
      if (input.getAttribute("aria-label") && !label) trigger.setAttribute("aria-label", `${input.getAttribute("aria-label")}: ${text}`);
    };
    const render = () => {
      const sel = parse(valueDesc.get.call(input));
      const today = typeof window.indiaToday === "function" ? window.indiaToday() : iso(new Date());   // India's date (billing)
      const first = new Date(view.getFullYear(), view.getMonth(), 1);
      const start = new Date(first); start.setDate(1 - first.getDay());          // weeks start on Sunday
      const days = [];
      for (let i = 0; i < 42; i++) { const d = new Date(start); d.setDate(start.getDate() + i); days.push(d); }
      const wk = [...Array(7)].map((_, i) => new Date(2024, 8, 1 + i).toLocaleDateString(lang(), { weekday: "narrow" }));
      const { min, max } = bounds();
      const prevOk = !min || new Date(view.getFullYear(), view.getMonth(), 0, 23) >= min;   // the previous month has an allowed day
      const nextOk = !max || new Date(view.getFullYear(), view.getMonth() + 1, 1) <= max;    // the next month has an allowed day
      panel.innerHTML = `
        <div class="cdate-head">
          <button type="button" class="cdate-nav" data-step="-1" aria-label="${tr("Previous month")}"${prevOk ? "" : " disabled"}>‹</button>
          <span class="cdate-month">${view.toLocaleDateString(lang(), { month: "long", year: "numeric" })}</span>
          <button type="button" class="cdate-nav" data-step="1" aria-label="${tr("Next month")}"${nextOk ? "" : " disabled"}>›</button>
        </div>
        <div class="cdate-grid" role="grid">
          ${wk.map(w => `<span class="cdate-wk" aria-hidden="true">${w}</span>`).join("")}
          ${days.map(d => {
            const k = iso(d), out = d.getMonth() !== view.getMonth(), ok = allowed(d);
            return `<button type="button" class="cdate-day${out ? " is-out" : ""}${k === today ? " is-today" : ""}${sel && k === iso(sel) ? " is-selected" : ""}"
                      data-d="${k}"${ok ? "" : " disabled"} tabindex="${focusDay && k === iso(focusDay) ? 0 : -1}"
                      aria-label="${d.toLocaleDateString(lang(), { weekday: "long", day: "numeric", month: "long", year: "numeric" })}"
                      aria-pressed="${sel && k === iso(sel) ? "true" : "false"}">${d.getDate()}</button>`;
          }).join("")}
        </div>
        <div class="cdate-foot">
          <button type="button" class="cdate-link" data-act="today"${allowed(new Date(`${today}T12:00:00`)) ? "" : " disabled"}>${tr("Today")}</button>
          ${input.required ? "" : `<button type="button" class="cdate-link" data-act="clear">${tr("Clear")}</button>`}
        </div>`;
    };
    const place = () => {
      const r = trigger.getBoundingClientRect(), EDGE = 16;
      const w = Math.min(300, innerWidth - EDGE * 2);
      panel.style.width = `${w}px`;
      panel.style.left = `${Math.max(EDGE, Math.min(r.left, innerWidth - w - EDGE))}px`;
      const h = panel.offsetHeight || 340;
      const below = innerHeight - r.bottom - 6 - EDGE;
      if (below < h && r.top - 6 - EDGE > below) { panel.style.top = ""; panel.style.bottom = `${innerHeight - r.top + 6}px`; }
      else { panel.style.bottom = ""; panel.style.top = `${r.bottom + 6}px`; }
    };
    const focusCurrent = () => panel.querySelector('.cdate-day[tabindex="0"]')?.focus();
    const setOpen = (open) => {
      if (open && (input.readOnly || input.disabled)) return;
      if (open && openPicker && openPicker !== close) openPicker();
      panel.hidden = !open;
      trigger.setAttribute("aria-expanded", String(open));
      trigger.classList.toggle("is-open", open);
      if (open) {
        const sel = parse(valueDesc.get.call(input));
        const { min, max } = bounds();
        const todayD = new Date(`${typeof window.indiaToday === "function" ? window.indiaToday() : iso(new Date())}T12:00:00`);
        focusDay = sel || (max && todayD > max ? max : min && todayD < min ? min : todayD);
        view = new Date(focusDay.getFullYear(), focusDay.getMonth(), 1);
        render(); place();
        openPicker = close;
        requestAnimationFrame(focusCurrent);
      } else if (openPicker === close) openPicker = null;
    };
    const close = () => setOpen(false);
    const choose = (value) => {
      valueDesc.set.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      sync(); close(); trigger.focus();
    };
    const moveFocus = (days) => {
      const d = new Date(focusDay); d.setDate(d.getDate() + days);
      if (!allowed(d)) return;
      focusDay = d;
      if (d.getMonth() !== view.getMonth() || d.getFullYear() !== view.getFullYear()) view = new Date(d.getFullYear(), d.getMonth(), 1);
      render(); focusCurrent();
    };

    trigger.addEventListener("click", () => setOpen(panel.hidden));
    trigger.addEventListener("keydown", (e) => { if (e.key === "ArrowDown" && panel.hidden) { e.preventDefault(); setOpen(true); } });
    panel.addEventListener("click", (e) => {
      const nav = e.target.closest(".cdate-nav");
      if (nav && !nav.disabled) { view = new Date(view.getFullYear(), view.getMonth() + Number(nav.dataset.step), 1); render(); return; }
      const day = e.target.closest(".cdate-day");
      if (day && !day.disabled) { choose(day.dataset.d); return; }
      const act = e.target.closest(".cdate-link");
      if (act && !act.disabled) choose(act.dataset.act === "today" ? (typeof window.indiaToday === "function" ? window.indiaToday() : iso(new Date())) : "");
    });
    panel.addEventListener("keydown", (e) => {
      const map = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      if (map[e.key] !== undefined && e.target.classList.contains("cdate-day")) { e.preventDefault(); moveFocus(map[e.key]); }
      else if (e.key === "PageUp" || e.key === "PageDown") {
        e.preventDefault();
        const d = new Date(focusDay); d.setMonth(d.getMonth() + (e.key === "PageDown" ? 1 : -1));
        if (allowed(d)) { focusDay = d; view = new Date(d.getFullYear(), d.getMonth(), 1); render(); focusCurrent(); }
      } else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); trigger.focus(); }
    });
    document.addEventListener("pointerdown", (e) => { if (!panel.hidden && !panel.contains(e.target) && !trigger.contains(e.target)) close(); }, true);
    window.addEventListener("resize", () => { if (!panel.hidden) close(); });
    document.addEventListener("scroll", (e) => {
      if (panel.hidden || panel.contains(e.target)) return;
      const r = trigger.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) close(); else place();
    }, true);

    // Keep in step with code that sets the value, limits, read-only, hidden or the error highlight
    new MutationObserver(sync).observe(input, { attributes: true, attributeFilter: ["hidden", "readonly", "disabled", "class", "min", "max", "value", "aria-label", "data-placeholder"] });
    input.addEventListener("change", sync);
    let last = valueDesc.get.call(input), lastRO = input.readOnly, lastHidden = input.hidden;
    const watch = setInterval(() => {
      if (!document.body.contains(input)) { clearInterval(watch); panel.remove(); trigger.remove(); return; }
      const v = valueDesc.get.call(input);
      if (v !== last || input.readOnly !== lastRO || input.hidden !== lastHidden) { last = v; lastRO = input.readOnly; lastHidden = input.hidden; sync(); }
    }, 300);
    sync();
  };

  const enhanceAll = (root = document) => {
    if (root.nodeType === 1 && root.matches?.('input[type="date"]')) enhanceDateInput(root);
    root.querySelectorAll?.('input[type="date"]').forEach(enhanceDateInput);
  };
  const start = () => {
    enhanceAll();
    new MutationObserver((muts) => { for (const m of muts) m.addedNodes.forEach(n => { if (n.nodeType === 1) enhanceAll(n); }); })
      .observe(document.body, { childList: true, subtree: true });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
