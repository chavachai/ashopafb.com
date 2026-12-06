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
