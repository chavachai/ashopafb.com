// Notification bell: everything waiting for the boutique's attention, in one place.
//  - Measurements a client sent through a link (waiting for review)
//  - A client asking for a new link because something was wrong
//  - (Owner only) new staff accounts waiting for approval, and staff asking for billing access
// Each item opens its own context: the client's request (expanded and highlighted) or Staff access.
// Items are to-dos, not messages: they disappear once handled, so there is no read/unread state.
(function () {
  const REFRESH_MS = 30 * 1000;
  const root = document.getElementById("notifRoot");
  const bell = document.getElementById("notifBellBtn");
  const panel = document.getElementById("notifPanel");
  const list = document.getElementById("notifList");
  const countEl = document.getElementById("notifCount");
  const subEl = document.getElementById("notifPanelSub");
  if (!root || !bell || !panel) return;

  const te = () => typeof currentLang !== "undefined" && currentLang === "te";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const when = (iso) => (typeof formatDateTime === "function" ? formatDateTime(iso) : new Date(iso).toLocaleString());
  const garment = (g) => (typeof garmentName === "function" ? garmentName(g) : g);
  const signedIn = () => typeof activeUser !== "undefined" && !!activeUser && !document.body.classList.contains("logged-out");

  let items = [];
  let loading = null;

  async function fetchSubmissions() {
    if (typeof supabaseClient === "undefined" || !supabaseClient) return [];
    let { data, error } = await supabaseClient
      .from("measurement_submissions")
      .select("id, customer_id, garment_type, submitted_at, status, correction_requested_at, correction_handled_at")
      .or("status.eq.pending,and(correction_requested_at.not.is.null,correction_handled_at.is.null)")
      .order("submitted_at", { ascending: false })
      .limit(50);
    if (error) {
      // Database without the correction columns yet: pending submissions only.
      ({ data, error } = await supabaseClient
        .from("measurement_submissions")
        .select("id, customer_id, garment_type, submitted_at, status")
        .eq("status", "pending")
        .order("submitted_at", { ascending: false })
        .limit(50));
    }
    if (error || !data) return [];
    const out = [];
    for (const sub of data) {
      const cust = await db.customers.get(sub.customer_id);
      if (!cust || cust.deletedAt) continue; // client not on this device (or deleted)
      const wantsLink = !!(sub.correction_requested_at && !sub.correction_handled_at);
      out.push({
        kind: wantsLink ? "newLink" : "review",
        id: sub.id,
        customerId: sub.customer_id,
        name: `${cust.firstName || ""} ${cust.lastName || ""}`.trim(),
        initials: typeof getClientInitials === "function" ? getClientInitials(cust) : "",
        photoUrl: cust.photoUrl || "",
        garment: sub.garment_type,
        at: wantsLink ? sub.correction_requested_at : sub.submitted_at
      });
    }
    return out;
  }

  // Notes a client sent after their measurements ("Send a note"). They're added to the garment's
  // notes automatically (applyClientFollowupNotes); the bell says so until the note is opened.
  async function fetchClientNotes() {
    if (typeof window.applyClientFollowupNotes !== "function") return [];
    const rows = await window.applyClientFollowupNotes();
    const out = [];
    for (const sub of rows) {
      const cust = await db.customers.get(sub.customer_id);
      if (!cust || cust.deletedAt) continue;
      const notes = Array.isArray(sub.followup_notes) ? sub.followup_notes : [];
      const last = notes[notes.length - 1];
      if (!last) continue;
      out.push({
        kind: "note",
        id: `note:${sub.id}`,
        subId: sub.id,
        status: sub.status,
        customerId: sub.customer_id,
        name: `${cust.firstName || ""} ${cust.lastName || ""}`.trim(),
        initials: typeof getClientInitials === "function" ? getClientInitials(cust) : "",
        photoUrl: cust.photoUrl || "",
        garment: sub.garment_type,
        note: String(last.note || ""),
        count: notes.length,
        at: last.at
      });
    }
    return out;
  }

  async function fetchStaffRequests() {
    if (typeof supabaseClient === "undefined" || !supabaseClient) return [];
    const { data, error } = await supabaseClient.rpc("fitfolio_list_staff");
    if (error || !data) return []; // not the owner: nothing to approve
    const out = data
      .filter(st => !st.is_owner && st.status !== "approved" && st.status !== "revoked")
      .map(st => ({ kind: "staff", id: st.user_id, name: st.display_name || st.email, email: st.email, at: st.requested_at || null }));
    // Staff asking for billing access (database update 28)
    data.filter(st => !st.is_owner && st.status === "approved" && st.bill_status === "requested")
      .forEach(st => out.push({ kind: "billing", id: `bill:${st.user_id}`, name: st.display_name || st.email, email: st.email, at: null }));
    // Staff who asked to receive the daily email / phone notifications (needs 15-notifications.sql)
    try {
      const { data: nd, error: ne } = await supabaseClient.rpc("fitfolio_list_notify");
      if (!ne && Array.isArray(nd)) nd.filter(n => !n.is_owner && n.staff_status === "approved" && (n.email_status === "requested" || n.push_status === "requested"))
        .forEach(n => out.push({ kind: "updates", id: `upd:${n.user_id}:${n.email_status}:${n.push_status}`, name: n.display_name || n.email, email: n.email,
          wantsEmail: n.email_status === "requested", wantsPush: n.push_status === "requested", at: n.updated_at || null }));
    } catch { /* not set up yet */ }
    return out;
  }

  async function refresh() {
    if (!signedIn() || !navigator.onLine) { render(); return; }
    if (loading) return loading;
    loading = (async () => {
      try {
        if (typeof getCloudSession === "function" && !(await getCloudSession())) { items = []; return; }
        const [subs, staff, notes] = await Promise.all([fetchSubmissions().catch(() => []), fetchStaffRequests().catch(() => []), fetchClientNotes().catch(() => [])]);
        items = [...subs, ...staff, ...notes].sort((a, b) => new Date(b.at || 0) - new Date(a.at || 0));
      } finally {
        loading = null;
        render();
        syncOpenClient();
      }
    })();
    return loading;
  }

  // The client on screen shows its requests only when it is drawn. If a request arrived (or was
  // handled elsewhere) for that client, redraw it now instead of waiting for a re-select.
  let syncTimer = null;
  function syncOpenClient() {
    const pane = document.getElementById("clientDetailPane");
    const cid = pane?.dataset.customerId;
    if (!cid || !document.getElementById("archiveView")?.classList.contains("active")) return;
    const differs = () => {
      const want = items.filter(i => (i.kind === "review" || i.kind === "newLink") && i.customerId === cid).map(i => i.id).sort().join(",");
      const shown = [...pane.querySelectorAll("[data-sub-card]")].map(el => el.dataset.subCard).sort().join(",");
      return want !== shown && pane.dataset.customerId === cid;
    };
    if (!differs()) return;
    // The page may still be loading its requests (e.g. just redrawn after Approve): look again shortly.
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => { if (differs()) redrawOpenClient(cid); }, 2500);
  }
  function redrawOpenClient(cid) {
    if (typeof isEditModalOpen === "function" && isEditModalOpen()) {
      // Don't redraw under an open pop-up; the client list redraws when it closes.
      if (typeof archiveRedrawPending !== "undefined") archiveRedrawPending = true;
      return;
    }
    if (typeof renderClientDetail === "function") renderClientDetail(cid, { force: true });   // refetch the request cards
  }

  // ---- Clear: hide from the bell on this device (the requests stay in each client's profile) ----
  const HIDDEN_KEY = "fitfolio_notif_hidden";
  let hidden = new Set();
  try { hidden = new Set(JSON.parse(localStorage.getItem(HIDDEN_KEY) || "[]")); } catch { hidden = new Set(); }
  const saveHidden = () => { try { localStorage.setItem(HIDDEN_KEY, JSON.stringify([...hidden])); } catch { /* storage full/blocked */ } };
  const visibleItems = () => items.filter(it => !hidden.has(it.id));

  // One row per client for measurement reviews (a client sending 6 garments is one to-do, not six).
  function buildRows(list) {
    const rows = [];
    const byClient = new Map();
    for (const it of list) {
      if (it.kind !== "review") { rows.push({ kind: it.kind, items: [it], at: it.at }); continue; }
      let row = byClient.get(it.customerId);
      if (!row) { row = { kind: "review", items: [], at: it.at }; byClient.set(it.customerId, row); rows.push(row); }
      row.items.push(it);
      if (new Date(it.at || 0) > new Date(row.at || 0)) row.at = it.at;
    }
    return rows.sort((a, b) => new Date(b.at || 0) - new Date(a.at || 0));
  }

  function rowText(row) {
    const it = row.items[0];
    const n = `<strong>${esc(it.name)}</strong>`;
    if (row.kind === "review") {
      const names = row.items.map(x => esc(garment(x.garment)));
      if (names.length === 1) {
        return te()
          ? { title: `${n} ${names[0]} కొలతలు పంపారు`, sub: "మీ సమీక్ష కోసం వేచి ఉంది" }
          : { title: `${n} sent ${names[0]} measurements`, sub: "Waiting for your review" };
      }
      const list = names.length > 3 ? `${names.slice(0, 3).join(", ")} +${names.length - 3}` : names.join(", ");
      return te()
        ? { title: `${n} ${names.length} దుస్తుల కొలతలు పంపారు`, sub: `${list} · సమీక్ష కోసం వేచి ఉంది` }
        : { title: `${n} sent ${names.length} garments`, sub: `${list} · waiting for your review` };
    }
    const g = esc(garment(it.garment));
    if (row.kind === "note") {
      const text = it.note.length > 70 ? `${it.note.slice(0, 70)}…` : it.note;
      return te()
        ? { title: `${n} ${g} కోసం గమనిక పంపారు`, sub: `“${esc(text)}”` }
        : { title: `${n} added a note to ${g}`, sub: `“${esc(text)}”` };
    }
    if (row.kind === "newLink") {
      return te()
        ? { title: `${n} కొత్త లింక్ అడిగారు (${g})`, sub: "ఏదో తప్పు ఉందని చెప్పారు" }
        : { title: `${n} asked for a new link (${g})`, sub: "Says something was wrong" };
    }
    if (row.kind === "billing") {
      return te()
        ? { title: `${n} బిల్లింగ్ యాక్సెస్ అడుగుతున్నారు`, sub: "ఇన్వాయిస్‌లు, చెల్లింపులు · ఆమోదించడానికి సిబ్బంది యాక్సెస్ తెరవండి" }
        : { title: `${n} asked for billing access`, sub: "Invoices and payments · open Staff access to approve" };
    }
    if (row.kind === "updates") {
      const what = te()
        ? [it.wantsEmail && "రోజువారీ ఈమెయిల్", it.wantsPush && "ఫోన్ నోటిఫికేషన్లు"].filter(Boolean).join(" మరియు ")
        : [it.wantsEmail && "the daily email", it.wantsPush && "phone notifications"].filter(Boolean).join(" and ");
      return te()
        ? { title: `${n} అప్‌డేట్‌లు అడుగుతున్నారు`, sub: `${esc(what)} · ఆమోదించడానికి సిబ్బంది యాక్సెస్ తెరవండి` }
        : { title: `${n} asked for updates`, sub: `Wants ${esc(what)} · open Staff access to approve` };
    }
    return te()
      ? { title: `${n} సిబ్బంది యాక్సెస్ అడుగుతున్నారు`, sub: esc(it.email || "") }
      : { title: `${n} wants staff access`, sub: esc(it.email || "") };
  }

  let rows = [];
  function render() {
    // Forget hidden ids that are no longer waiting (handled or gone).
    const live = new Set(items.map(i => i.id));
    let pruned = false;
    hidden.forEach(id => { if (!live.has(id) && items.length) { hidden.delete(id); pruned = true; } });
    if (pruned) saveHidden();

    const vis = signedIn() ? visibleItems() : [];
    const hiddenCount = signedIn() ? items.length - vis.length : 0;
    rows = buildRows(vis);
    const count = rows.length;
    countEl.hidden = count === 0;
    countEl.textContent = count > 9 ? "9+" : String(count);
    const label = te() ? "నోటిఫికేషన్లు" : "Notifications";
    bell.setAttribute("aria-label", count ? `${label}: ${count}` : label);
    bell.title = label;
    document.getElementById("notifPanelTitle").textContent = label;
    subEl.textContent = count ? (te() ? `${count} చూడాల్సినవి` : `${count} to review`) : "";
    const clearBtn = document.getElementById("notifClearBtn");
    clearBtn.hidden = count === 0;
    clearBtn.textContent = te() ? "అన్నీ క్లియర్ చేయండి" : "Clear all";
    document.getElementById("notifCloseBtn").setAttribute("aria-label", typeof t === "function" ? t("btnClose") : "Close");

    const showAgain = hiddenCount
      ? `<button type="button" class="notif-show-hidden" id="notifShowHidden">${te()
          ? `క్లియర్ చేసినవి ${hiddenCount} — మళ్ళీ చూపించు`
          : `${hiddenCount} cleared — show again`}</button>`
      : "";

    if (!count) {
      list.innerHTML = `<div class="notif-empty">
        <span class="notif-empty-icon" aria-hidden="true">✓</span>
        <strong>${te() ? "అన్నీ పూర్తయ్యాయి" : "You're all caught up"}</strong>
        <span>${hiddenCount
          ? (te() ? "క్లియర్ చేసిన అభ్యర్థనలు ఇంకా ఆయా కస్టమర్ ప్రొఫైల్‌లో వేచి ఉన్నాయి." : "Cleared requests are still waiting in each client's profile.")
          : (te() ? "కస్టమర్లు కొలతలు పంపినప్పుడు ఇక్కడ కనిపిస్తాయి." : "When clients send measurements, they'll show up here.")}</span>
        ${showAgain}
      </div>`;
      return;
    }
    list.innerHTML = rows.map((row, i) => {
      const it = row.items[0];
      const { title, sub } = rowText(row);
      const avatar = (row.kind === "staff" || row.kind === "updates" || row.kind === "billing")
        ? `<span class="notif-avatar is-staff" aria-hidden="true">👤</span>`
        : it.photoUrl
          ? `<span class="notif-avatar"><img src="${it.photoUrl}" alt="" /></span>`
          : `<span class="notif-avatar">${esc(it.initials)}</span>`;
      const tag = row.kind === "newLink" ? (te() ? "కొత్త లింక్" : "New link")
        : row.kind === "note" ? (te() ? "గమనిక" : "Note")
        : row.kind === "staff" ? (te() ? "సిబ్బంది" : "Staff")
        : row.kind === "updates" ? (te() ? "అప్‌డేట్‌లు" : "Updates")
        : row.kind === "billing" ? (te() ? "బిల్లింగ్" : "Billing")
        : row.items.length > 1 ? String(row.items.length) : (te() ? "సమీక్ష" : "Review");
      return `<button type="button" class="notif-item kind-${row.kind}" data-index="${i}">
        ${avatar}
        <span class="notif-text">
          <span class="notif-title">${title}</span>
          <span class="notif-sub">${sub}${row.at ? ` · <span class="tabular-nums">${esc(when(row.at))}</span>` : ""}</span>
        </span>
        <span class="notif-tag${row.items.length > 1 ? " is-count" : ""}">${esc(tag)}</span>
      </button>`;
    }).join("") + (showAgain ? `<div class="notif-foot">${showAgain}</div>` : "");
  }

  // ---- Open / close the panel ----
  const isOpen = () => root.classList.contains("open");
  function setOpen(open) {
    root.classList.toggle("open", open);
    bell.setAttribute("aria-expanded", String(open));
    if (open) {
      if (typeof closeProfileMenu === "function") closeProfileMenu();
      refresh();
    }
  }
  bell.addEventListener("click", (e) => { e.stopPropagation(); setOpen(!isOpen()); });
  document.addEventListener("pointerdown", (e) => { if (isOpen() && !root.contains(e.target)) setOpen(false); }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && isOpen()) { e.stopImmediatePropagation(); setOpen(false); bell.focus(); } }, true);
  // Opening the profile menu closes this panel.
  document.getElementById("profileTriggerBtn")?.addEventListener("click", () => setOpen(false));

  // ---- Each notification opens its context ----
  list.addEventListener("click", async (e) => {
    if (e.target.closest("#notifShowHidden")) {
      hidden.clear(); saveHidden(); render();
      return;
    }
    const btn = e.target.closest(".notif-item");
    if (!btn) return;
    const row = rows[Number(btn.dataset.index)];
    if (!row) return;
    setOpen(false);
    const it = row.items[0];
    if (row.kind === "staff" || row.kind === "updates" || row.kind === "billing") {
      if (typeof openStaffAccess === "function") openStaffAccess();
      return;
    }
    // A client's note: open the garment (its notes now include it); still waiting for review → the request
    if (row.kind === "note") {
      if (typeof window.markFollowupSeen === "function") window.markFollowupSeen(it.subId);
      items = items.filter(x => x.id !== it.id); render();
      if (it.status === "pending") {
        window.__openReviewId = it.subId; window.__openReviewGroup = null;
        if (typeof openArchive === "function") await openArchive(it.customerId);
        window.openPendingReviewCard();
        return;
      }
      if (typeof openArchive === "function") await openArchive(it.customerId);
      const rec = typeof findLatestMeasurementForType === "function" ? await findLatestMeasurementForType(it.customerId, it.garment) : null;
      if (rec && typeof openGarmentView === "function") openGarmentView(rec.id, false);
      return;
    }
    // One request: open it in its pop-up. Several from one client: open the client and mark them.
    window.__openReviewId = it.id;
    window.__openReviewGroup = row.items.length > 1 ? row.items.map(x => x.id) : null;
    if (typeof openArchive === "function") await openArchive(it.customerId);
    window.openPendingReviewCard();
  });

  document.getElementById("notifCloseBtn")?.addEventListener("click", () => { setOpen(false); bell.focus(); });
  document.getElementById("notifClearBtn")?.addEventListener("click", () => {
    visibleItems().forEach(it => hidden.add(it.id));
    saveHidden();
    render();
  });

  // Called when a client's requests are drawn (remote-intake.js): highlight the one asked for and open it.
  window.openPendingReviewCard = function () {
    const id = window.__openReviewId;
    if (!id) return;
    const card = document.querySelector(`#clientDetailPane [data-sub-card="${CSS.escape(id)}"]`);
    if (!card) return;
    const group = window.__openReviewGroup;
    window.__openReviewId = null;
    window.__openReviewGroup = null;
    const flash = (el) => {
      el.classList.remove("is-highlighted"); void el.offsetWidth; el.classList.add("is-highlighted");
      setTimeout(() => el.classList.remove("is-highlighted"), 2200);
    };
    if (group) {
      group.forEach(gid => { const el = document.querySelector(`#clientDetailPane [data-sub-card="${CSS.escape(gid)}"]`); if (el) flash(el); });
      card.closest(".remote-inbox-wrap")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    // Mark the request's row on the client page, then open the request in its pop-up.
    flash(card);
    card.scrollIntoView({ behavior: "smooth", block: "center" });
    if (typeof window.openSubmissionPopup === "function") window.openSubmissionPopup(id);
  };
  // A request that never shows up (already handled elsewhere) shouldn't open later by surprise.
  setInterval(() => { window.__openReviewId = null; window.__openReviewGroup = null; }, 15000);

  // ---- Keep the count fresh ----
  // After handling a request, refresh right away.
  ["approveRemoteSubmission", "dismissRemoteSubmission", "markCorrectionHandled", "sendCorrectionLink", "setStaffAccess", "setNotifyFor"].forEach(name => {
    const orig = window[name];
    if (typeof orig !== "function") return;
    window[name] = async function (...args) {
      try { return await orig.apply(this, args); }
      finally { setTimeout(refresh, 600); }
    };
  });
  // Every 30 seconds only while the app is in use (on screen and touched in the last few minutes);
  // coming back refreshes straight away (app.js resumes everything)
  setInterval(() => { if (typeof window.appIsActive === "function" ? window.appIsActive() : document.visibilityState === "visible") refresh(); }, REFRESH_MS);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") refresh(); });
  window.addEventListener("online", refresh);
  // Sign-in / sign-out and language changes toggle body classes or the lang attribute.
  new MutationObserver(() => refresh()).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  new MutationObserver(() => render()).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  window.refreshNotifications = refresh;
  refresh();

  // Opened from a tapped phone/PC notification (sw.js adds #notifications): show the list once
  // signed in, and take the marker out of the address.
  if (location.hash === "#notifications") {
    history.replaceState(history.state, "", location.pathname + location.search);
    const openWhenReady = (tries = 0) => {
      if (signedIn()) setOpen(true);
      else if (tries < 30) setTimeout(() => openWhenReady(tries + 1), 500);
    };
    openWhenReady();
  }
})();
