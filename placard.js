// Measurement cards (placards): shareable picture cards of a client's garments, for sending to
// tailors on WhatsApp etc. One card per garment: boutique, client (optional), garment, every
// measurement, the garment's notes, when measured/updated, and when the card was made.
// Phone numbers and addresses are never put on a card. Several garments go out together.
//
// Sending: "Send on WhatsApp" (the pictures, via the share sheet, or copy + WhatsApp Web, or
// download), a share icon for any other app, Copy image (one card), Download, or plain text.
(function () {
  const W = 1000;            // card width in px (sharp on phones, small file)
  const MARGIN = 40;         // soft border around the rounded card (final image is 1080 wide)
  const RADIUS = 44;         // card corner radius
  const PAD = 64;
  const COLORS = {
    burgundy: "#7C233D", plum: "#A65864", ink: "#272729", muted: "#69575c",
    paper: "#FCFAF8", tile: "#FFFFFF", tileBorder: "rgba(124,35,61,0.14)", line: "rgba(39,39,41,0.12)",
    noteBg: "#FFF8EC", noteBorder: "rgba(179,134,52,0.35)", noteInk: "#3f3528"
  };
  const FONT = '"Plus Jakarta Sans", "Noto Sans Telugu", system-ui, -apple-system, "Segoe UI", sans-serif';
  const font = (weight, size) => `${weight} ${size}px ${FONT}`;

  // ---------- drawing ----------
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function fitText(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let s = text;
    while (s.length > 1 && ctx.measureText(s + "…").width > maxWidth) s = s.slice(0, -1);
    return s + "…";
  }
  function wrapLines(ctx, text, maxWidth, maxLines) {
    const out = [];
    for (const para of String(text).split(/\n/)) {
      let line = "";
      for (const word of para.split(/\s+/).filter(Boolean)) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width <= maxWidth) line = test;
        else { if (line) out.push(line); line = word; }
      }
      out.push(line);
    }
    if (out.length > maxLines) { out.length = maxLines; out[maxLines - 1] = fitText(ctx, out[maxLines - 1] + " …", maxWidth); }
    return out;
  }

  // Rounded corners baked into the image. The corners are filled with a soft background
  // (not transparent): WhatsApp converts images to JPEG, which turns transparency black.
  function frameCard(card) {
    const out = document.createElement("canvas");
    out.width = card.width + MARGIN * 2;
    out.height = card.height + MARGIN * 2;
    const ctx = out.getContext("2d");
    const bg = ctx.createLinearGradient(0, 0, out.width, out.height);
    bg.addColorStop(0, "#EEE9E3"); bg.addColorStop(1, "#E3DCD4");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, out.width, out.height);
    // Soft shadow under the card
    ctx.save();
    ctx.shadowColor = "rgba(60, 30, 40, 0.22)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 12;
    ctx.fillStyle = COLORS.paper; roundRect(ctx, MARGIN, MARGIN, card.width, card.height, RADIUS); ctx.fill();
    ctx.restore();
    // The card itself, clipped to the rounded shape
    ctx.save();
    roundRect(ctx, MARGIN, MARGIN, card.width, card.height, RADIUS); ctx.clip();
    ctx.drawImage(card, MARGIN, MARGIN);
    ctx.restore();
    ctx.strokeStyle = "rgba(124, 35, 61, 0.12)"; ctx.lineWidth = 2;
    roundRect(ctx, MARGIN + 1, MARGIN + 1, card.width - 2, card.height - 2, RADIUS - 1); ctx.stroke();
    return out;
  }

  // labels: optional overrides, so the client's own copy can say "Your measurements" / "Sent".
  function drawPlacard(d, showName, labels = {}) {
    const L = {
      brand: labels.brand ?? t("brandName"), title: labels.title ?? t("placardTitle"),
      client: labels.client ?? t("placardClient"), notes: labels.notes ?? t("recordNotesLabel"),
      updated: labels.updated ?? t("placardUpdated"), created: labels.created ?? t("placardCreated")
    };
    const measure = document.createElement("canvas").getContext("2d");
    const innerW = W - PAD * 2;
    const COLS = 2, GAP = 20, TILE_H = 92;
    const tileW = (innerW - GAP * (COLS - 1)) / COLS;
    const rowCount = Math.ceil(d.rows.length / COLS);
    measure.font = font(500, 30);
    const noteLines = d.notes ? wrapLines(measure, d.notes, innerW - 56, 8) : [];

    // Layout heights
    const HEADER = 170;
    const IDENT = showName && d.clientName ? 150 : 96;
    const GRID = rowCount * TILE_H + Math.max(0, rowCount - 1) * GAP;
    const NOTES = noteLines.length ? 40 + 58 + noteLines.length * 44 + 28 : 0;
    const FOOTER = 170;
    const H = HEADER + 48 + IDENT + 28 + GRID + NOTES + FOOTER;

    const canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    ctx.textBaseline = "middle";

    // Paper
    ctx.fillStyle = COLORS.paper; ctx.fillRect(0, 0, W, H);

    // Header band
    const grad = ctx.createLinearGradient(0, 0, W, HEADER);
    grad.addColorStop(0, COLORS.plum); grad.addColorStop(1, COLORS.burgundy);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, HEADER);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = font(800, 44);
    ctx.fillText(fitText(ctx, L.brand, innerW), PAD, 70);
    ctx.globalAlpha = 0.85;
    ctx.font = font(600, 28);
    ctx.fillText(L.title.toUpperCase(), PAD, 122);
    ctx.globalAlpha = 1;

    // Client + garment
    let y = HEADER + 48;
    if (showName && d.clientName) {
      ctx.fillStyle = COLORS.muted; ctx.font = font(600, 26);
      ctx.fillText(L.client, PAD, y + 14);
      ctx.fillStyle = COLORS.ink; ctx.font = font(800, 50);
      const nick = d.nickname ? `  (${d.nickname})` : "";
      ctx.fillText(fitText(ctx, d.clientName + nick, innerW), PAD, y + 62);
      y += 112;
    }
    ctx.fillStyle = COLORS.burgundy; ctx.font = font(800, showName && d.clientName ? 38 : 50);
    const garmentLine = `${d.garment}  ·  ${d.unitName}`;
    ctx.fillText(fitText(ctx, garmentLine, innerW), PAD, y + (showName && d.clientName ? 20 : 40));
    y = HEADER + 48 + IDENT + 28;

    // Measurement tiles
    d.rows.forEach(([label, value], i) => {
      const col = i % COLS, row = Math.floor(i / COLS);
      const x = PAD + col * (tileW + GAP);
      const ty = y + row * (TILE_H + GAP);
      ctx.save();
      ctx.shadowColor = "rgba(39,39,41,0.10)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
      ctx.fillStyle = COLORS.tile; roundRect(ctx, x, ty, tileW, TILE_H, 18); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = COLORS.tileBorder; ctx.lineWidth = 2; roundRect(ctx, x, ty, tileW, TILE_H, 18); ctx.stroke();
      ctx.font = font(800, 38); ctx.fillStyle = COLORS.burgundy;
      const valueW = ctx.measureText(value).width;
      ctx.textAlign = "right"; ctx.fillText(value, x + tileW - 26, ty + TILE_H / 2);
      ctx.textAlign = "left"; ctx.fillStyle = "#4a3d42";
      // Long names ("Ankle / Bottom Round") shrink a little to fit before falling back to "…"
      const labelRoom = tileW - 26 * 2 - valueW - 16;
      let size = 29;
      ctx.font = font(600, size);
      while (size > 22 && ctx.measureText(label).width > labelRoom) { size -= 1; ctx.font = font(600, size); }
      ctx.fillText(fitText(ctx, label, labelRoom), x + 26, ty + TILE_H / 2);
    });
    y += GRID;

    // Garment notes
    if (noteLines.length) {
      y += 40;
      const boxH = 58 + noteLines.length * 44 + 8;
      ctx.fillStyle = COLORS.noteBg; roundRect(ctx, PAD, y, innerW, boxH, 18); ctx.fill();
      ctx.strokeStyle = COLORS.noteBorder; ctx.lineWidth = 2; roundRect(ctx, PAD, y, innerW, boxH, 18); ctx.stroke();
      ctx.fillStyle = "#7a5a1c"; ctx.font = font(800, 26);
      ctx.fillText(L.notes.toUpperCase(), PAD + 28, y + 36);
      ctx.fillStyle = COLORS.noteInk; ctx.font = font(500, 30);
      noteLines.forEach((line, i) => ctx.fillText(line, PAD + 28, y + 84 + i * 44));
      y += boxH;
    }

    // Footer: timestamps
    y += 44;
    ctx.strokeStyle = COLORS.line; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(PAD, y); ctx.lineTo(W - PAD, y); ctx.stroke();
    ctx.font = font(600, 27); ctx.fillStyle = COLORS.muted;
    ctx.fillText(`${L.updated}:`, PAD, y + 44);
    ctx.fillText(`${L.created}:`, PAD, y + 92);
    ctx.textAlign = "right"; ctx.fillStyle = COLORS.ink; ctx.font = font(800, 28);
    ctx.fillText(formatDateTime(d.updatedAt), W - PAD, y + 44);
    ctx.fillText(formatDateTime(d.createdAt), W - PAD, y + 92);
    ctx.textAlign = "left";

    return frameCard(canvas);
  }

  function placardText(d, showName) {
    const lines = [`*${t("brandName")} — ${t("placardTitle")}*`];
    if (showName && d.clientName) lines.push(`${t("placardClient")}: ${d.clientName}${d.nickname ? ` (${d.nickname})` : ""}`);
    lines.push(`*${d.garment}* (${d.unitName})`, "");
    d.rows.forEach(([label, value]) => lines.push(`• ${label}: *${value}*`));
    if (d.notes) lines.push("", `${t("recordNotesLabel")}: ${d.notes}`);
    lines.push("", `${t("placardUpdated")}: ${formatDateTime(d.updatedAt)}`, `${t("placardCreated")}: ${formatDateTime(d.createdAt)}`);
    return lines.join("\n");
  }

  const fileName = (d) => {
    const safe = (s) => String(s || "").normalize("NFKD").replace(/[^\wఀ-౿-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
    return `${[safe(d.clientName), safe(d.garment)].filter(Boolean).join("_") || "measurements"}_${stamp}.png`;
  };

  // Used by the client's measurement page to let them download a copy of what they sent.
  window.drawMeasurementCardBlob = async function (d, labels) {
    if (document.fonts?.ready) await document.fonts.ready;
    const canvas = drawPlacard(d, true, labels);
    return new Promise(res => canvas.toBlob(res, "image/png"));
  };
  // Several cards, each saved as its own picture.
  //  - Phones/tablets: the share sheet with every card ("Save images" puts them in the gallery).
  //  - Computers: one download per card, a moment apart. Chrome may ask once to allow multiple
  //    downloads for this site; after "Allow", every card is saved.
  // Returns "shared" | "cancelled" | "downloaded".
  window.saveImagesIndividually = async function (files) { // files: [{ name, blob }]
    const asFiles = files.map(f => new File([f.blob], f.name, { type: "image/png" }));
    const touch = window.matchMedia("(pointer: coarse)").matches;
    let canShare = false;
    try { canShare = touch && !!navigator.canShare?.({ files: asFiles }); } catch { canShare = false; }
    if (canShare) {
      try { await navigator.share({ files: asFiles }); return "shared"; }
      catch (err) { if (err?.name === "AbortError") return "cancelled"; }
    }
    files.forEach((f, i) => setTimeout(() => window.saveBlobAs(f.blob, f.name), i * 600));
    return "downloaded";
  };
  window.saveBlobAs = function (blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 15000);
  };

  // =====================================================================================
  // DIAGRAM CARD — a garment outline (technical flat) with each value written at its place,
  // so tailors who read numbers but not words can follow it. Widths/rounds are lines across
  // with the number at the side; lengths are vertical lines; sleeves get their own drawing.
  // Values with no natural spot (collar, yoke, front dot, slit…) are listed underneath.
  // =====================================================================================
  const DIAGRAM_SHAPE = {
    Blouse:  { kind: "top", boxH: 380, chest: 0.34, waist: 0.84, hip: null, hem: 0.94, hemHalf: 0.34, neck: 0.34 },
    CropTop: { kind: "top", boxH: 360, chest: 0.36, waist: 0.86, hip: null, hem: 0.95, hemHalf: 0.35, neck: 0.32 },
    Tops:    { kind: "top", boxH: 470, chest: 0.24, waist: 0.52, hip: 0.70, hem: 0.95, hemHalf: 0.38, neck: 0.24 },
    Dress:   { kind: "top", boxH: 560, chest: 0.17, waist: 0.35, hip: 0.48, hem: 0.98, hemHalf: 0.40, neck: 0.15 },
    Kurta:   { kind: "top", boxH: 560, chest: 0.17, waist: 0.35, hip: 0.48, hem: 0.98, hemHalf: 0.38, neck: 0.15 },
    Frock:   { kind: "top", boxH: 560, chest: 0.17, waist: 0.33, hip: null, hem: 0.98, hemHalf: 0.60, neck: 0.15, flare: true },
    Pant:    { kind: "pant", boxH: 560 },
    Pancha:  { kind: "pant", boxH: 560 },
    Lehanga: { kind: "skirt", boxH: 500 }
  };
  window.garmentHasDiagram = (type) => Boolean(DIAGRAM_SHAPE[type]);

  // 14.5 → "14½" (how tailors write it)
  const frac = (v) => {
    const n = typeof v === "number" ? v : Number(v);
    if (!Number.isFinite(n)) return String(v);
    const whole = Math.floor(n), r = Math.round((n - whole) * 100) / 100;
    const glyph = { 0.25: "¼", 0.5: "½", 0.75: "¾" }[r];
    if (r === 0) return String(whole);
    return glyph ? `${whole || ""}${glyph}` : String(n);
  };

  // Short tags printed above each number (tailor shorthand)
  const TAGS = {
    "Shoulder": "SH", "Chest": "CH", "Upper Chest": "UC", "Lower Chest Round": "LC", "Waist": "W", "Waist Round": "W",
    "Hip": "H", "Armhole": "AR", "Armhole Round": "AR", "Front Neck Depth": "FN", "Back Neck Depth": "BN",
    "Full Length": "FL", "Full Frock Length": "FL", "3/4 Frock Length": "¾", "Short Frock Length": "S",
    "Asymmetric Length (Frock)": "ASY", "Lehenga Full Length": "FL", "Lehenga 3/4 Length": "¾", "Lehenga Short Length": "S",
    "Asymmetric Length (Lehenga)": "ASY", "Salwar Pant Length": "SAL", "Ankle Pant Length": "ANK", "Churidar Pant Length": "CHU",
    "Pant Full Length": "FL", "Thigh Round": "TH", "Knee Round": "KN", "Ankle Round": "AN", "Feet Round": "FT", "Bicep Round": "BI"
  };

  function drawDimLine(ctx, x1, y1, x2, y2) {
    ctx.save();
    ctx.strokeStyle = COLORS.burgundy; ctx.lineWidth = 2.5; ctx.setLineDash([9, 7]);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.setLineDash([]);
    const head = (x, y, ang) => {
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.lineTo(x - 12 * Math.cos(ang - 0.45), y - 12 * Math.sin(ang - 0.45));
      ctx.moveTo(x, y);
      ctx.lineTo(x - 12 * Math.cos(ang + 0.45), y - 12 * Math.sin(ang + 0.45));
      ctx.stroke();
    };
    const ang = Math.atan2(y2 - y1, x2 - x1);
    head(x2, y2, ang); head(x1, y1, ang + Math.PI);
    ctx.restore();
  }
  function drawLeader(ctx, x1, y1, x2, y2) {
    ctx.save(); ctx.strokeStyle = "rgba(124,35,61,0.45)"; ctx.lineWidth = 1.5; ctx.setLineDash([3, 5]);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
  }
  // A value label: small tag above a big number, on a white pill so it reads over lines.
  function drawValuePill(ctx, cx, cy, tag, value) {
    ctx.save();
    const num = frac(value);
    ctx.font = font(800, 34); const nw = ctx.measureText(num).width;
    ctx.font = font(700, 17); const tw = tag ? ctx.measureText(tag).width : 0;
    const w = Math.max(nw, tw) + 26, h = tag ? 68 : 50;
    ctx.shadowColor = "rgba(39,39,41,0.12)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
    ctx.fillStyle = "#fff"; roundRect(ctx, cx - w / 2, cy - h / 2, w, h, 14); ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(124,35,61,0.25)"; ctx.lineWidth = 1.5; roundRect(ctx, cx - w / 2, cy - h / 2, w, h, 14); ctx.stroke();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (tag) { ctx.fillStyle = COLORS.muted; ctx.font = font(700, 17); ctx.fillText(tag, cx, cy - 17); }
    ctx.fillStyle = COLORS.burgundy; ctx.font = font(800, 34); ctx.fillText(num, cx, cy + (tag ? 9 : 1));
    ctx.restore();
    return w;
  }
  function strokeOutline(ctx, buildPath) {
    ctx.save();
    ctx.beginPath(); buildPath();
    ctx.fillStyle = "#fbf6f4"; ctx.fill();
    ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 3.5; ctx.lineJoin = "round"; ctx.stroke();
    ctx.restore();
  }

  // Value labels sit in tidy columns; when two would overlap they're pushed apart and a thin
  // leader line connects each label to its spot on the drawing.
  const PILL_H = 72;
  function resolveStack(items, yMin, yMax, gap = PILL_H + 6) {
    items.sort((a, b) => a.y - b.y);
    for (let i = 0; i < items.length; i++) {
      items[i].py = Math.max(items[i].y, i ? items[i - 1].py + gap : yMin);
    }
    const over = items.length ? items[items.length - 1].py - yMax : 0;
    if (over > 0) items.forEach(it => { it.py = Math.max(yMin, it.py - over); });
    for (let i = 1; i < items.length; i++) items[i].py = Math.max(items[i].py, items[i - 1].py + gap);
    return items;
  }
  function drawPillColumn(ctx, items, px, yMin, yMax) {
    resolveStack(items, yMin, yMax).forEach(it => {
      if (it.fromX !== undefined) drawLeader(ctx, it.fromX, it.fromY, px + (it.fromX < px ? -40 : 40), it.py);
      drawValuePill(ctx, px, it.py, it.tag, it.value);
    });
  }

  // Lengths: vertical lines at the left of the outline (each ending at its own length);
  // their labels go in one column further left, joined by leaders.
  function drawLengths(ctx, items, colRight, yTop, fullPx, pillX, yMax) {
    if (!items.length) return;
    const maxVal = Math.max(...items.map(i => Number(i.value) || 0)) || 1;
    const pills = [];
    items.forEach((it, k) => {
      const x = colRight - 14 - k * 20;
      const ratio = Number(it.value) ? Number(it.value) / maxVal : it.fallback;
      const yEnd = yTop + Math.max(0.25, Math.min(1, ratio)) * fullPx;
      drawDimLine(ctx, x, yTop, x, yEnd);
      ctx.save(); ctx.strokeStyle = COLORS.burgundy; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - 9, yEnd); ctx.lineTo(x + 9, yEnd); ctx.stroke(); ctx.restore();
      pills.push({ y: yEnd - 4, tag: it.tag, value: it.value, fromX: x - 10, fromY: yEnd });
    });
    drawPillColumn(ctx, pills, pillX, yTop + 20, yMax);
  }

  // Returns the set of field keys it placed on the drawing and the drawing's height.
  function drawGarmentDiagram(ctx, type, vals, area) {
    const shape = DIAGRAM_SHAPE[type];
    const used = new Set();
    const has = (f) => vals[f] !== undefined && vals[f] !== "" && vals[f] !== null;
    const take = (f) => { used.add(f); return vals[f]; };
    const tag = (f) => TAGS[f] || "";
    const sleeveLevels = [["Short Sleeve", 0.3, "SS"], ["Elbow Sleeve", 0.56, "ES"], ["3/4 Sleeve", 0.78, "¾S"], ["Full Sleeve", 1.0, "FS"]];
    const hasSleeves = shape.kind === "top" && (sleeveLevels.some(([n]) => has(`${n} – Length`) || has(`${n} – Round`)) || has("Bicep Round"));

    const lenColW = 120, rightColW = 110, sleeveColW = hasSleeves ? 270 : 0;
    const gx = area.x + lenColW;
    // a clear gap between the bodice's value column and the sleeve's own labels
    const gw = Math.min(460, area.w - lenColW - rightColW - sleeveColW - (hasSleeves ? 30 : 0));
    const TOP = 104;                     // room above for the shoulder / back-neck values
    const gy = area.y + TOP;
    const gh = shape.boxH;
    const X = (fx) => gx + fx * gw, Y = (fy) => gy + fy * gh;
    const rightPillX = gx + gw + rightColW / 2 + 10;
    const leftPillX = area.x + 46;
    const right = [], lengths = [];
    const height = TOP + gh + 40;
    const yLimit = gy + gh + 20;

    const acrossLine = (lx, rx, fy, f) => {
      drawDimLine(ctx, X(lx), Y(fy), X(rx), Y(fy));
      right.push({ y: Y(fy), tag: tag(f), value: take(f), fromX: X(rx) + 8, fromY: Y(fy) });
    };

    if (shape.kind === "top") {
      const s = shape;
      const sideX = (fy) => {
        if (fy <= s.chest) return 0.13;
        if (fy <= s.waist) return 0.13 + (fy - s.chest) / (s.waist - s.chest) * 0.04;
        if (s.flare) return 0.17 - (fy - s.waist) / (s.hem - s.waist) * (s.hemHalf - 0.33);
        if (s.hip && fy <= s.hip) return 0.17 - (fy - s.waist) / (s.hip - s.waist) * 0.04;
        return 0.5 - s.hemHalf;
      };
      strokeOutline(ctx, () => {
        ctx.moveTo(X(0.36), Y(0));
        ctx.lineTo(X(0.06), Y(0.07));
        ctx.quadraticCurveTo(X(0.17), Y((0.07 + s.chest) / 2), X(0.13), Y(s.chest));
        ctx.lineTo(X(0.17), Y(s.waist));
        if (s.flare) ctx.quadraticCurveTo(X(0.08), Y((s.waist + s.hem) / 2), X(0.5 - s.hemHalf), Y(s.hem));
        else { if (s.hip) ctx.lineTo(X(0.13), Y(s.hip)); ctx.lineTo(X(0.5 - s.hemHalf), Y(s.hem)); }
        ctx.lineTo(X(0.5 + s.hemHalf), Y(s.hem));
        if (s.flare) ctx.quadraticCurveTo(X(0.92), Y((s.waist + s.hem) / 2), X(0.83), Y(s.waist));
        else { if (s.hip) ctx.lineTo(X(0.87), Y(s.hip)); ctx.lineTo(X(0.83), Y(s.waist)); }
        ctx.lineTo(X(0.87), Y(s.chest));
        ctx.quadraticCurveTo(X(0.83), Y((0.07 + s.chest) / 2), X(0.94), Y(0.07));
        ctx.lineTo(X(0.64), Y(0));
        ctx.lineTo(X(0.5), Y(s.neck));
        ctx.closePath();
      });
      if (s.flare) { ctx.save(); ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(0.17), Y(s.waist)); ctx.lineTo(X(0.83), Y(s.waist)); ctx.stroke(); ctx.restore(); }
      // Shoulder across the top; back neck above-right
      if (has("Shoulder")) { drawDimLine(ctx, X(0.06), Y(0) - 20, X(0.94), Y(0) - 20); drawValuePill(ctx, X(0.24), Y(0) - 62, "SH", take("Shoulder")); }
      if (has("Back Neck Depth")) drawValuePill(ctx, X(0.76), Y(0) - 62, "BN", take("Back Neck Depth"));
      // Front neck inside the V
      if (has("Front Neck Depth")) {
        drawDimLine(ctx, X(0.5), Y(0.01), X(0.5), Y(s.neck) - 4);
        drawLeader(ctx, X(0.5) + 6, Y(s.neck * 0.5), X(0.5) + 34, Y(s.neck * 0.5));
        drawValuePill(ctx, X(0.5) + 72, Y(s.neck * 0.5), "FN", take("Front Neck Depth"));
      }
      // Armhole by the left armhole curve
      const ar = has("Armhole") ? "Armhole" : has("Armhole Round") ? "Armhole Round" : null;
      if (ar) { const ay = (0.07 + s.chest) / 2 + 0.02; drawLeader(ctx, X(0.15), Y(ay), X(0.27), Y(ay)); drawValuePill(ctx, X(0.27) + 40, Y(ay), "AR", take(ar)); }
      // Rounds across (values in the right column)
      [["Upper Chest", s.chest - 0.05], ["Chest", s.chest + 0.02], ["Lower Chest Round", s.chest + 0.09], ["Waist", s.waist], ["Hip", s.hip || Math.min(s.hem - 0.04, s.waist + 0.12)]]
        .forEach(([f, fy]) => { if (has(f)) acrossLine(sideX(fy) + 0.01, 1 - sideX(fy) - 0.01, fy, f); });
      // Lengths at the left
      [["Full Length", 1], ["Full Frock Length", 1], ["3/4 Frock Length", 0.75], ["Short Frock Length", 0.55], ["Asymmetric Length (Frock)", 0.88]]
        .forEach(([f, fb]) => { if (has(f)) lengths.push({ tag: tag(f), value: take(f), fallback: fb }); });
      drawLengths(ctx, lengths, gx - 4, Y(0), s.hem * gh, leftPillX, yLimit);
      drawPillColumn(ctx, right, rightPillX, gy - 10, yLimit);

      // Sleeve drawing on the right: lengths on its left, rounds on its right
      if (hasSleeves) {
        const sw = 96, sx = area.x + area.w - sleeveColW + (sleeveColW - sw) / 2 + 6, sy = gy + 10, sh = Math.min(gh - 10, 440);
        const SX = (fx) => sx + fx * sw, SY = (fy) => sy + fy * sh;
        strokeOutline(ctx, () => {
          ctx.moveTo(SX(0.02), SY(0.1));
          ctx.quadraticCurveTo(SX(0.5), SY(-0.06), SX(0.98), SY(0.1));
          ctx.lineTo(SX(0.78), SY(1)); ctx.lineTo(SX(0.22), SY(1)); ctx.closePath();
        });
        const edge = (fy) => 0.02 + 0.2 * fy;
        const sLeft = [], sRight = [];
        if (has("Bicep Round")) {
          const fy = 0.17;
          drawDimLine(ctx, SX(edge(fy)) + 4, SY(fy), SX(1 - edge(fy)) - 4, SY(fy));
          sRight.push({ y: SY(fy), tag: "BI", value: take("Bicep Round"), fromX: SX(1 - edge(fy)), fromY: SY(fy) });
        }
        sleeveLevels.forEach(([n, fy, t2]) => {
          const Lk = `${n} – Length`, Rk = `${n} – Round`;
          if (!has(Lk) && !has(Rk)) return;
          ctx.save(); ctx.strokeStyle = COLORS.burgundy; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(SX(edge(fy)) - 6, SY(fy)); ctx.lineTo(SX(1 - edge(fy)) + 6, SY(fy)); ctx.stroke(); ctx.restore();
          if (has(Lk)) sLeft.push({ y: SY(fy), tag: t2, value: take(Lk), fromX: SX(edge(fy)) - 6, fromY: SY(fy) });
          if (has(Rk)) sRight.push({ y: SY(fy), tag: `${t2} ○`, value: take(Rk), fromX: SX(1 - edge(fy)) + 6, fromY: SY(fy) });
        });
        drawPillColumn(ctx, sLeft, sx - 56, sy, yLimit);
        drawPillColumn(ctx, sRight, sx + sw + 56, sy, yLimit);
      }
      return { used, height };
    }

    if (shape.kind === "pant") {
      strokeOutline(ctx, () => {
        ctx.moveTo(X(0.04), Y(0)); ctx.lineTo(X(0.96), Y(0));
        ctx.lineTo(X(1.0), Y(0.22)); ctx.lineTo(X(0.9), Y(1)); ctx.lineTo(X(0.58), Y(1));
        ctx.lineTo(X(0.5), Y(0.34)); ctx.lineTo(X(0.42), Y(1)); ctx.lineTo(X(0.1), Y(1));
        ctx.lineTo(X(0), Y(0.22)); ctx.closePath();
      });
      ctx.save(); ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(0.03), Y(0.06)); ctx.lineTo(X(0.97), Y(0.06)); ctx.stroke(); ctx.restore();
      const outer = (fy) => fy <= 0.22 ? 0.04 - fy * 0.18 : (fy - 0.22) / 0.78 * 0.1;
      const inner = (fy) => fy <= 0.34 ? 0.5 : 0.5 - (fy - 0.34) / 0.66 * 0.08;
      [["Waist", 0.03, true], ["Hip", 0.2, true], ["Thigh Round", 0.4], ["Knee Round", 0.64], ["Ankle Round", 0.88], ["Feet Round", 0.97]]
        .forEach(([f, fy, full]) => { if (has(f)) acrossLine(outer(fy) + 0.015, full ? 1 - outer(fy) - 0.015 : inner(fy) - 0.015, fy, f); });
      [["Pant Full Length", 1], ["Salwar Pant Length", 1], ["Ankle Pant Length", 0.94], ["Churidar Pant Length", 1]]
        .forEach(([f, fb]) => { if (has(f)) lengths.push({ tag: tag(f), value: take(f), fallback: fb }); });
      drawLengths(ctx, lengths, gx - 4, Y(0), gh, leftPillX, yLimit);
      drawPillColumn(ctx, right, rightPillX, gy - 10, yLimit);
      return { used, height };
    }

    // Skirt (Lehenga)
    strokeOutline(ctx, () => {
      ctx.moveTo(X(0.32), Y(0)); ctx.lineTo(X(0.68), Y(0));
      ctx.quadraticCurveTo(X(0.86), Y(0.5), X(1.0), Y(1)); ctx.lineTo(X(0), Y(1));
      ctx.quadraticCurveTo(X(0.14), Y(0.5), X(0.32), Y(0)); ctx.closePath();
    });
    ctx.save(); ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(0.31), Y(0.06)); ctx.lineTo(X(0.69), Y(0.06)); ctx.stroke(); ctx.restore();
    if (has("Waist Round")) acrossLine(0.33, 0.67, 0.03, "Waist Round");
    [["Lehenga Full Length", 1], ["Lehenga 3/4 Length", 0.75], ["Lehenga Short Length", 0.5], ["Asymmetric Length (Lehenga)", 0.88]]
      .forEach(([f, fb]) => { if (has(f)) lengths.push({ tag: tag(f), value: take(f), fallback: fb }); });
    drawLengths(ctx, lengths, gx + gw * 0.1, Y(0), gh, leftPillX, yLimit);
    drawPillColumn(ctx, right, rightPillX, gy - 10, yLimit);
    return { used, height };
  }

  function drawDiagramPlacard(d, showName) {
    const shape = DIAGRAM_SHAPE[d.type];
    if (!shape) return drawPlacard(d, showName); // no outline for this garment: list card
    const innerW = W - PAD * 2;
    const vals = Object.fromEntries(d.raw);
    // First pass on a scratch canvas to learn which values the drawing places and its height
    const scratch = document.createElement("canvas"); scratch.width = W; scratch.height = 2000;
    const probe = drawGarmentDiagram(scratch.getContext("2d"), d.type, vals, { x: PAD, y: 0, w: innerW });
    const others = d.raw.filter(([k]) => !probe.used.has(k));
    const COLS = 3, GAP = 14, TILE_H = 78;
    const tileW = (innerW - GAP * (COLS - 1)) / COLS;
    const rowsN = Math.ceil(others.length / COLS);
    const OTHERS = others.length ? 56 + rowsN * TILE_H + (rowsN - 1) * GAP + 10 : 0;
    const HEADER = 170, IDENT = showName && d.clientName ? 150 : 96, FOOTER = 170;
    const H = HEADER + 48 + IDENT + probe.height + OTHERS + FOOTER;

    const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d"); ctx.textBaseline = "middle";
    ctx.fillStyle = COLORS.paper; ctx.fillRect(0, 0, W, H);
    // Header
    const grad = ctx.createLinearGradient(0, 0, W, HEADER);
    grad.addColorStop(0, COLORS.plum); grad.addColorStop(1, COLORS.burgundy);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, HEADER);
    ctx.fillStyle = "#fff"; ctx.font = font(800, 44); ctx.fillText(fitText(ctx, t("brandName"), innerW), PAD, 70);
    ctx.globalAlpha = 0.85; ctx.font = font(600, 28); ctx.fillText(t("placardTitle").toUpperCase(), PAD, 122); ctx.globalAlpha = 1;
    // Client + garment
    let y = HEADER + 48;
    if (showName && d.clientName) {
      ctx.fillStyle = COLORS.muted; ctx.font = font(600, 26); ctx.fillText(t("placardClient"), PAD, y + 14);
      ctx.fillStyle = COLORS.ink; ctx.font = font(800, 50);
      ctx.fillText(fitText(ctx, d.clientName + (d.nickname ? `  (${d.nickname})` : ""), innerW), PAD, y + 62);
      y += 112;
    }
    ctx.fillStyle = COLORS.burgundy; ctx.font = font(800, showName && d.clientName ? 38 : 50);
    ctx.fillText(fitText(ctx, `${d.garment}  ·  ${d.unitName}`, innerW), PAD, y + (showName && d.clientName ? 20 : 40));
    y = HEADER + 48 + IDENT;
    // The drawing
    drawGarmentDiagram(ctx, d.type, vals, { x: PAD, y, w: innerW });
    y += probe.height;
    // Everything else, as small tiles
    if (others.length) {
      ctx.fillStyle = "#7a5a1c"; ctx.font = font(800, 24); ctx.textAlign = "left";
      ctx.fillText(t("secOther").toUpperCase(), PAD, y + 22);
      y += 56;
      others.forEach(([k, v], i) => {
        const col = i % COLS, row = Math.floor(i / COLS);
        const x = PAD + col * (tileW + GAP), ty = y + row * (TILE_H + GAP);
        ctx.fillStyle = "#fff"; roundRect(ctx, x, ty, tileW, TILE_H, 14); ctx.fill();
        ctx.strokeStyle = COLORS.tileBorder; ctx.lineWidth = 1.5; roundRect(ctx, x, ty, tileW, TILE_H, 14); ctx.stroke();
        ctx.fillStyle = "#4a3d42"; ctx.font = font(600, 21); ctx.textAlign = "left";
        ctx.fillText(fitText(ctx, fieldLabel(k), tileW - 28), x + 14, ty + 24);
        ctx.fillStyle = COLORS.burgundy; ctx.font = font(800, 30);
        ctx.fillText(typeof v === "number" ? frac(v) : String(v), x + 14, ty + 54);
      });
      y += rowsN * TILE_H + (rowsN - 1) * GAP + 10;
    }
    // Footer: timestamps
    y += 44;
    ctx.strokeStyle = COLORS.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(PAD, y); ctx.lineTo(W - PAD, y); ctx.stroke();
    ctx.textAlign = "left"; ctx.font = font(600, 27); ctx.fillStyle = COLORS.muted;
    ctx.fillText(`${t("placardUpdated")}:`, PAD, y + 44); ctx.fillText(`${t("placardCreated")}:`, PAD, y + 92);
    ctx.textAlign = "right"; ctx.fillStyle = COLORS.ink; ctx.font = font(800, 28);
    ctx.fillText(formatDateTime(d.updatedAt), W - PAD, y + 44); ctx.fillText(formatDateTime(d.createdAt), W - PAD, y + 92);
    ctx.textAlign = "left";
    return frameCard(canvas);
  }

  // ---------- multi-garment pop-up ----------
  // One card per garment (a single tall image would be shrunk by WhatsApp until unreadable).
  // All selected cards are sent together.
  const state = { customerId: null, cust: null, records: [], selected: new Set(), cache: new Map(), urls: [], style: "list" };

  async function loadClientRecords(customerId) {
    const cust = await db.customers.get(customerId);
    const recs = (await getAllRecordsForCustomer(customerId))
      .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
    return { cust, recs };
  }

  function toPlacardData(rec, cust) {
    const isCustom = Boolean(rec.isCustomRecord || rec.garmentType === "Custom");
    const m = isCustom
      ? { garmentType: "Custom", values: parseMeasurementMap(rec.fields || rec.values), unit: rec.unit, notes: rec.notes, customTitle: rec.customTitle || rec.title }
      : { ...rec, values: parseMeasurementMap(rec.values) };
    const unit = rec.unit || "in";
    return {
      recordId: rec.id, isCustom,
      type: isCustom ? "Custom" : rec.garmentType,
      raw: orderedMeasurementEntries(m), // [field key, value] for placing values on the diagram
      clientName: cust ? `${cust.firstName || ""} ${cust.lastName || ""}`.trim() : "",
      nickname: cust?.preferredName || "",
      garment: isCustom ? (rec.customTitle || rec.title || garmentName("Custom")) : garmentName(rec.garmentType),
      unit,
      unitName: unit === "cm" ? (currentLang === "te" ? "సెంటీమీటర్లు" : "centimetres") : (currentLang === "te" ? "అంగుళాలు" : "inches"),
      rows: orderedMeasurementEntries(m).map(([k, v]) => [fieldLabel(k), typeof v === "number" ? `${v} ${unit}` : String(v)]),
      notes: rec.notes || "",
      updatedAt: rec.updatedAt || rec.createdAt,
      createdAt: new Date().toISOString()
    };
  }

  const showNameOn = () => document.getElementById("placardShowName")?.checked !== false;
  const selectedRecords = () => state.records.filter(r => state.selected.has(r.id));

  // Draw (or reuse) the card for one record.
  async function cardFor(rec, showName) {
    const key = `${rec.id}|${showName ? 1 : 0}|${currentLang}|${state.style}`;
    if (state.cache.has(key)) return state.cache.get(key);
    const d = toPlacardData(rec, state.cust);
    // Diagram style: garment outline with the values at their places (list when there's no outline)
    const canvas = state.style === "diagram" ? drawDiagramPlacard(d, showName) : drawPlacard(d, showName);
    const blob = await new Promise(res => canvas.toBlob(res, "image/png"));
    const url = URL.createObjectURL(blob);
    state.urls.push(url);
    const card = { d, blob, url, file: new File([blob], fileName(d), { type: "image/png" }), text: placardText(d, showName) };
    state.cache.set(key, card);
    return card;
  }
  async function selectedCards() {
    const showName = showNameOn();
    return Promise.all(selectedRecords().map(r => cardFor(r, showName)));
  }

  function setStatus(msg, isError = false) {
    const el = document.getElementById("placardStatus");
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle("is-error", isError);
  }

  const canShareFilesNow = (files) => {
    try { return !!(navigator.canShare && navigator.canShare({ files })); } catch { return false; }
  };
  const canShareAnyFiles = canShareFilesNow([new File([""], "x.png", { type: "image/png" })]);
  const canCopy = !!(window.isSecureContext && navigator.clipboard?.write && window.ClipboardItem);
  const isTouch = () => window.matchMedia("(pointer: coarse)").matches;
  let useShareSheet = false;

  async function refreshPreview() {
    if (document.fonts?.ready) await document.fonts.ready; // the app's fonts on the card
    const n = state.selected.size;
    const preview = document.getElementById("placardPreview");
    if (!preview) return;
    preview.classList.toggle("is-multi", n > 1);
    if (!n) {
      preview.innerHTML = `<p class="placard-empty">${escapeHtml(t("placardNeedOne"))}</p>`;
    } else {
      const cards = await selectedCards();
      preview.innerHTML = cards.map(c => `<figure class="placard-item"><img src="${c.url}" alt="${escapeHtml(c.d.garment)}" /><figcaption>${escapeHtml(c.d.garment)}</figcaption></figure>`).join("");
    }
    // Buttons that depend on how many cards are selected
    const copyBtn = document.getElementById("placardCopyBtn");
    if (copyBtn) copyBtn.hidden = n !== 1; // copying works for one picture at a time
    ["placardSendBtn", "placardDownloadBtn"].forEach(id => { const b = document.getElementById(id); if (b) b.disabled = n === 0; });
    const hint = document.getElementById("placardHintText");
    if (hint) {
      const key = useShareSheet ? "placardHintShare"
        : (canCopy && n === 1) ? "placardHintCopy" : "placardHintDownload";
      hint.textContent = t(key + (n > 1 ? "Multi" : ""), { n });
    }
    const countEl = document.getElementById("placardCount");
    if (countEl) countEl.textContent = n > 1 ? t("placardCountLabel", { n }) : "";
    setStatus("");
  }

  function downloadCards(cards) {
    cards.forEach((c, i) => setTimeout(() => {
      const a = document.createElement("a");
      a.href = c.url; a.download = c.file.name;
      document.body.appendChild(a); a.click(); a.remove();
    }, i * 350)); // spaced out so browsers accept several downloads
  }

  async function shareFiles(cards) {
    const files = cards.map(c => c.file);
    if (!canShareFilesNow(files)) return false;
    try {
      // Caption that travels with the picture(s) into the chat, so a worker sees at a glance
      // which client and garments the card is for (e.g. "Frock — Lakshmi Chava").
      const garments = cards.map(c => c.d.garment).join(", ");
      const who = showNameOn() && cards[0]?.d.clientName ? ` — ${cards[0].d.clientName}` : "";
      const payload = { files, title: cards.length > 1 ? t("placardTitleMulti") : t("placardTitle"), text: `${garments}${who}` };
      // A few apps refuse files together with text; retry with just the pictures.
      try { await navigator.share(payload); }
      catch (err) {
        if (err?.name === "AbortError") throw err;
        await navigator.share({ files, title: payload.title });
      }
      setStatus(cards.length > 1 ? t("placardSharedMulti", { n: cards.length }) : t("placardShared"));
    } catch (err) {
      if (err?.name !== "AbortError") setStatus(err?.message || String(err), true);
    }
    return true;
  }

  // Opens the pop-up for a client. preselect: record ids to tick (default: all garments).
  window.openClientPlacards = async function (customerId, preselect = null, onBack = null) {
    const { cust, recs } = await loadClientRecords(customerId);
    const withValues = recs.filter(r => orderedMeasurementEntries(r.isCustomRecord || r.garmentType === "Custom"
      ? { garmentType: "Custom", values: parseMeasurementMap(r.fields || r.values) } : r).length > 0);
    if (!cust || !withValues.length) return;
    state.urls.forEach(u => URL.revokeObjectURL(u));
    Object.assign(state, { customerId, cust, records: withValues, cache: new Map(), urls: [] });
    state.selected = new Set((preselect && preselect.length ? preselect : withValues.map(r => r.id)).filter(id => withValues.some(r => r.id === id)));
    const name = `${cust.firstName || ""} ${cust.lastName || ""}`.trim();
    // Phones/tablets: one "Send…" button = the share menu (the only way a web app can attach a
    // picture; pick WhatsApp there). Computers: one "Send on WhatsApp" = WhatsApp Web.
    useShareSheet = isTouch() && canShareAnyFiles;
    const shareIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
    const waIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>';

    openEditEntityModal({
      badgeText: t("placardTitleMulti"),
      title: name,
      subtitle: t("placardSub"),
      bodyHtml: `
        <div class="placard-view">
          ${withValues.length > 1 ? `
          <div class="placard-pick">
            <span class="placard-pick-label">${escapeHtml(t("placardChooseGarments"))} <span id="placardCount" class="placard-count"></span></span>
            <div class="placard-chips" role="group" aria-label="${escapeHtml(t("placardChooseGarments"))}">
              ${withValues.map(r => {
                const label = (r.isCustomRecord || r.garmentType === "Custom") ? (r.customTitle || garmentName("Custom")) : garmentName(r.garmentType);
                return `<button type="button" class="share-chip" data-rec="${r.id}" aria-pressed="${state.selected.has(r.id)}">${escapeHtml(label)}</button>`;
              }).join("")}
            </div>
          </div>` : ""}
          <div class="placard-preview" id="placardPreview"></div>
          <div class="placard-options-row">
            <div class="placard-style" role="group" aria-label="${escapeHtml(t("placardStyle"))}">
              <span class="placard-style-label">${escapeHtml(t("placardStyle"))}</span>
              <button type="button" class="placard-style-btn" data-style="list" aria-pressed="${state.style === "list"}">${escapeHtml(t("placardStyleList"))}</button>
              <button type="button" class="placard-style-btn" data-style="diagram" aria-pressed="${state.style === "diagram"}">${escapeHtml(t("placardStyleDiagram"))}</button>
            </div>
            <label class="placard-option">
              <input type="checkbox" id="placardShowName" checked />
              <span>${escapeHtml(t("placardShowName"))}</span>
            </label>
          </div>
          <p class="placard-status" id="placardStatus" role="status" aria-live="polite"></p>
          <div class="modal-actions placard-actions">
            <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(onBack ? tx("← Back") : t("btnClose"))}</button>
            <button type="button" class="icon-btn" id="placardDownloadBtn">${escapeHtml(t("btnDownloadImage"))}</button>
            ${!useShareSheet && canCopy ? `<button type="button" class="icon-btn" id="placardCopyBtn">${escapeHtml(t("btnCopyImage"))}</button>` : ""}
            ${useShareSheet
              ? `<button type="button" class="btn-couture placard-send-btn is-share" id="placardSendBtn">${shareIcon} ${escapeHtml(t("btnSendCards"))}</button>`
              : `<button type="button" class="btn-couture placard-send-btn" id="placardSendBtn">${waIcon} ${escapeHtml(t("btnSendWhatsApp"))}</button>`}
          </div>
          <p class="placard-hint"><span id="placardHintText"></span>
            <button type="button" class="placard-text-link" id="placardWaBtn">${escapeHtml(t("btnWhatsAppText"))}</button></p>
        </div>`
    });
    if (onBack) setEditModalBack(onBack);

    document.querySelectorAll(".placard-chips .share-chip").forEach(chip => chip.addEventListener("click", () => {
      const id = chip.dataset.rec;
      if (state.selected.has(id)) state.selected.delete(id); else state.selected.add(id);
      chip.setAttribute("aria-pressed", String(state.selected.has(id)));
      refreshPreview();
    }));
    document.getElementById("placardShowName")?.addEventListener("change", refreshPreview);
    document.querySelectorAll(".placard-style-btn").forEach(btn => btn.addEventListener("click", () => {
      state.style = btn.dataset.style;
      document.querySelectorAll(".placard-style-btn").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
      refreshPreview();
    }));

    // Send on WhatsApp: the pictures themselves.
    document.getElementById("placardSendBtn")?.addEventListener("click", async () => {
      const cards = await selectedCards();
      if (!cards.length) return;
      // Phones/tablets: the share menu with the pictures (tap WhatsApp there).
      if (useShareSheet && await shareFiles(cards)) return;
      // Computers: WhatsApp Web. One card is copied, ready to paste; several are saved to attach.
      if (canCopy && cards.length === 1) {
        try {
          await navigator.clipboard.write([new ClipboardItem({ "image/png": cards[0].blob })]);
          window.open("https://web.whatsapp.com/", "_blank", "noopener");
          setStatus(t("placardCopiedWeb"));
          return;
        } catch { /* fall through */ }
      }
      await window.saveImagesIndividually(cards.map(c => ({ name: c.file.name, blob: c.blob })));
      window.open("https://web.whatsapp.com/", "_blank", "noopener");
      setStatus(cards.length > 1 ? t("placardDownloadedMulti", { n: cards.length }) : t("placardDownloaded"));
    });
    document.getElementById("placardCopyBtn")?.addEventListener("click", async () => {
      const cards = await selectedCards();
      if (cards.length !== 1) return;
      try {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": cards[0].blob })]);
        setStatus(t("placardCopied"));
      } catch { setStatus(t("placardCopyFailed"), true); }
    });
    document.getElementById("placardDownloadBtn")?.addEventListener("click", async () => {
      const cards = await selectedCards();
      if (!cards.length) return;
      if (cards.length === 1) { downloadCards(cards); setStatus(t("placardDownloaded")); return; }
      const how = await window.saveImagesIndividually(cards.map(c => ({ name: c.file.name, blob: c.blob })));
      if (how === "shared") setStatus(t("placardSharedMulti", { n: cards.length }));
      else if (how === "downloaded") setStatus(t("placardDownloadedMulti", { n: cards.length }));
    });
    document.getElementById("placardWaBtn")?.addEventListener("click", async () => {
      const cards = await selectedCards();
      if (!cards.length) return;
      const text = cards.map(c => c.text).join("\n\n————————\n\n");
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    });

    await refreshPreview();
  };

  // From one garment's pop-up: same window, that garment ticked, the client's others one tap away.
  window.openPlacard = async function (recordId, isCustom, fromProfileId = null) {
    let rec = isCustom ? await db.customMeasurements.get(recordId) : await db.measurements.get(recordId);
    if (!rec && !isCustom) { rec = await db.customMeasurements.get(recordId); isCustom = Boolean(rec); }
    if (!rec) return;
    await window.openClientPlacards(rec.customerId, [recordId], () => openGarmentView(recordId, isCustom, fromProfileId));
  };
})();
