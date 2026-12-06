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
  // Cards are drawn at twice their layout size (2160px wide instead of 1080), so they stay sharp
  // on high-resolution screens and when zoomed in. All layout numbers stay in 1x units.
  const RES = 2;
  function hiResCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = Math.round(w * RES); c.height = Math.round(h * RES);
    c.getContext("2d").scale(RES, RES); // later getContext("2d") calls return this same, scaled context
    return c;
  }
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
    const cw = card.width / RES, ch = card.height / RES; // the card's layout size
    const ow = cw + MARGIN * 2, oh = ch + MARGIN * 2;
    const out = hiResCanvas(ow, oh);
    const ctx = out.getContext("2d");
    const bg = ctx.createLinearGradient(0, 0, ow, oh);
    bg.addColorStop(0, "#EEE9E3"); bg.addColorStop(1, "#E3DCD4");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, ow, oh);
    // Soft shadow under the card
    ctx.save();
    ctx.shadowColor = "rgba(60, 30, 40, 0.22)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 12;
    ctx.fillStyle = COLORS.paper; roundRect(ctx, MARGIN, MARGIN, cw, ch, RADIUS); ctx.fill();
    ctx.restore();
    // The card itself, clipped to the rounded shape
    ctx.save();
    roundRect(ctx, MARGIN, MARGIN, cw, ch, RADIUS); ctx.clip();
    ctx.drawImage(card, MARGIN, MARGIN, cw, ch);
    ctx.restore();
    ctx.strokeStyle = "rgba(124, 35, 61, 0.12)"; ctx.lineWidth = 2;
    roundRect(ctx, MARGIN + 1, MARGIN + 1, cw - 2, ch - 2, RADIUS - 1); ctx.stroke();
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
    const GAP = 20, TILE_H = 92;
    const HEADER = 170;
    // Same height with or without the client's name, so turning the name on/off never resizes the card
    const IDENT = 150;
    const FOOTER = 170;
    // The card gets wider (more columns) as it fills up, so it never ends up much taller than wide:
    // WhatsApp shrinks long pictures until the long side is ~1600px, which blurs tall cards.
    const layoutFor = (cols) => {
      const cw = { 2: W, 3: 1440, 4: 1880 }[cols];
      const innerW = cw - PAD * 2;
      measure.font = font(500, 30);
      const noteLines = d.notes ? wrapLines(measure, d.notes, innerW - 56, 8) : [];
      const rowCount = Math.ceil(d.rows.length / cols);
      const GRID = rowCount * TILE_H + Math.max(0, rowCount - 1) * GAP;
      const NOTES = noteLines.length ? 40 + 58 + noteLines.length * 44 + 28 : 0;
      return { cols, cw, innerW, noteLines, GRID, H: HEADER + 48 + IDENT + 28 + GRID + NOTES + FOOTER };
    };
    const lay = [2, 3, 4].map(layoutFor).find(l => l.H <= l.cw * 1.3) || layoutFor(4);
    const { cols: COLS, cw: CW, innerW, noteLines, GRID, H } = lay;
    const tileW = (innerW - GAP * (COLS - 1)) / COLS;

    const canvas = hiResCanvas(CW, H);
    const ctx = canvas.getContext("2d");
    ctx.textBaseline = "middle";

    // Paper
    ctx.fillStyle = COLORS.paper; ctx.fillRect(0, 0, CW, H);

    // Header band
    const grad = ctx.createLinearGradient(0, 0, CW, HEADER);
    grad.addColorStop(0, COLORS.plum); grad.addColorStop(1, COLORS.burgundy);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, CW, HEADER);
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
    ctx.fillText(fitText(ctx, garmentLine, innerW), PAD, y + (showName && d.clientName ? 20 : 75));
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
    ctx.beginPath(); ctx.moveTo(PAD, y); ctx.lineTo(CW - PAD, y); ctx.stroke();
    ctx.font = font(600, 27); ctx.fillStyle = COLORS.muted;
    ctx.fillText(`${L.updated}:`, PAD, y + 44);
    ctx.fillText(`${L.created}:`, PAD, y + 92);
    ctx.textAlign = "right"; ctx.fillStyle = COLORS.ink; ctx.font = font(800, 28);
    ctx.fillText(formatDateTime(d.updatedAt), CW - PAD, y + 44);
    ctx.fillText(formatDateTime(d.createdAt), CW - PAD, y + 92);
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
    const touch = window.matchMedia("(pointer: coarse)").matches
      && !(typeof isIPadDevice === "function" && isIPadDevice()); // iPad: no share menu (see isIPadDevice)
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
  // DIAGRAM CARD — a fixed technical drawing for each garment (the boutique's own sketches),
  // with every measurement's value written in its own fixed place. The drawing never changes
  // with the numbers: tailors learn where each value sits. Sleeves get the shared sleeve
  // drawing; front dot shape, collar and neck depths get small drawings underneath.
  // Values with no place on the drawing are listed as tiles at the bottom.
  // =====================================================================================
  const TEMPLATE_OF = {
    Blouse: "bodice", CropTop: "bodice",
    Tops: "long", Dress: "long", Kurta: "kurta",
    Frock: "frock", Pant: "pant", Pancha: "pant", Lehanga: "lehenga"
  };
  window.garmentHasDiagram = (type) => Boolean(TEMPLATE_OF[type]);

  // 14.5 → "14½" (how tailors write it)
  const frac = (v) => {
    const n = typeof v === "number" ? v : Number(v);
    if (v === "" || v === null || v === undefined || !Number.isFinite(n)) return String(v ?? "");
    const whole = Math.floor(n), r = Math.round((n - whole) * 100) / 100;
    const glyph = { 0.25: "¼", 0.5: "½", 0.75: "¾" }[r];
    if (r === 0) return String(whole);
    return glyph ? `${whole || ""}${glyph}` : String(n);
  };

  // Short names printed on the drawing (the position carries the rest of the meaning)
  const SHORT = {
    en: {
      "Full Length": "Full length", "Shoulder": "Shoulder", "Chest": "Chest", "Upper Chest": "Upper chest",
      "Lower Chest Round": "Lower chest", "Waist": "Waist", "Waist Round": "Waist", "Hip": "Hip",
      "Armhole": "Armhole", "Armhole Round": "Armhole", "Front Neck Depth": "Front neck", "Back Neck Depth": "Back neck",
      "Collar Neck": "Collar neck", "Half Collar": "Half collar", "Full Collar": "Full collar",
      "Front Dot Shape – 1": "Dot 1", "Front Dot Shape – 2": "Dot 2", "Slit Length": "Slit", "Gear Loose": "Gear loose",
      "Yoke Length": "Yoke", "Full Frock Length": "Full", "3/4 Frock Length": "3/4", "Short Frock Length": "Short",
      "Asymmetric Length (Frock)": "Asymmetric", "Lehenga Full Length": "Full", "Lehenga 3/4 Length": "3/4",
      "Lehenga Short Length": "Short", "Asymmetric Length (Lehenga)": "Asymmetric", "Waist Belt Width": "Belt width",
      "Salwar Pant Length": "Salwar", "Ankle Pant Length": "Ankle pant", "Churidar Pant Length": "Churidar",
      "Pant Full Length": "Full length", "Thigh Round": "Thigh", "Knee Round": "Knee", "Ankle Round": "Ankle", "Feet Round": "Feet",
      "Bicep Round": "Bicep", "Short Sleeve – Length": "Short", "Elbow Sleeve – Length": "Elbow", "3/4 Sleeve – Length": "3/4",
      "Full Sleeve – Length": "Full", "Short Sleeve – Round": "Short round", "Elbow Sleeve – Round": "Elbow round",
      "3/4 Sleeve – Round": "3/4 round", "Full Sleeve – Round": "Full round",
      _collar: "COLLAR", _neck: "NECK DEPTH"
    },
    te: {
      "Full Length": "పూర్తి పొడవు", "Shoulder": "భుజం", "Chest": "ఛాతీ", "Upper Chest": "పై ఛాతీ",
      "Lower Chest Round": "కింది ఛాతీ", "Waist": "నడుము", "Waist Round": "నడుము", "Hip": "తుంటి",
      "Armhole": "చంక", "Armhole Round": "చంక", "Front Neck Depth": "ముందు మెడ", "Back Neck Depth": "వెనుక మెడ",
      "Collar Neck": "కాలర్ మెడ", "Half Collar": "హాఫ్ కాలర్", "Full Collar": "ఫుల్ కాలర్",
      "Front Dot Shape – 1": "డాట్ 1", "Front Dot Shape – 2": "డాట్ 2", "Slit Length": "స్లిట్", "Gear Loose": "గేర్ లూజ్",
      "Yoke Length": "యోక్", "Full Frock Length": "పూర్తి", "3/4 Frock Length": "3/4", "Short Frock Length": "పొట్టి",
      "Asymmetric Length (Frock)": "అసిమెట్రిక్", "Lehenga Full Length": "పూర్తి", "Lehenga 3/4 Length": "3/4",
      "Lehenga Short Length": "పొట్టి", "Asymmetric Length (Lehenga)": "అసిమెట్రిక్", "Waist Belt Width": "బెల్ట్ వెడల్పు",
      "Salwar Pant Length": "సల్వార్", "Ankle Pant Length": "యాంకిల్ ప్యాంట్", "Churidar Pant Length": "చూడీదార్",
      "Pant Full Length": "పూర్తి పొడవు", "Thigh Round": "తొడ", "Knee Round": "మోకాలు", "Ankle Round": "యాంకిల్", "Feet Round": "పాదం",
      "Bicep Round": "బైసెప్", "Short Sleeve – Length": "పొట్టి", "Elbow Sleeve – Length": "మోచేయి", "3/4 Sleeve – Length": "3/4",
      "Full Sleeve – Length": "పూర్తి", "Short Sleeve – Round": "పొట్టి చుట్టు", "Elbow Sleeve – Round": "మోచేయి చుట్టు",
      "3/4 Sleeve – Round": "3/4 చుట్టు", "Full Sleeve – Round": "పూర్తి చుట్టు",
      _collar: "కాలర్", _neck: "మెడ లోతు"
    }
  };
  const shortLabel = (k) => (SHORT[currentLang] || SHORT.en)[k] || SHORT.en[k] || fieldLabel(k);

  function drawDimLine(ctx, x1, y1, x2, y2) {
    ctx.save();
    ctx.strokeStyle = COLORS.burgundy; ctx.lineWidth = 2.5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    const head = (x, y, ang) => {
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.lineTo(x - 13 * Math.cos(ang - 0.42), y - 13 * Math.sin(ang - 0.42));
      ctx.moveTo(x, y);
      ctx.lineTo(x - 13 * Math.cos(ang + 0.42), y - 13 * Math.sin(ang + 0.42));
      ctx.stroke();
    };
    const ang = Math.atan2(y2 - y1, x2 - x1);
    head(x2, y2, ang); head(x1, y1, ang + Math.PI);
    ctx.restore();
  }

  // ---------------------------------------------------------------------------------------
  // Drawing kit: everything in a template is placed in its own coordinates (x across from
  // the left of the area, y down from the template's top) and only the measurements that are
  // on this garment's sheet are drawn. A value chip is a short name over the big number;
  // a sheet field that wasn't measured shows "—" so the spot stays recognisable.
  // ---------------------------------------------------------------------------------------
  const CHIP_H = 60;
  function makeKit(ctx, ox, oy, vals, fields, used) {
    const X = (x) => ox + x, Y = (y) => oy + y;
    const on = (f) => fields.has(f);
    const pick = (...fs) => fs.find(on) || null;
    const has = (f) => vals[f] !== undefined && vals[f] !== "" && vals[f] !== null;
    const path = (pts, close) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); if (close) ctx.closePath(); };
    const kit = {
      X, Y, on, pick,
      // Garment outline: build() makes the path in template coordinates via the helpers given
      garment(build) {
        ctx.save(); ctx.beginPath();
        build({ M: (x, y) => ctx.moveTo(X(x), Y(y)), L: (x, y) => ctx.lineTo(X(x), Y(y)),
          Q: (cx, cy, x, y) => ctx.quadraticCurveTo(X(cx), Y(cy), X(x), Y(y)), Z: () => ctx.closePath() });
        ctx.fillStyle = "#f6ebee"; ctx.fill();
        ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 3.5; ctx.lineJoin = "round"; ctx.stroke();
        ctx.restore();
      },
      // Any filled shape with its own colours (e.g. the hand coming out of the sleeve)
      shape(build, { fill = "#fff", stroke = COLORS.ink, width = 2.5 } = {}) {
        ctx.save(); ctx.beginPath();
        build({ M: (x, y) => ctx.moveTo(X(x), Y(y)), L: (x, y) => ctx.lineTo(X(x), Y(y)),
          Q: (cx, cy, x, y) => ctx.quadraticCurveTo(X(cx), Y(cy), X(x), Y(y)), Z: () => ctx.closePath() });
        ctx.fillStyle = fill; ctx.fill();
        ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineJoin = "round"; ctx.stroke();
        ctx.restore();
      },
      // A thin construction line (seams, slits, hem layers)
      seam(build, dashed = false, color = COLORS.ink, width = 2.5) {
        ctx.save(); ctx.beginPath();
        build({ M: (x, y) => ctx.moveTo(X(x), Y(y)), L: (x, y) => ctx.lineTo(X(x), Y(y)),
          Q: (cx, cy, x, y) => ctx.quadraticCurveTo(X(cx), Y(cy), X(x), Y(y)) });
        ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = "round"; ctx.lineCap = "round";
        if (dashed) ctx.setLineDash([8, 7]);
        ctx.stroke(); ctx.restore();
      },
      // Dashed measuring line across the garment (rounds)
      level(y, x1, x2) {
        ctx.save(); ctx.strokeStyle = COLORS.burgundy; ctx.lineWidth = 2.5; ctx.setLineDash([10, 7]);
        path([[x1, y], [x2, y]]); ctx.stroke(); ctx.restore();
      },
      arrow(x1, y1, x2, y2) { drawDimLine(ctx, X(x1), Y(y1), X(x2), Y(y2)); },
      // Length bar with end ticks, like a tailor's "I"
      bracket(x, y1, y2) {
        ctx.save(); ctx.strokeStyle = COLORS.burgundy; ctx.lineWidth = 2.5; ctx.lineCap = "round";
        path([[x, y1], [x, y2]]); ctx.stroke();
        path([[x - 9, y1], [x + 9, y1]]); ctx.stroke();
        path([[x - 9, y2], [x + 9, y2]]); ctx.stroke();
        ctx.restore();
      },
      // A round: a loop around the part
      loop(cx, cy, rx, ry) {
        ctx.save(); ctx.strokeStyle = COLORS.burgundy; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(X(cx), Y(cy), rx, ry, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      },
      caption(text, x, y) {
        ctx.save(); ctx.fillStyle = COLORS.muted; ctx.font = font(800, 21); ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(text, X(x), Y(y)); ctx.restore();
      },
      // Value chip for field f at (x, y): align "left" = x is the chip's left edge, "right" =
      // its right edge, "center" = its centre. anchor [ax, ay]: the spot a leader points to.
      chip(f, x, y, align, anchor) {
        if (!f || !on(f)) return;
        used.add(f);
        const measured = has(f);
        const label = shortLabel(f), value = measured ? frac(vals[f]) : "—";
        let lsize = 17;
        ctx.font = font(700, lsize);
        while (lsize > 13 && ctx.measureText(label).width > 150) { lsize -= 1; ctx.font = font(700, lsize); }
        const lw = Math.min(150, ctx.measureText(label).width);
        ctx.font = font(800, 30); const vw = ctx.measureText(value).width;
        const w = Math.max(76, lw, vw) + 24, h = CHIP_H;
        const cx = align === "left" ? X(x) + w / 2 : align === "right" ? X(x) - w / 2 : X(x), cy = Y(y);
        if (anchor) {
          const [ax, ay] = [X(anchor[0]), Y(anchor[1])];
          const ex = align === "left" ? cx - w / 2 : align === "right" ? cx + w / 2 : cx;
          const ey = align === "center" ? (ay > cy ? cy + h / 2 : cy - h / 2) : cy;
          ctx.save(); ctx.strokeStyle = "rgba(124,35,61,0.55)"; ctx.lineWidth = 1.6; ctx.setLineDash([3, 4]);
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ex, ey); ctx.stroke();
          ctx.setLineDash([]); ctx.fillStyle = COLORS.burgundy; ctx.beginPath(); ctx.arc(ax, ay, 3.5, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        ctx.save();
        ctx.shadowColor = "rgba(39,39,41,0.10)"; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
        ctx.fillStyle = "#fff"; roundRect(ctx, cx - w / 2, cy - h / 2, w, h, 12); ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = measured ? "rgba(124,35,61,0.30)" : "rgba(124,35,61,0.16)"; ctx.lineWidth = 1.5;
        if (!measured) ctx.setLineDash([4, 4]);
        roundRect(ctx, cx - w / 2, cy - h / 2, w, h, 12); ctx.stroke(); ctx.setLineDash([]);
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillStyle = COLORS.muted; ctx.font = font(700, lsize); ctx.fillText(fitText(ctx, label, 150), cx, cy - 15);
        ctx.fillStyle = measured ? COLORS.burgundy : "#c4b8bb"; ctx.font = font(800, 30); ctx.fillText(value, cx, cy + 11);
        ctx.restore();
      }
    };
    return kit;
  }

  const CX = 436; // centre of the 872-wide drawing area

  // ---- Blouse / crop top: fitted bodice (crop top sketch) ----
  function tplBodice(k, type) {
    const c = CX;
    const side = (y) => y <= 225 ? 141 + (y - 205) * 0.45 : y <= 395 ? 150 - (y - 225) * (15 / 170) : 135 + (y - 395) * (7 / 45);
    k.garment(({ M, L, Q, Z }) => {
      M(c - 58, 110); L(c - 170, 135); Q(c - 128, 175, c - 150, 225); L(c - 135, 395); L(c - 142, 440);
      Q(c, 452, c + 142, 440); L(c + 135, 395); L(c + 150, 225); Q(c + 128, 175, c + 170, 135); L(c + 58, 110);
      L(c, 240); Z();
    });
    if (k.on("Back Neck Depth")) k.seam(({ M, Q }) => { M(c - 58, 110); Q(c - 70, 272, c, 272); Q(c + 70, 272, c + 58, 110); }, true, "rgba(39,39,41,0.45)", 2);
    if (k.on("Shoulder")) { k.arrow(c - 170, 80, c + 170, 80); k.chip("Shoulder", c, 36, "center"); }
    // Left: back neck, front neck, full length
    k.chip("Front Neck Depth", c - 215, 150, "right", [c - 6, 232]);
    k.chip("Back Neck Depth", c - 215, 218, "right", [c - 43, 246]);
    if (k.on("Full Length")) { k.bracket(c - 192, 135, 440); k.chip("Full Length", c - 215, 360, "right", [c - 192, 360]); }
    // Right: armhole, chest levels, waist; hip below the hem
    const ar = k.pick("Armhole", "Armhole Round");
    if (ar) {
      k.seam(({ M, Q }) => { M(c + 170, 135); Q(c + 128, 175, c + 150, 225); }, false, COLORS.burgundy, 5);
      k.chip(ar, c + 215, 150, "left", [c + 146, 178]);
    }
    [["Upper Chest", 215, 216], ["Chest", 275, 282], ["Lower Chest Round", 335, 348]].forEach(([f, y, cy]) => {
      if (!k.on(f)) return; k.level(y, c - side(y) + 6, c + side(y) - 6); k.chip(f, c + 215, cy, "left", [c + side(y) - 4, y]);
    });
    const w = k.pick("Waist", "Waist Round");
    if (w) { k.level(395, c - side(395) + 6, c + side(395) - 6); k.chip(w, c + 215, 414, "left", [c + side(395) - 4, 395]); }
    if (k.on("Hip")) { k.level(478, c - 172, c + 172); k.chip("Hip", c + 215, 480, "left", [c + 172, 478]); }
    return k.on("Hip") ? 520 : 470;
  }

  // ---- Tops / dress: long top with a side slit (tops sketch) ----
  function tplLong(k, type) {
    const c = CX;
    const side = (y) => y <= 225 ? 141 + (y - 205) * 0.45 : y <= 400 ? 150 - (y - 225) * (12 / 175) : y <= 510 ? 138 + (y - 400) * (14 / 110) : 152 + (y - 510) * (28 / 330);
    k.garment(({ M, L, Q, Z }) => {
      M(c - 58, 110); L(c - 170, 135); Q(c - 128, 175, c - 150, 225); L(c - 138, 400); L(c - 152, 510); L(c - 180, 840);
      L(c + 180, 840); L(c + 165, 560); L(c + 152, 510); L(c + 138, 400); L(c + 150, 225); Q(c + 128, 175, c + 170, 135); L(c + 58, 110);
      L(c, 230); Z();
    });
    // side slit on the right
    k.seam(({ M, L }) => { M(c + 165, 560); L(c + 148, 840); });
    if (k.on("Back Neck Depth")) k.seam(({ M, Q }) => { M(c - 58, 110); Q(c - 70, 272, c, 272); Q(c + 70, 272, c + 58, 110); }, true, "rgba(39,39,41,0.4)", 2);
    if (k.on("Shoulder")) { k.arrow(c - 170, 80, c + 170, 80); k.chip("Shoulder", c, 36, "center"); }
    // Left: armhole, upper chest, lower chest, full length
    const ar = k.pick("Armhole", "Armhole Round");
    if (ar) {
      k.seam(({ M, Q }) => { M(c - 170, 135); Q(c - 128, 175, c - 150, 225); }, false, COLORS.burgundy, 5);
      k.chip(ar, c - 225, 150, "right", [c - 146, 178]);
    }
    [["Upper Chest", 215, 220], ["Lower Chest Round", 335, 340]].forEach(([f, y, cy]) => {
      if (!k.on(f)) return; k.level(y, c - side(y) + 6, c + side(y) - 6); k.chip(f, c - 225, cy, "right", [c - side(y) + 4, y]);
    });
    if (k.on("Full Length")) { k.bracket(c - 205, 135, 840); k.chip("Full Length", c - 225, 600, "right", [c - 205, 600]); }
    // Right: chest, waist, hip, slit
    if (k.on("Chest")) { k.level(275, c - side(275) + 6, c + side(275) - 6); k.chip("Chest", c + 215, 275, "left", [c + side(275) - 4, 275]); }
    const w = k.pick("Waist", "Waist Round");
    if (w) { k.level(400, c - side(400) + 6, c + side(400) - 6); k.chip(w, c + 215, 400, "left", [c + side(400) - 4, 400]); }
    if (k.on("Hip")) { k.level(510, c - side(510) + 6, c + side(510) - 6); k.chip("Hip", c + 215, 505, "left", [c + side(510) - 4, 510]); }
    if (k.on("Slit Length")) { k.bracket(c + 198, 560, 840); k.chip("Slit Length", c + 215, 700, "left", [c + 198, 700]); }
    if (k.on("Gear Loose")) { k.arrow(c - 180, 872, c + 180, 872); k.chip("Gear Loose", c, 918, "center"); return 960; }
    return 870;
  }

  // ---- Men's kurta: broad straight shoulders, boxy straight body (no waist shaping), stand
  //      (mandarin) collar with a button placket, slits on both sides. Value spots as the long top.
  function tplKurta(k) {
    const c = CX;
    const side = (y) => y <= 225 ? 150 + (y - 205) * 0.6 : y <= 560 ? 162 + (y - 225) * (4 / 335) : 166 + (y - 560) * (10 / 300);
    k.garment(({ M, L, Q, Z }) => {
      M(c - 50, 112); L(c - 182, 128); Q(c - 140, 170, c - 162, 225); L(c - 166, 560); L(c - 176, 860);
      L(c + 176, 860); L(c + 166, 560); L(c + 162, 225); Q(c + 140, 170, c + 182, 128); L(c + 50, 112);
      Q(c, 132, c - 50, 112); Z();
    });
    // stand collar
    k.garment(({ M, L, Q, Z }) => { M(c - 50, 112); Q(c, 132, c + 50, 112); L(c + 47, 92); Q(c, 110, c - 47, 92); Z(); });
    // button placket
    k.seam(({ M, L }) => { M(c - 12, 124); L(c - 12, 300); L(c + 12, 300); L(c + 12, 124); });
    [160, 205, 250].forEach(y => k.loop(c, y, 3.5, 3.5));
    // side slits (both sides, from the hip down)
    k.seam(({ M, L }) => { M(c - 166, 560); L(c - 150, 860); });
    k.seam(({ M, L }) => { M(c + 166, 560); L(c + 150, 860); });
    if (k.on("Shoulder")) { k.arrow(c - 182, 74, c + 182, 74); k.chip("Shoulder", c, 34, "center"); }
    // Left: armhole, full length
    const ar = k.pick("Armhole", "Armhole Round");
    if (ar) {
      k.seam(({ M, Q }) => { M(c - 182, 128); Q(c - 140, 170, c - 162, 225); }, false, COLORS.burgundy, 5);
      k.chip(ar, c - 225, 150, "right", [c - 158, 178]);
    }
    if (k.on("Full Length")) { k.bracket(c - 205, 128, 860); k.chip("Full Length", c - 225, 600, "right", [c - 205, 600]); }
    // Right: chest, waist, hip
    [["Chest", 275], ["Waist", 400], ["Hip", 510]].forEach(([f, y]) => {
      const key = f === "Waist" ? k.pick("Waist", "Waist Round") : (k.on(f) ? f : null);
      if (!key) return;
      k.level(y, c - side(y) + 6, c + side(y) - 6); k.chip(key, c + 215, y, "left", [c + side(y) - 4, y]);
    });
    return 890;
  }

  // ---- Frock: fitted bodice, flared skirt with a one-sided asymmetric hem (frock sketch) ----
  function tplFrock(k) {
    const c = CX;
    const side = (y) => y <= 225 ? 141 + (y - 205) * 0.45 : y <= 360 ? 150 - (y - 225) * (22 / 135) : y <= 450 ? 128 + (y - 360) * (22 / 90) : 150 + (y - 450) * (55 / 370);
    k.garment(({ M, L, Q, Z }) => {
      M(c - 58, 110); L(c - 165, 135); Q(c - 126, 175, c - 150, 225); L(c - 128, 360); L(c - 150, 450); L(c - 205, 820);
      L(c + 205, 820); L(c + 150, 450); L(c + 128, 360); L(c + 150, 225); Q(c + 126, 175, c + 165, 135); L(c + 58, 110);
      L(c, 225); Z();
    });
    k.seam(({ M, L }) => { M(c - 128, 360); L(c + 128, 360); });                                  // waist seam
    // Asymmetric hem: one direction only, low on the left rising to the right side, where the
    // "Asymmetric" length bar ends (y 650)
    k.seam(({ M, Q }) => { M(c - 203, 816); Q(c + 60, 800, c + side(650) - 2, 650); });
    // Left: armhole, yoke, chest, waist, hip
    const ar = k.pick("Armhole", "Armhole Round");
    if (ar) {
      k.seam(({ M, Q }) => { M(c - 165, 135); Q(c - 126, 175, c - 150, 225); }, false, COLORS.burgundy, 5);
      k.chip(ar, c - 200, 150, "right", [c - 144, 178]);
    }
    if (k.on("Yoke Length")) {
      k.seam(({ M, L }) => { M(c - side(300) + 4, 300); L(c + side(300) - 4, 300); }, true, "rgba(39,39,41,0.55)", 2);
      k.arrow(c - 92, 142, c - 92, 298); k.chip("Yoke Length", c - 200, 218, "right", [c - 92, 220]);
    }
    if (k.on("Chest")) { k.level(255, c - side(255) + 6, c + side(255) - 6); k.chip("Chest", c - 200, 286, "right", [c - side(255) + 4, 255]); }
    const w = k.pick("Waist", "Waist Round");
    if (w) { k.level(372, c - side(372) + 6, c + side(372) - 6); k.chip(w, c - 200, 362, "right", [c - side(372) + 4, 372]); }
    if (k.on("Hip")) { k.level(450, c - side(450) + 6, c + side(450) - 6); k.chip("Hip", c - 200, 450, "right", [c - side(450) + 4, 450]); }
    // Right: lengths from the shoulder, longest innermost (leaders never cross a bar)
    if (k.on("Short Frock Length")) k.level(560, c - side(560) + 8, c + side(560) - 8);
    if (k.on("3/4 Frock Length")) k.level(730, c - side(730) + 8, c + side(730) - 8);
    [["Full Frock Length", 222, 820], ["3/4 Frock Length", 240, 730], ["Asymmetric Length (Frock)", 258, 650], ["Short Frock Length", 276, 560]]
      .forEach(([f, x, y]) => { if (!k.on(f)) return; k.bracket(c + x, 135, y); k.chip(f, c + 292, y, "left", [c + x, y]); });
    return 860;
  }

  // ---- Pant / pancha (pant sketch) ----
  function tplPant(k, type) {
    const c = CX;
    const outer = (y) => y <= 200 ? 140 + (y - 110) * (20 / 90) : 160 - (y - 200) * (45 / 610);
    const inner = (y) => 8 + (y - 330) * (16 / 480);
    k.garment(({ M, L, Z }) => {
      M(c - 140, 110); L(c + 140, 110); L(c + 160, 200); L(c + outer(810), 810); L(c + inner(810), 810); L(c, 322);
      L(c - inner(810), 810); L(c - outer(810), 810); L(c - 160, 200); Z();
    });
    k.seam(({ M, L }) => { M(c - 141, 140); L(c + 141, 140); }); // waistband
    const w = k.pick("Waist", "Waist Round");
    if (w) { k.arrow(c - 140, 82, c + 140, 82); k.chip(w, c, 38, "center"); }
    if (k.on("Hip")) { k.level(200, c - 154, c + 154); k.chip("Hip", c + 205, 200, "left", [c + 158, 200]); }
    [["Thigh Round", 380], ["Knee Round", 540], ["Ankle Round", 715], ["Feet Round", 790]].forEach(([f, y]) => {
      if (!k.on(f)) return;
      const o = outer(y), i = Math.max(4, inner(y));
      k.loop(c + (o + i) / 2, y, (o - i) / 2 + 10, 13);
      k.chip(f, c + 205, y, "left", [c + o + 10, y]);
    });
    // Left: lengths from the waist, longest innermost
    const lengths = [["Churidar Pant Length", 810], ["Salwar Pant Length", 730], ["Ankle Pant Length", 650]].filter(([f]) => k.on(f));
    if (k.on("Pant Full Length")) { k.bracket(c - 186, 110, 810); k.chip("Pant Full Length", c - 205, 460, "right", [c - 186, 460]); }
    lengths.forEach(([f, y], i) => { const x = c - 186 - i * 18; k.bracket(x, 110, y); k.chip(f, c - 186 - lengths.length * 18 - 8, y, "right", [x, y]); });
    return 850;
  }

  // ---- Lehenga (lehenga sketch) ----
  function tplLehenga(k) {
    const c = CX;
    const half = (y) => 110 + (y - 110) * (100 / 590);
    k.garment(({ M, L, Q, Z }) => {
      M(c - 110, 110); Q(c, 128, c + 110, 110); L(c + 210, 700); Q(c, 730, c - 210, 700); Z();
    });
    k.seam(({ M, Q }) => { M(c - 116, 175); Q(c, 195, c + 116, 175); });                          // waist belt
    // Belt width: top of the lehenga down to the belt seam, value on the left
    if (k.on("Waist Belt Width")) { k.arrow(c - 70, 117, c - 70, 180); k.chip("Waist Belt Width", c - 248, 95, "right", [c - 70, 148]); }
    // Asymmetric layer: one direction only, low on the left rising to the right side, where the
    // "Asymmetric" length bar ends (y 625)
    k.seam(({ M, Q }) => { M(c - half(692) + 3, 692); Q(c + 50, 690, c + half(625) - 3, 625); });
    const w = k.pick("Waist Round", "Waist");
    if (w) {
      k.seam(({ M, Q }) => { M(c - 110, 110); Q(c, 88, c + 110, 110); }, false, COLORS.burgundy, 2.5);
      k.seam(({ M, Q }) => { M(c - 110, 110); Q(c, 132, c + 110, 110); }, false, COLORS.burgundy, 2.5);
      k.chip(w, c + 282, 100, "left", [c + 114, 108]);
    }
    if (k.on("Lehenga Short Length")) k.level(470, c - half(470) + 8, c + half(470) - 8);
    if (k.on("Lehenga 3/4 Length")) {
      k.level(560, c - half(560) + 8, c + half(560) - 8);
      k.bracket(c - 232, 125, 560); k.chip("Lehenga 3/4 Length", c - 248, 560, "right", [c - 232, 560]);
    }
    [["Lehenga Full Length", 232, 708], ["Asymmetric Length (Lehenga)", 250, 625], ["Lehenga Short Length", 268, 470]]
      .forEach(([f, x, y]) => { if (!k.on(f)) return; k.bracket(c + x, 125, y); k.chip(f, c + 284, y, "left", [c + x, y]); });
    return 750;
  }

  // ---- Shared sleeve (crop top sketch): rounds on the left, lengths on the right ----
  const SLEEVE_ROWS = [["Bicep Round", null, 120], ["Short Sleeve – Round", "Short Sleeve – Length", 190], ["Elbow Sleeve – Round", "Elbow Sleeve – Length", 290],
    ["3/4 Sleeve – Round", "3/4 Sleeve – Length", 390], ["Full Sleeve – Round", "Full Sleeve – Length", 490]];
  function hasSleevePanel(fields) { return SLEEVE_ROWS.some(([r, l]) => fields.has(r) || (l && fields.has(l))); }
  function drawSleevePanel(k, c = CX) {
    k.caption(t("diagramSleeve"), c, 12);
    const half = (y) => 55 - (y - 80) * (19 / 430);
    // An arm in the sleeve, so the drawing reads as a sleeve at a glance: the hand comes out of
    // the cuff (drawn first, the sleeve covers its wrist) and the arm shows faintly through the fabric.
    const skin = { fill: "#f3e1d6", stroke: "rgba(39,39,41,0.55)", width: 2.2 };
    // fingers (middle one longest), then the thumb, then the palm over their bases
    [[c - 27, 584], [c - 14, 594], [c - 1, 592], [c + 12, 582]].forEach(([fx, tip]) => k.shape(({ M, L, Q, Z }) => {
      M(fx, 548); L(fx, tip - 6); Q(fx, tip, fx + 6, tip); Q(fx + 12, tip, fx + 12, tip - 6); L(fx + 12, 548); Z();
    }, skin));
    k.shape(({ M, Q, Z }) => {
      M(c + 18, 526); Q(c + 40, 528, c + 44, 552); Q(c + 46, 564, c + 37, 563); Q(c + 31, 552, c + 20, 552); Z();
    }, skin);
    k.shape(({ M, L, Q, Z }) => {
      M(c - 23, 490); L(c + 23, 490); L(c + 24, 520); Q(c + 29, 532, c + 25, 556);
      L(c - 28, 556); Q(c - 32, 532, c - 24, 520); Z();
    }, skin);
    k.garment(({ M, L, Q, Z }) => { M(c - 55, 80); Q(c, 20, c + 55, 80); L(c + 36, 510); L(c - 36, 510); Z(); });
    k.seam(({ M, Q, L }) => {
      M(c - 25, 506); L(c - 37, 110); Q(c, 70, c + 37, 110); L(c + 25, 506);
    }, true, "rgba(39,39,41,0.32)", 2);
    let x = 0;
    const lengths = SLEEVE_ROWS.filter(([, l]) => l && k.on(l)).reverse(); // longest first = innermost
    SLEEVE_ROWS.forEach(([r, , y]) => {
      if (!k.on(r)) return;
      k.loop(c, y, half(y) + 9, 11);
      k.chip(r, c - 112, y, "right", [c - half(y) - 9, y]);
    });
    lengths.forEach(([, l, y], i) => { const bx = c + 80 + i * 18; k.bracket(bx, 70, y); k.chip(l, c + 80 + lengths.length * 18 + 8, y, "left", [bx, y]); });
    return 615; // room for the hand below the cuff
  }

  // ---- Small detail drawings: front dot shape, collar, neck depths ----
  function miniBodice(k, b, front = "v") {
    k.garment(({ M, L, Q, Z }) => {
      M(b - 28, 52); L(b - 78, 64); Q(b - 58, 84, b - 70, 108); L(b - 64, 196); L(b + 64, 196); L(b + 70, 108); Q(b + 58, 84, b + 78, 64); L(b + 28, 52);
      if (front === "v") L(b, 104); else Q(b, 74, b - 28, 52);
      Z();
    });
  }
  function drawDetail(k, kind, px, pw) {
    const b = px + 88, chipX = px + 178;
    if (kind === "dots") {
      k.caption(t("secFrontDot").toUpperCase(), px + pw / 2, 12);
      miniBodice(k, b);
      [b - 32, b + 32].forEach(x => k.loop(x, 140, 5, 5));
      k.seam(({ M, L }) => { M(b - 50, 64); L(b - 33, 134); }, true, COLORS.burgundy, 2.5);
      k.seam(({ M, L }) => { M(b - 26, 140); L(b + 26, 140); }, true, COLORS.burgundy, 2.5);
      k.chip("Front Dot Shape – 1", chipX, 82, "left", [b - 42, 98]);
      k.chip("Front Dot Shape – 2", chipX, 158, "left", [b + 10, 140]);
    } else if (kind === "collar") {
      k.caption(SHORT[currentLang]?._collar || SHORT.en._collar, px + pw / 2, 12);
      miniBodice(k, b, "round");
      k.loop(b, 50, 36, 11); k.loop(b, 40, 32, 9);
      const cs = ["Collar Neck", "Half Collar", "Full Collar"].filter(k.on);
      cs.forEach((f, i) => k.chip(f, chipX, 70 + i * 68, "left", [b + 36, 48]));
    } else {
      k.caption(SHORT[currentLang]?._neck || SHORT.en._neck, px + pw / 2, 12);
      miniBodice(k, b);
      if (k.on("Back Neck Depth")) k.seam(({ M, Q }) => { M(b - 28, 52); Q(b - 34, 152, b, 152); Q(b + 34, 152, b + 28, 52); }, true, "rgba(39,39,41,0.5)", 2);
      k.chip("Front Neck Depth", chipX, 82, "left", [b + 3, 100]);
      k.chip("Back Neck Depth", chipX, 162, "left", [b + 3, 152]);
    }
    return 240;
  }

  // Draw the whole diagram (template + sleeve + detail drawings). Returns { used, height }.
  // opts.sideX: put the sleeve in its own column starting there (beside the garment) instead of
  // under it — used by the measurement card so it stays about as tall as it is wide.
  const SIDE_W = 640, SIDE_GAP = 48;
  function drawGarmentDiagram(ctx, type, vals, area, opts = {}) {
    const fields = new Set(GARMENT_TEMPLATES[type] || []);
    const used = new Set();
    let y = area.y;
    const kitAt = (yy) => makeKit(ctx, area.x, yy, vals, fields, used);
    const kind = TEMPLATE_OF[type];
    const tpl = { bodice: tplBodice, long: tplLong, kurta: tplKurta, frock: tplFrock, pant: tplPant, lehenga: tplLehenga }[kind];
    // Skip the empty band above drawings with nothing on top (no shoulder line, lehenga…)
    const trim = kind === "frock" ? 95 : kind === "lehenga" ? 46 : kind === "pant" ? 0 : fields.has("Shoulder") ? 0 : 92;
    y += tpl(kitAt(y - trim), type) - trim;
    const divider = () => {
      ctx.save(); ctx.strokeStyle = COLORS.line; ctx.lineWidth = 2; ctx.setLineDash([2, 8]); ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(area.x, y + 14); ctx.lineTo(area.x + area.w, y + 14); ctx.stroke(); ctx.restore();
      y += 40;
    };
    let sideBottom = area.y;
    if (hasSleevePanel(fields)) {
      if (opts.sideX) {
        // the sleeve's own column (a dotted line between the columns is drawn at the end)
        sideBottom = area.y + drawSleevePanel(makeKit(ctx, opts.sideX, area.y, vals, fields, used), SIDE_W / 2);
      } else {
        divider(); y += drawSleevePanel(kitAt(y));
      }
    }
    // Blouse shows its neck depths on the main drawing (crop top sketch); others get a small drawing
    const details = [
      (fields.has("Front Dot Shape – 1") || fields.has("Front Dot Shape – 2")) && "dots",
      ["Collar Neck", "Half Collar", "Full Collar"].some(f => fields.has(f)) && "collar",
      TEMPLATE_OF[type] !== "bodice" && (fields.has("Front Neck Depth") || fields.has("Back Neck Depth")) && "neck"
    ].filter(Boolean);
    // Beside-the-garment layout: some small drawings can go under the sleeve (two per row) so the
    // two columns end up about the same height, leaving no big empty area on one side.
    const DETAIL_H = 240, DETAIL_GAP = 40, SIDE_PW = SIDE_W / 2;
    let rightDetails = [];
    if (opts.sideX && sideBottom > area.y && details.length) {
      const leftMain = y - area.y, sleeveH = sideBottom - area.y;
      let best = null;
      for (let k = 0; k <= details.length; k++) {
        const r = sleeveH + (k ? DETAIL_GAP + Math.ceil(k / 2) * DETAIL_H : 0);
        const l = leftMain + (details.length - k ? DETAIL_GAP + DETAIL_H : 0);
        const score = [Math.max(l, r), Math.abs(l - r)];
        if (!best || score[0] < best.s[0] - 1 || (Math.abs(score[0] - best.s[0]) <= 1 && score[1] < best.s[1])) best = { k, s: score };
      }
      rightDetails = details.slice(0, best.k);
    }
    const leftDetails = details.slice(rightDetails.length);
    if (rightDetails.length) {
      ctx.save(); ctx.strokeStyle = COLORS.line; ctx.lineWidth = 2; ctx.setLineDash([2, 8]); ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(opts.sideX, sideBottom + 14); ctx.lineTo(opts.sideX + SIDE_W, sideBottom + 14); ctx.stroke(); ctx.restore();
      const top = sideBottom + DETAIL_GAP;
      rightDetails.forEach((d, i) => {
        const row = Math.floor(i / 2), col = i % 2;
        // a lone last drawing is centred
        const px = rightDetails.length - i === 1 && col === 0 ? (SIDE_W - SIDE_PW) / 2 : col * SIDE_PW;
        drawDetail(makeKit(ctx, opts.sideX, top + row * DETAIL_H, vals, fields, used), d, px, SIDE_PW);
      });
      sideBottom = top + Math.ceil(rightDetails.length / 2) * DETAIL_H;
    }
    if (leftDetails.length) {
      divider();
      const pw = area.w / 3, start = (area.w - pw * leftDetails.length) / 2;
      let h = 0;
      leftDetails.forEach((d, i) => { h = Math.max(h, drawDetail(kitAt(y), d, start + i * pw, pw)); });
      y += h;
    }
    if (opts.sideX && sideBottom > area.y) {
      ctx.save(); ctx.strokeStyle = COLORS.line; ctx.lineWidth = 2; ctx.setLineDash([2, 8]); ctx.lineCap = "round";
      const lx = opts.sideX - SIDE_GAP / 2;
      ctx.beginPath(); ctx.moveTo(lx, area.y + 10); ctx.lineTo(lx, Math.max(y, sideBottom) - 10); ctx.stroke(); ctx.restore();
    }
    return { used, height: Math.max(y, sideBottom) - area.y };
  }

  // The bare drawing for a garment (no values, no client) — the "Where to measure" guide on
  // the client's measurement form. Every spot shows its name with "—".
  window.drawGarmentGuide = function (type) {
    if (!TEMPLATE_OF[type]) return null;
    const innerW = W - PAD * 2;
    const scratch = document.createElement("canvas"); scratch.width = W; scratch.height = 3200;
    const probe = drawGarmentDiagram(scratch.getContext("2d"), type, {}, { x: PAD, y: 0, w: innerW });
    const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = probe.height + 48;
    const ctx = canvas.getContext("2d"); ctx.textBaseline = "middle";
    ctx.fillStyle = COLORS.paper; ctx.fillRect(0, 0, W, canvas.height);
    drawGarmentDiagram(ctx, type, {}, { x: PAD, y: 24, w: innerW });
    return canvas;
  };

  function drawDiagramPlacard(d, showName) {
    if (!TEMPLATE_OF[d.type]) return drawPlacard(d, showName); // no drawing for this garment: list card
    const vals = Object.fromEntries(d.raw);
    // Garments with sleeves: the sleeve sits beside the garment (a wider, less tall card)
    const wide = hasSleevePanel(new Set(GARMENT_TEMPLATES[d.type] || []));
    const MAIN_W = W - PAD * 2;
    const CW = wide ? PAD * 2 + MAIN_W + SIDE_GAP + SIDE_W : W;
    const innerW = CW - PAD * 2;
    const diagramArea = (yy) => [{ x: PAD, y: yy, w: MAIN_W }, wide ? { sideX: PAD + MAIN_W + SIDE_GAP } : {}];
    // First pass on a scratch canvas: which values the drawing places, and how tall it is
    const scratch = document.createElement("canvas"); scratch.width = CW; scratch.height = 3200;
    const probe = drawGarmentDiagram(scratch.getContext("2d"), d.type, vals, ...diagramArea(0));
    // Everything else, grouped under its sheet section (e.g. "Other top lengths")
    const sectionOf = (k) => (GARMENT_SECTIONS[d.type] || []).find(([, fs]) => fs.includes(k))?.[0] || "secOther";
    const groups = new Map();
    d.raw.filter(([k]) => !probe.used.has(k)).forEach(([k, v]) => {
      const s = sectionOf(k); if (!groups.has(s)) groups.set(s, []); groups.get(s).push([k, v]);
    });
    const COLS = wide ? 5 : 3, GAP = 14, TILE_H = 78;
    const tileW = (innerW - GAP * (COLS - 1)) / COLS;
    const groupH = (n) => { const r = Math.ceil(n / COLS); return 56 + r * TILE_H + (r - 1) * GAP + 18; };
    const OTHERS = [...groups.values()].reduce((s, g) => s + groupH(g.length), 0);
    const HEADER = 170, IDENT = 150, FOOTER = 170; // IDENT: same with or without the name
    const H = HEADER + 48 + IDENT + 20 + probe.height + OTHERS + FOOTER;

    const canvas = hiResCanvas(CW, H);
    const ctx = canvas.getContext("2d"); ctx.textBaseline = "middle";
    ctx.fillStyle = COLORS.paper; ctx.fillRect(0, 0, CW, H);
    const grad = ctx.createLinearGradient(0, 0, CW, HEADER);
    grad.addColorStop(0, COLORS.plum); grad.addColorStop(1, COLORS.burgundy);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, CW, HEADER);
    ctx.fillStyle = "#fff"; ctx.font = font(800, 44); ctx.fillText(fitText(ctx, t("brandName"), innerW), PAD, 70);
    ctx.globalAlpha = 0.85; ctx.font = font(600, 28); ctx.fillText(t("placardTitle").toUpperCase(), PAD, 122); ctx.globalAlpha = 1;
    let y = HEADER + 48;
    if (showName && d.clientName) {
      ctx.fillStyle = COLORS.muted; ctx.font = font(600, 26); ctx.fillText(t("placardClient"), PAD, y + 14);
      ctx.fillStyle = COLORS.ink; ctx.font = font(800, 50);
      ctx.fillText(fitText(ctx, d.clientName + (d.nickname ? `  (${d.nickname})` : ""), innerW), PAD, y + 62);
      y += 112;
    }
    ctx.fillStyle = COLORS.burgundy; ctx.font = font(800, showName && d.clientName ? 38 : 50);
    ctx.fillText(fitText(ctx, `${d.garment}  ·  ${d.unitName}`, innerW), PAD, y + (showName && d.clientName ? 20 : 75));
    y = HEADER + 48 + IDENT + 20;
    drawGarmentDiagram(ctx, d.type, vals, ...diagramArea(y));
    y += probe.height;
    groups.forEach((items, sec) => {
      ctx.fillStyle = "#7a5a1c"; ctx.font = font(800, 24); ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText(t(sec).toUpperCase(), PAD, y + 22);
      const top = y + 56;
      items.forEach(([k, v], i) => {
        const col = i % COLS, row = Math.floor(i / COLS);
        const x = PAD + col * (tileW + GAP), ty = top + row * (TILE_H + GAP);
        ctx.fillStyle = "#fff"; roundRect(ctx, x, ty, tileW, TILE_H, 14); ctx.fill();
        ctx.strokeStyle = COLORS.tileBorder; ctx.lineWidth = 1.5; roundRect(ctx, x, ty, tileW, TILE_H, 14); ctx.stroke();
        ctx.fillStyle = "#4a3d42"; ctx.font = font(600, 21);
        ctx.fillText(fitText(ctx, fieldLabel(k), tileW - 28), x + 14, ty + 24);
        ctx.fillStyle = COLORS.burgundy; ctx.font = font(800, 30);
        ctx.fillText(frac(v), x + 14, ty + 54);
      });
      y += groupH(items.length);
    });
    y += 44;
    ctx.strokeStyle = COLORS.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(PAD, y); ctx.lineTo(CW - PAD, y); ctx.stroke();
    ctx.textAlign = "left"; ctx.font = font(600, 27); ctx.fillStyle = COLORS.muted;
    ctx.fillText(`${t("placardUpdated")}:`, PAD, y + 44); ctx.fillText(`${t("placardCreated")}:`, PAD, y + 92);
    ctx.textAlign = "right"; ctx.fillStyle = COLORS.ink; ctx.font = font(800, 28);
    ctx.fillText(formatDateTime(d.updatedAt), CW - PAD, y + 44); ctx.fillText(formatDateTime(d.createdAt), CW - PAD, y + 92);
    ctx.textAlign = "left";
    return frameCard(canvas);
  }

  // =====================================================================================
  // CLIENT PROFILE PDF — "Download profile" on a client: one A4 PDF with the client's details,
  // notes and family, every garment's measurements and notes, and each garment's diagram.
  // Pages are drawn on canvas (so Telugu and the diagrams come out exactly as in the app) and
  // packed into a small PDF here, so it downloads the same way on iPad and computers.
  // =====================================================================================
  const PDF_W = 1240, PDF_H = 1754, PDF_M = 88;   // A4 at 150 dpi; page margin

  // A minimal PDF: one full-page JPEG per page.
  function buildPdfFromJpegs(images) {
    const enc = new TextEncoder();
    const chunks = []; let offset = 0; const offsets = [];
    const push = (data) => { const b = typeof data === "string" ? enc.encode(data) : data; chunks.push(b); offset += b.length; };
    const obj = (num, body) => { offsets[num] = offset; push(`${num} 0 obj\n`); body(); push("\nendobj\n"); };
    const W = 595.28, H = 841.89, n = images.length;
    push("%PDF-1.4\n"); push(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
    obj(1, () => push("<< /Type /Catalog /Pages 2 0 R >>"));
    obj(2, () => push(`<< /Type /Pages /Count ${n} /Kids [${images.map((_, i) => `${3 + 3 * i} 0 R`).join(" ")}] >>`));
    images.forEach((im, i) => {
      const p = 3 + 3 * i, c = p + 1, x = p + 2;
      obj(p, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im${i} ${x} 0 R >> >> /Contents ${c} 0 R >>`));
      const stream = `q ${W} 0 0 ${H} 0 0 cm /Im${i} Do Q`;
      obj(c, () => { push(`<< /Length ${stream.length} >>\nstream\n`); push(stream); push("\nendstream"); });
      obj(x, () => {
        push(`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bytes.length} >>\nstream\n`);
        push(im.bytes); push("\nendstream");
      });
    });
    const xrefAt = offset, total = 3 + 3 * n;
    let xref = `xref\n0 ${total}\n0000000000 65535 f \n`;
    for (let i = 1; i < total; i++) xref += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
    push(xref);
    push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF`);
    return new Blob(chunks, { type: "application/pdf" });
  }

  async function drawProfilePages(cust, relatives, recs) {
    const pages = [];
    const name = `${cust.firstName || ""} ${cust.lastName || ""}`.trim();
    const label = (key) => String(t(key)).replace(/\s*\*\s*$/, "");
    const innerW = PDF_W - PDF_M * 2;
    let ctx, y;
    const newPage = (first = false) => {
      const c = document.createElement("canvas"); c.width = PDF_W; c.height = PDF_H;
      ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, PDF_W, PDF_H); ctx.textBaseline = "top";
      pages.push(c);
      y = PDF_M;
      if (!first) { // running header
        ctx.fillStyle = COLORS.muted; ctx.font = font(700, 22);
        ctx.fillText(fitText(ctx, `${name} — ${t("clientProfileBadge")}`, innerW), PDF_M, y);
        ctx.strokeStyle = COLORS.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(PDF_M, y + 40); ctx.lineTo(PDF_W - PDF_M, y + 40); ctx.stroke();
        y += 64;
      }
    };
    const ensure = (h) => { if (y + h > PDF_H - PDF_M - 40) newPage(); };
    const heading = (text) => {
      ensure(90);
      y += 18;
      ctx.fillStyle = COLORS.burgundy; ctx.font = font(800, 34); ctx.fillText(text, PDF_M, y);
      y += 52;
      ctx.strokeStyle = "rgba(124,35,61,0.25)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(PDF_M, y); ctx.lineTo(PDF_W - PDF_M, y); ctx.stroke();
      y += 22;
    };
    const paragraphBox = (title, text) => {
      ctx.font = font(500, 26);
      const lines = wrapLines(ctx, text, innerW - 48, 40);
      const h = 64 + lines.length * 38 + 18;
      ensure(Math.min(h, 400));
      ctx.fillStyle = COLORS.noteBg; roundRect(ctx, PDF_M, y, innerW, h, 16); ctx.fill();
      ctx.strokeStyle = COLORS.noteBorder; ctx.lineWidth = 2; roundRect(ctx, PDF_M, y, innerW, h, 16); ctx.stroke();
      ctx.fillStyle = "#7a5a1c"; ctx.font = font(800, 22); ctx.fillText(title.toUpperCase(), PDF_M + 24, y + 22);
      ctx.fillStyle = COLORS.noteInk; ctx.font = font(500, 26);
      lines.forEach((ln, i) => ctx.fillText(ln, PDF_M + 24, y + 62 + i * 38));
      y += h + 18;
    };

    // ---- Page 1: header band, photo, name, details
    newPage(true);
    const band = 210;
    const grad = ctx.createLinearGradient(0, 0, PDF_W, band);
    grad.addColorStop(0, COLORS.plum); grad.addColorStop(1, COLORS.burgundy);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, PDF_W, band);
    ctx.fillStyle = "#fff"; ctx.font = font(800, 50); ctx.fillText(fitText(ctx, t("brandName"), innerW), PDF_M, 62);
    ctx.globalAlpha = 0.85; ctx.font = font(600, 28); ctx.fillText(String(t("clientProfileBadge")).toUpperCase(), PDF_M, 132); ctx.globalAlpha = 1;
    y = band + 56;

    const photoSize = 170;
    let textX = PDF_M;
    if (cust.photoUrl && String(cust.photoUrl).startsWith("data:")) {
      try {
        const img = new Image(); img.src = cust.photoUrl; await img.decode();
        ctx.save(); ctx.beginPath(); ctx.arc(PDF_M + photoSize / 2, y + photoSize / 2, photoSize / 2, 0, Math.PI * 2); ctx.clip();
        const s = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, PDF_M, y, photoSize, photoSize);
        ctx.restore();
        ctx.strokeStyle = "rgba(124,35,61,0.3)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(PDF_M + photoSize / 2, y + photoSize / 2, photoSize / 2, 0, Math.PI * 2); ctx.stroke();
        textX = PDF_M + photoSize + 40;
      } catch { /* no photo */ }
    }
    ctx.fillStyle = COLORS.ink; ctx.font = font(800, 58);
    ctx.fillText(fitText(ctx, name, PDF_W - PDF_M - textX), textX, y + 30);
    if (cust.preferredName) { ctx.fillStyle = COLORS.muted; ctx.font = font(600, 30); ctx.fillText(fitText(ctx, `${label("preferredLabel")}: ${cust.preferredName}`, PDF_W - PDF_M - textX), textX, y + 104); }
    y += Math.max(photoSize, 150) + 36;

    // details grid (two columns)
    const age = typeof ageFromBirthYear === "function" ? ageFromBirthYear(cust.birthYear) : "";
    const details = [
      [label("lblPhone"), cust.phone],
      [label("lblEmail"), cust.email],
      [label("lblGender"), typeof genderLabel === "function" ? genderLabel(cust.gender) : ""],
      [label("lblAge"), age !== "" ? String(age) : ""],
      [label("lblZipCode"), cust.zipCode],
      [label("clientSinceLabel"), cust.createdAt ? formatDateTime(cust.createdAt) : ""],
      [label("lblAddress"), cust.address, true]
    ].filter(([, v]) => v);
    const colW = (innerW - 40) / 2;
    let col = 0;
    for (const [k, v, wide] of details) {
      if (wide && col === 1) { col = 0; y += 96; }
      const w = wide ? innerW : colW;
      ctx.font = font(500, 30);
      const lines = wrapLines(ctx, String(v), w, 4);
      const h = 40 + lines.length * 40;
      ensure(h + 10);
      const x = PDF_M + (wide ? 0 : col * (colW + 40));
      ctx.fillStyle = COLORS.muted; ctx.font = font(700, 22); ctx.fillText(k.toUpperCase(), x, y);
      ctx.fillStyle = COLORS.ink; ctx.font = font(600, 30);
      lines.forEach((ln, i) => ctx.fillText(ln, x, y + 34 + i * 40));
      if (wide) { y += h + 22; col = 0; }
      else if (col === 0) { col = 1; }
      else { col = 0; y += 96; }
    }
    if (col === 1) y += 96;

    if (cust.notes) { y += 6; paragraphBox(label("lblClientNotes"), cust.notes); }

    if (relatives.length) {
      heading(label("linkedMembersTitle"));
      for (const r of relatives) {
        ensure(64);
        const rc = r.customer;
        ctx.fillStyle = COLORS.ink; ctx.font = font(700, 30);
        const nm = `${rc.firstName || ""} ${rc.lastName || ""}`.trim();
        ctx.fillText(fitText(ctx, nm, innerW * 0.5), PDF_M, y);
        ctx.fillStyle = COLORS.muted; ctx.font = font(600, 26);
        const rel = typeof tx === "function" ? tx(r.relation) : r.relation;
        ctx.fillText(fitText(ctx, [rel, rc.phone].filter(Boolean).join(" · "), innerW * 0.48), PDF_M + innerW * 0.52, y + 3);
        y += 56;
      }
    }

    // ---- Garments: measurements and notes
    heading(`${label("garmentsHeading")} (${recs.length})`);
    if (!recs.length) {
      ctx.fillStyle = COLORS.muted; ctx.font = font(500, 28); ctx.fillText(label("noGarmentsYet"), PDF_M, y); y += 50;
    }
    const datas = recs.map(r => toPlacardData(r, cust));
    for (const d of datas) {
      ensure(170);
      ctx.fillStyle = COLORS.burgundy; ctx.font = font(800, 38); ctx.fillText(fitText(ctx, d.garment, innerW), PDF_M, y);
      y += 52;
      ctx.fillStyle = COLORS.muted; ctx.font = font(600, 24);
      ctx.fillText(fitText(ctx, `${d.unitName} · ${t("placardUpdated")}: ${formatDateTime(d.updatedAt)}`, innerW), PDF_M, y);
      y += 46;
      const tileW = (innerW - 20) / 2, tileH = 64;
      for (let i = 0; i < d.rows.length; i += 2) {
        ensure(tileH + 12);
        [d.rows[i], d.rows[i + 1]].forEach((row, j) => {
          if (!row) return;
          const [lbl, val] = row, x = PDF_M + j * (tileW + 20);
          ctx.fillStyle = "#fbf7f6"; roundRect(ctx, x, y, tileW, tileH, 12); ctx.fill();
          ctx.strokeStyle = COLORS.tileBorder; ctx.lineWidth = 1.5; roundRect(ctx, x, y, tileW, tileH, 12); ctx.stroke();
          ctx.textBaseline = "middle";
          ctx.fillStyle = COLORS.burgundy; ctx.font = font(800, 28);
          const vw = ctx.measureText(val).width;
          ctx.textAlign = "right"; ctx.fillText(val, x + tileW - 18, y + tileH / 2);
          ctx.textAlign = "left"; ctx.fillStyle = "#4a3d42"; ctx.font = font(600, 24);
          ctx.fillText(fitText(ctx, lbl, tileW - 54 - vw), x + 18, y + tileH / 2);
          ctx.textBaseline = "top";
        });
        y += tileH + 12;
      }
      if (!d.rows.length) { ctx.fillStyle = COLORS.muted; ctx.font = font(500, 26); ctx.fillText(label("noMeasurementValues"), PDF_M, y); y += 44; }
      if (d.notes) { y += 6; paragraphBox(label("recordNotesLabel"), d.notes); }
      y += 24;
    }

    // ---- One page per garment diagram
    for (const d of datas) {
      if (!TEMPLATE_OF[d.type] || !d.raw.length) continue;
      const card = drawDiagramPlacard(d, true);
      newPage();
      ctx.fillStyle = COLORS.burgundy; ctx.font = font(800, 34);
      ctx.fillText(fitText(ctx, t("diagramViewTitle", { garment: d.garment }), innerW), PDF_M, y);
      y += 60;
      const maxW = innerW, maxH = PDF_H - y - PDF_M - 40;
      const scale = Math.min(maxW / card.width, maxH / card.height, 1);
      const w = card.width * scale, h = card.height * scale;
      ctx.drawImage(card, PDF_M + (innerW - w) / 2, y, w, h);
    }

    // ---- Footer on every page
    const made = formatDateTime(new Date().toISOString());
    pages.forEach((c, i) => {
      const g = c.getContext("2d"); g.textBaseline = "top";
      g.fillStyle = COLORS.muted; g.font = font(600, 20);
      g.textAlign = "left"; g.fillText(fitText(g, `${t("brandName")} · ${t("pdfMade", { when: made })}`, innerW * 0.7), PDF_M, PDF_H - PDF_M + 20);
      g.textAlign = "right"; g.fillText(t("pdfPage", { i: i + 1, n: pages.length }), PDF_W - PDF_M, PDF_H - PDF_M + 20);
      g.textAlign = "left";
    });
    return pages;
  }

  // "Download profile": makes the PDF and saves it (btn: the button pressed, shown as busy)
  window.downloadClientProfilePdf = async function (customerId, btn = null) {
    const cust = await db.customers.get(customerId);
    if (!cust) return;
    const label = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = t("pdfMaking"); }
    try {
      if (document.fonts?.ready) await document.fonts.ready;
      const relatives = typeof getLinkedRelativesForCustomer === "function" ? await getLinkedRelativesForCustomer(customerId) : [];
      const recs = (await getAllRecordsForCustomer(customerId))
        .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
      const pages = await drawProfilePages(cust, relatives, recs);
      const images = [];
      for (const c of pages) {
        const blob = await new Promise(res => c.toBlob(res, "image/jpeg", 0.9));
        images.push({ bytes: new Uint8Array(await blob.arrayBuffer()), w: c.width, h: c.height });
      }
      const pdf = buildPdfFromJpegs(images);
      const safe = (s) => String(s || "").normalize("NFKD").replace(/[^\wఀ-౿-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
      const fname = `${[safe(cust.firstName), safe(cust.lastName)].filter(Boolean).join("_") || "client"}_profile_${new Date().toISOString().slice(0, 10)}.pdf`;
      window.saveBlobAs(pdf, fname);
      if (typeof showAppToast === "function") showAppToast(t("pdfSaved"), "info", 4000);
    } catch (err) {
      console.warn("[FitFolio profile PDF]", err);
      if (typeof showAppToast === "function") showAppToast(t("pdfFailed"), "warn", 6000);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = label; }
    }
  };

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
  // Garment notes are often private (fitting remarks): left off the card unless ticked
  const includeNotesOn = () => document.getElementById("placardIncludeNotes")?.checked === true;
  const selectedRecords = () => state.records.filter(r => state.selected.has(r.id));

  // Draw (or reuse) the card for one record.
  async function cardFor(rec, showName, withNotes = false) {
    const key = `${rec.id}|${showName ? 1 : 0}|${withNotes ? 1 : 0}|${currentLang}|${state.style}`;
    if (state.cache.has(key)) return state.cache.get(key);
    const d = toPlacardData(rec, state.cust);
    if (!withNotes) d.notes = "";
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
    const withNotes = includeNotesOn();
    return Promise.all(selectedRecords().map(r => cardFor(r, showName, withNotes)));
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
  let onIPadCopy = false;
  let ipadQueue = null; // iPad: cards still to copy one by one { cards, next }

  // Several cards: show them all at ONE shared scale, so text is the same size on every card.
  // (Each used to be squeezed into the same box width, so wider cards, e.g. garments with the
  // sleeve drawn beside them, looked smaller.) The scale is the largest at which a standard card
  // is at most 380px wide, every card fits the preview's width, and none is taller than 48% of the screen.
  const STANDARD_CARD_PX = (W + MARGIN * 2) * RES;
  function sizePreviewCards(preview, sizes) {
    const items = [...preview.querySelectorAll(".placard-item")];
    if (!preview.classList.contains("is-multi")) {
      items.forEach(el => { el.style.width = ""; const im = el.querySelector("img"); if (im) { im.style.maxWidth = ""; im.style.maxHeight = ""; } });
      return;
    }
    const known = sizes.filter(z => z && z.w && z.h);
    if (!known.length) return;
    const fitW = Math.max(200, (preview.clientWidth || window.innerWidth) * 0.85);
    const fitH = window.innerHeight * 0.48;
    const scale = Math.min(
      Math.min(380, window.innerWidth * 0.8) / STANDARD_CARD_PX,
      ...known.map(z => fitW / z.w),
      ...known.map(z => fitH / z.h)
    );
    items.forEach((el, i) => {
      const z = sizes[i];
      if (!z || !z.w) return;
      el.style.width = `${Math.round(z.w * scale)}px`;
      const im = el.querySelector("img");
      if (im) { im.style.maxWidth = "none"; im.style.maxHeight = "none"; }
    });
    preview._cardSizes = sizes;
  }
  // Rotating the iPad / resizing the window: work the shared scale out again
  window.addEventListener("resize", () => {
    const preview = document.getElementById("placardPreview");
    if (preview?._cardSizes) sizePreviewCards(preview, preview._cardSizes);
  });

  async function refreshPreview() {
    if (document.fonts?.ready) await document.fonts.ready; // the app's fonts on the card
    const n = state.selected.size;
    const preview = document.getElementById("placardPreview");
    if (!preview) return;
    preview.classList.toggle("is-multi", n > 1);
    if (!n) {
      state.readyCards = null;
      preview.innerHTML = `<p class="placard-empty">${escapeHtml(t("placardNeedOne"))}</p>`;
      delete preview.dataset.cardKey;
    } else {
      const cards = await selectedCards();
      state.readyCards = cards; // ready before any tap, so the share menu opens straight from the tap
      // Decode the new pictures before swapping them in: otherwise the preview is empty for a
      // moment while they load (it collapsed and blinked, e.g. the first time the name was turned off)
      const sizes = await Promise.all(cards.map(c => {
        const im = new Image(); im.src = c.url;
        return (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => ({ w: im.naturalWidth, h: im.naturalHeight }));
      }));
      // Each card can be opened large (magnifier, or tap the card) to read every value
      const zoomIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6M11 8v6M8 11h6"/></svg>';
      // Same garments as on screen (e.g. only the client name or card style changed): swap the
      // pictures in place. Rebuilding the preview reset its scroll, and scroll-snap then jumped
      // to centre a card, so the person lost their place.
      const cardKey = selectedRecords().map(r => r.id).join("|");
      const shownImgs = [...preview.querySelectorAll("img[data-zoom]")];
      if (preview.dataset.cardKey === cardKey && shownImgs.length === cards.length) {
        shownImgs.forEach((img, i) => {
          img._pinchZoom?.reset();
          img.src = cards[i].url;
          img.alt = cards[i].d.garment;
        });
        sizePreviewCards(preview, sizes);
      } else {
        preview.innerHTML = cards.map((c, i) => `<figure class="placard-item">
            <span class="placard-zoom-wrap">
              <img src="${c.url}" alt="${escapeHtml(c.d.garment)}" data-zoom="${i}" />
              <button type="button" class="placard-zoom-btn" data-zoom="${i}" aria-label="${escapeHtml(tx("View larger"))}" title="${escapeHtml(tx("View larger"))}">${zoomIcon}</button>
            </span>
            <figcaption>${escapeHtml(c.d.garment)}</figcaption></figure>`).join("");
        preview.dataset.cardKey = cardKey;
        sizePreviewCards(preview, sizes);
        // Pinch a card right here to zoom it (two fingers; one finger still scrolls the window)
        preview.querySelectorAll("img[data-zoom]").forEach(img => { if (typeof enablePinchZoom === "function") enablePinchZoom(img); });
        preview.querySelectorAll("[data-zoom]").forEach(el => el.addEventListener("click", () => {
          if (preview.querySelector(`img[data-zoom="${el.dataset.zoom}"]`)?._pinchZoom?.justGestured()) return; // end of a pinch, not a tap
          const c = (state.readyCards || [])[Number(el.dataset.zoom)]; // the cards on screen now (they may have been swapped)
          if (c && typeof openPhotoViewer === "function") openPhotoViewer(c.url, c.d.garment, { card: true });
        }));
      }
    }
    // Buttons that depend on how many cards are selected
    const copyBtn = document.getElementById("placardCopyBtn");
    if (copyBtn) copyBtn.hidden = n !== 1; // copying works for one picture at a time
    ["placardSendBtn", "placardDownloadBtn", "placardShareBtn"].forEach(id => { const b = document.getElementById(id); if (b) b.disabled = n === 0; });
    const hint = document.getElementById("placardHintText");
    if (hint) {
      const key = useShareSheet ? "placardHintShare"
        : onIPadCopy ? "placardHintCopyApp"
        : (canCopy && n === 1) ? "placardHintCopy" : "placardHintDownload";
      hint.textContent = t(key + (n > 1 ? "Multi" : ""), { n });
    }
    const countEl = document.getElementById("placardCount");
    if (countEl) countEl.textContent = n > 1 ? t("placardCountLabel", { n }) : "";
    setStatus("");
    ipadQueue = null;
    const nextBtn = document.getElementById("placardNextBtn");
    if (nextBtn) nextBtn.hidden = true;
  }

  // iPad: copy card i, open WhatsApp, and offer the next card (one picture can be pasted at a time).
  async function ipadCopyCard(cards, i) {
    const nextBtn = document.getElementById("placardNextBtn");
    // Start copying, then open WhatsApp in the same tap (both need the tap; waiting would lose it)
    const copying = navigator.clipboard.write([new ClipboardItem({ "image/png": cards[i].blob })]);
    // iPad switches back to WhatsApp each time; a computer keeps the WhatsApp tab from the first card
    if (typeof openWhatsAppLink === "function" && (i === 0 || onIPadCopy)) openWhatsAppLink("https://wa.me/");
    try {
      await copying;
    } catch {
      setStatus(t("placardCopyFailed"), true);
      return;
    }
    const n = cards.length;
    setStatus(n > 1 ? t("placardCopiedAppStep", { i: i + 1, n }) : t("placardCopiedApp"));
    ipadQueue = i + 1 < n ? { cards, next: i + 1 } : null;
    if (nextBtn) {
      nextBtn.hidden = !ipadQueue;
      if (ipadQueue) nextBtn.textContent = t("btnCopyNextCard", { i: i + 2, n });
    }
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
    // From the client's page nothing is ticked (usually one garment is sent): pick it above.
    // From a garment, that garment is ticked; a client with a single garment has it ticked.
    const initial = preselect && preselect.length ? preselect : (withValues.length === 1 ? [withValues[0].id] : []);
    state.selected = new Set(initial.filter(id => withValues.some(r => r.id === id)));
    const name = `${cust.firstName || ""} ${cust.lastName || ""}`.trim();
    // Phones/tablets: one "Send…" button = the share menu (the only way a web app can attach a
    // picture; pick WhatsApp there). Computers: one "Send on WhatsApp" = WhatsApp Web.
    // iPad: copy the card and open WhatsApp, from centred buttons (the share menu is cut off there)
    onIPadCopy = typeof isIPadDevice === "function" && isIPadDevice() && canCopy;
    useShareSheet = isTouch() && canShareAnyFiles && !onIPadCopy;
    ipadQueue = null;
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
            ${state.records.some(r => String(r.notes || "").trim()) ? `<label class="placard-option">
              <input type="checkbox" id="placardIncludeNotes" />
              <span>${escapeHtml(tx("Include notes"))}</span>
            </label>` : ""}
            <label class="placard-option">
              <input type="checkbox" id="placardShowName" checked />
              <span>${escapeHtml(t("placardShowName"))}</span>
            </label>
          </div>
          <p class="placard-status" id="placardStatus" role="status" aria-live="polite"></p>
          <button type="button" class="btn-couture placard-next-btn" id="placardNextBtn" hidden></button>
          <div class="modal-actions placard-actions">
            <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(onBack ? tx("← Back") : t("btnClose"))}</button>
            <button type="button" class="icon-btn" id="placardDownloadBtn">${escapeHtml(t("btnDownloadImage"))}</button>
            ${!useShareSheet && canCopy ? `<button type="button" class="icon-btn" id="placardCopyBtn">${escapeHtml(t("btnCopyImage"))}</button>` : ""}
            ${useShareSheet
              ? `<button type="button" class="btn-couture share-main-btn" id="placardSendBtn">${shareIcon} ${escapeHtml(tx("Share"))}</button>`
              : `${canShareAnyFiles || canCopy ? `<button type="button" class="btn-couture share-main-btn" id="placardShareBtn" title="${escapeHtml(t("btnShareOther"))}">${shareIcon} ${escapeHtml(tx("Share"))}</button>` : ""}`}
          </div>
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
    document.getElementById("placardIncludeNotes")?.addEventListener("change", refreshPreview);
    document.querySelectorAll(".placard-style-btn").forEach(btn => btn.addEventListener("click", () => {
      state.style = btn.dataset.style;
      document.querySelectorAll(".placard-style-btn").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
      refreshPreview();
    }));

    // Phones: "Send…" opens the device's share menu with the card pictures.
    document.getElementById("placardSendBtn")?.addEventListener("click", async () => {
      const cards = await selectedCards();
      if (cards.length && !(await shareFiles(cards))) setStatus(t("placardCopyFailed"), true);
    });
    // Share icon (computers): the device's share menu, for any app.
    // The share menu opens directly from the tap (cards are prepared beforehand), so iPad can
    // anchor it to this button rather than the top of the window.
    document.getElementById("placardShareBtn")?.addEventListener("click", async () => {
      const ready = state.readyCards && state.readyCards.length === state.selected.size ? state.readyCards : null;
      const cards = ready || await selectedCards();
      if (!cards.length) return;
      // Computers: the app's centred share panel. The Windows share window opens wherever Windows
      // puts it (a web page can't move it), so it is only the last choice, "More apps".
      if (typeof chooseShareTarget === "function") {
        const many = cards.length > 1;
        const choice = await chooseShareTarget({
          title: many ? t("placardTitleMulti") : t("placardTitle"),
          options: [
            ...(canCopy ? [{ value: "whatsapp", icon: "whatsapp", label: "WhatsApp",
              hint: many ? tx("Copies the cards one at a time and opens WhatsApp: paste each in the chat")
                         : tx("Copies the card and opens WhatsApp: paste it in the chat") }] : []),
            { value: "download", icon: "download", label: tx("Download"), hint: many ? tx("Saves each card as a picture") : tx("Saves the card as a picture") },
            ...(canShareFilesNow(cards.map(c => c.file)) ? [{ value: "more", icon: "more", label: tx("More apps…"), hint: tx("The Windows share window") }] : []),
          ],
        });
        if (choice === "whatsapp") await ipadCopyCard(cards, 0);
        else if (choice === "download") document.getElementById("placardDownloadBtn")?.click();
        else if (choice === "more" && !(await shareFiles(cards))) setStatus(t("placardCopyFailed"), true);
        return;
      }
      if (!(await shareFiles(cards))) setStatus(t("placardCopyFailed"), true);
    });
    // Several cards to WhatsApp: "Copy card 2 of 3" copies the next one and opens WhatsApp again
    document.getElementById("placardNextBtn")?.addEventListener("click", async () => {
      if (ipadQueue) await ipadCopyCard(ipadQueue.cards, ipadQueue.next);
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

    await refreshPreview();
  };

  // Diagram viewer (the icon on each garment tile): the garment's measurement drawing with
  // this client's values, and a Share button that opens the send window on the diagram style.
  window.openGarmentDiagram = async function (recordId, onBack = null) {
    const rec = await db.measurements.get(recordId);
    if (!rec || !TEMPLATE_OF[rec.garmentType]) return;
    const cust = await db.customers.get(rec.customerId);
    if (document.fonts?.ready) await document.fonts.ready;
    const d = toPlacardData(rec, cust);
    const blob = await new Promise(res => drawDiagramPlacard(d, true).toBlob(res, "image/png"));
    if (window._diagramViewUrl) URL.revokeObjectURL(window._diagramViewUrl); // the previous one
    const url = URL.createObjectURL(blob);
    window._diagramViewUrl = url; // kept while open, so the large view can still show it
    const name = cust ? `${cust.firstName || ""} ${cust.lastName || ""}`.trim() : "";
    openEditEntityModal({
      badgeText: d.garment,
      title: t("diagramViewTitle", { garment: d.garment }),
      subtitle: name,
      bodyHtml: `
        <div class="placard-view">
          <div class="placard-preview diagram-viewer">
            <span class="placard-zoom-wrap">
              <img src="${url}" alt="${escapeHtml(t("diagramViewTitle", { garment: d.garment }))}" id="diagramViewImg" />
              <button type="button" class="placard-zoom-btn" id="diagramZoomBtn" aria-label="${escapeHtml(tx("View larger"))}" title="${escapeHtml(tx("View larger"))}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6M11 8v6M8 11h6"/></svg></button>
            </span>
          </div>
          <div class="modal-actions" style="margin-top:16px;">
            <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(onBack ? tx("← Back") : t("btnClose"))}</button>
            <button type="button" class="btn-couture" id="diagramShareBtn" style="padding:11px 22px; font-size:0.86rem;">${escapeHtml(t("btnShareCard"))}</button>
          </div>
        </div>`
    });
    if (onBack) setEditModalBack(onBack);
    // Magnifier (or tap the card): the card large, to read every value
    // Pinch the card right here to zoom it (two fingers; one finger still scrolls the window)
    const viewImg = document.getElementById("diagramViewImg");
    const inlineZoom = typeof enablePinchZoom === "function" ? enablePinchZoom(viewImg) : null;
    const openLarge = () => {
      if (inlineZoom?.justGestured()) return; // end of a pinch, not a tap
      if (typeof openPhotoViewer === "function") openPhotoViewer(url, d.garment, { card: true });
    };
    document.getElementById("diagramZoomBtn")?.addEventListener("click", openLarge);
    document.getElementById("diagramViewImg")?.addEventListener("click", openLarge);
    document.getElementById("diagramShareBtn")?.addEventListener("click", async () => {
      state.style = "diagram";
      await window.openClientPlacards(rec.customerId, [recordId], () => window.openGarmentDiagram(recordId, onBack));
    });
  };

  // From one garment's pop-up: same window, that garment ticked, the client's others one tap away.
  window.openPlacard = async function (recordId, isCustom, fromProfileId = null) {
    let rec = isCustom ? await db.customMeasurements.get(recordId) : await db.measurements.get(recordId);
    if (!rec && !isCustom) { rec = await db.customMeasurements.get(recordId); isCustom = Boolean(rec); }
    if (!rec) return;
    await window.openClientPlacards(rec.customerId, [recordId], () => openGarmentView(recordId, isCustom, fromProfileId));
  };
})();
