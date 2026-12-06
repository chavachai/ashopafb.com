/* ==========================================================================
   FitFolio — Client Remote Measurement Intake Module (remote-intake.js)
   Uses existing Rich Romance palette variables, Supabase client, and Dexie DB.
   ========================================================================== */

(function () {
  // The field list older links used (short keys like "fullLength"). Kept only to show and
  // approve submissions that were sent through those links; new forms use the sheets below.
  const LEGACY_REMOTE_FIELDS = {
    Frock: [
      { key: "fullLength", label: "Full Length" },
      { key: "yokeLength", label: "Yoke / Body Length" },
      { key: "shoulder", label: "Shoulder" },
      { key: "chest", label: "Chest / Bust" },
      { key: "waist", label: "Waist" },
      { key: "hip", label: "Hip" },
      { key: "sleeveLength", label: "Sleeve Length" },
      { key: "sleeveRound", label: "Sleeve Loose / Round" },
      { key: "armhole", label: "Armhole" },
      { key: "frontNeck", label: "Front Neck Deep" },
      { key: "backNeck", label: "Back Neck Deep" }
    ],
    Blouse: [
      { key: "fullLength", label: "Blouse Length" },
      { key: "shoulder", label: "Shoulder" },
      { key: "chest", label: "Upper Chest" },
      { key: "bust", label: "Bust / Point Chest" },
      { key: "waist", label: "Waist" },
      { key: "apexPoint", label: "Shoulder to Apex Point" },
      { key: "sleeveLength", label: "Sleeve Length" },
      { key: "sleeveRound", label: "Sleeve Round" },
      { key: "armhole", label: "Armhole" },
      { key: "frontNeck", label: "Front Neck Deep" },
      { key: "backNeck", label: "Back Neck Deep" }
    ],
    Dress: [
      { key: "fullLength", label: "Top / Kurti Length" },
      { key: "shoulder", label: "Shoulder" },
      { key: "chest", label: "Chest" },
      { key: "waist", label: "Waist" },
      { key: "hip", label: "Hip" },
      { key: "slitOpen", label: "Side Slit Open" },
      { key: "sleeveLength", label: "Sleeve Length" },
      { key: "sleeveRound", label: "Sleeve Round" },
      { key: "armhole", label: "Armhole" },
      { key: "frontNeck", label: "Front Neck Deep" },
      { key: "backNeck", label: "Back Neck Deep" }
    ],
    Pant: [
      { key: "fullLength", label: "Pant Full Length" },
      { key: "ankleLength", label: "Ankle Length" },
      { key: "waist", label: "Pant Waist" },
      { key: "hip", label: "Hip Round" },
      { key: "thighRound", label: "Thigh Round" },
      { key: "kneeRound", label: "Knee Round" },
      { key: "ankleRound", label: "Ankle / Bottom Round" }
    ],
    Lehanga: [
      { key: "fullLength", label: "Lehanga Full Length" },
      { key: "waist", label: "Lehanga Waist" },
      { key: "hip", label: "Hip Round" },
      { key: "blouseLength", label: "Blouse / Crop Top Length" },
      { key: "chest", label: "Blouse Chest" },
      { key: "shoulder", label: "Shoulder" },
      { key: "sleeveLength", label: "Sleeve Length" }
    ],
    Tops: [
      { key: "shortTopLength", label: "Short Top Length" },
      { key: "cropTopLength", label: "Crop Top Length" },
      { key: "shoulder", label: "Shoulder" },
      { key: "chest", label: "Chest" },
      { key: "waist", label: "Waist" },
      { key: "sleeveLength", label: "Sleeve Length" },
      { key: "armhole", label: "Armhole" }
    ]
  };

  // The client's form asks for exactly what the boutique's own measurement sheets have: every
  // garment, the same measurement names, the same order and sections. Adding a field or a
  // garment to the sheets (app.js GARMENT_SECTIONS) adds it to the link automatically, and
  // approved values land in the right place because the names already match.
  const REMOTE_GARMENT_ORDER = [
    ...(typeof WOMEN_GARMENTS !== "undefined" ? WOMEN_GARMENTS : []),
    ...(typeof MEN_GARMENTS !== "undefined" ? MEN_GARMENTS : [])
  ];
  const REMOTE_GARMENT_FIELDS = typeof GARMENT_SECTIONS !== "undefined"
    ? Object.fromEntries(REMOTE_GARMENT_ORDER.filter(g => GARMENT_SECTIONS[g]).map(g => [g,
        GARMENT_SECTIONS[g].flatMap(([section, fields]) => fields.map(f => ({ key: f, label: f, section })))]))
    : LEGACY_REMOTE_FIELDS;
  // The fields to show for values a client sent (older links sent the old short keys).
  function fieldsForValues(g, values = {}) {
    const current = REMOTE_GARMENT_FIELDS[g] || [];
    const keys = Object.keys(values || {});
    if (!keys.length || keys.every(k => current.some(f => f.key === k))) return current;
    const legacy = LEGACY_REMOTE_FIELDS[g] || [];
    return keys.some(k => legacy.some(f => f.key === k)) ? legacy : current;
  }
  // A garment's fields grouped by sheet section, keeping each field's position (for input ids)
  function sectionsOf(g) {
    const out = [];
    (REMOTE_GARMENT_FIELDS[g] || []).forEach((f, i) => {
      const last = out[out.length - 1];
      if (last && last.section === f.section) last.fields.push([f, i]);
      else out.push({ section: f.section, fields: [[f, i]] });
    });
    return out;
  }

  const REMOTE_TO_TEMPLATE_KEY = {
    fullLength: "Full Length",
    yokeLength: "Yoke",
    shoulder: "Shoulder",
    chest: "Chest",
    bust: "Chest",
    waist: "Waist",
    hip: "Hip",
    sleeveLength: "Sleeve",
    sleeveRound: "Round",
    armhole: "Armhole",
    frontNeck: "Front Neck",
    backNeck: "Back Neck",
    apexPoint: "Front 1",
    ankleLength: "Ankle Length",
    thighRound: "Thigh Round",
    ankleRound: "Ankle Round",
    blouseLength: "Blouse Length",
    shortTopLength: "Short Top Length",
    cropTopLength: "Crop Top Length"
  };

  function normalizeRemoteValuesForTemplate(rawValues) {
    const normalized = {};
    if (!rawValues || typeof rawValues !== "object") return normalized;
    for (const [k, v] of Object.entries(rawValues)) {
      const targetKey = REMOTE_TO_TEMPLATE_KEY[k] || k;
      if (normalized[targetKey] === undefined) {
        normalized[targetKey] = v;
      }
    }
    return normalized;
  }

  function getSupabaseClient() {
    if (typeof supabaseClient !== "undefined" && supabaseClient) return supabaseClient;
    if (window._fitfolioSupabase) return window._fitfolioSupabase;
    return null;
  }

  const LINK_VALID_DAYS = 14;
  const BOUTIQUE_NAME = "Aaswani Fashion Boutique"; // used in messages staff send (WhatsApp etc.)
  const ZW = "\u200c"; // joins Telugu suffixes cleanly after the boutique name

  /* ---------------- Client page text (English / Telugu) ---------------- */
  const PORTAL_TEXT = {
    en: {
      opening: "Opening your measurement form…",
      usedTitle: "Already submitted",
      usedBody: "These measurements were sent to {b}. Each link works only once — if something needs changing, please contact the boutique.",
      expiredTitle: "This link has expired",
      expiredBody: "Links are valid for {d} days. Please ask {b} to send you a new one.",
      invalidTitle: "This link isn't valid",
      invalidBody: "It may be incomplete or an older link. Please ask {b} to send you a new one.",
      errorTitle: "Couldn't open the form",
      errorBody: "Please check your internet connection and try again.",
      retry: "Try again",
      badge: "Measurement form",
      hello: "Hello",
      intro: "Please enter your <strong>{g}</strong> measurements below and tap <strong>{send}</strong>. If you're not sure of a measurement, leave it blank.",
      send: "Send to {b}",
      sheetTitle: "{g} measurements",
      sheetSub: "Measure snugly over well-fitted clothing with a soft tape. Pick the unit your tape shows.",
      unitGroup: "Measurement unit",
      inches: "Inches (in)",
      cms: "Centimetres (cm)",
      email: "Your email *",
      emailHint: "So the boutique can confirm it was you.",
      notes: "Fit notes (optional)",
      notesPh: "e.g., slightly loose sleeves, padded blouse",
      notesFor: "Notes for your {g} (optional)",
      guide: "Where to measure — see the drawing",
      emptyGarmentAll: "{g} — not filled in (it won't be sent)",
      errBad: "Some measurements look wrong (they should be between 0 and {max} {u}). Please check the highlighted boxes.",
      errNone: "Please enter at least one measurement before sending.",
      errEmail: "Please enter a valid email address.",
      errGeneric: "Something went wrong. Please try again.",
      errServer: "Something went wrong on our side. Please try again in a moment, or contact {b}.",
      errOffline: "Couldn't send — please check your internet connection and try again.",
      sending: "Sending…",
      emptyTitle: "Send with some boxes empty?",
      emptyOne: "You haven't filled in this measurement:",
      emptyMany: "You haven't filled in these {n} measurements:",
      emptyNote: "That's fine if you're not sure — the boutique can take them at your fitting. This link can only be used once.",
      sendAnyway: "Send anyway",
      goBack: "Go back and fill in",
      thanks: "Thank you",
      downloadCopy: "Download a copy",
      downloadAll: "Download all ({n})",
      downloadOne: "Download {g}",
      downloadMultiDone: "Saving {n} pictures to your downloads. If your browser asks, choose “Allow” for multiple downloads.",
      cardTitle: "Your measurements",
      cardName: "Name",
      cardSent: "Sent",
      cardSaved: "Saved",
      downloadDone: "Saved to your downloads.",
      sentBodyAt: "Your {g} measurements were sent to {b} on {when}. This is a copy for your reference — it can't be changed.",
      sentBody: "Your {g} measurements were sent to {b}. This is a copy for your reference — it can't be changed.",
      fitNotes: "Fit notes",
      fineprint: "This copy stays visible for 24 hours after sending.",
      corrDone: "✓ You've asked for a new link. {b} will get back to you.",
      corrToggle: "Made a mistake, or want to add something?",
      corrChoose: "What would you like to do?",
      noteOpt: "Send a note",
      noteOptSub: "For a small fix or an extra wish (up to 2 notes). It's added to your garment's notes for the boutique.",
      linkOpt: "Ask for a new link",
      linkOptSub: "To enter your measurements again. The boutique will send you a new link.",
      noteFor: "Which garment is this note for?",
      notePh: "e.g., Waist should be 30, not 32 · Please keep the sleeves a little loose",
      noteSend: "Send note",
      noteSent: "✓ Note sent. The boutique will see it with your {g} measurements.",
      notesSentTitle: "Notes you sent",
      noteTooMany: "You've already sent 2 notes. For anything else, please contact {b} directly.",
      corrAllUsed: "You've sent your notes and asked for a new link. For anything else, please contact {b} directly.",
      corrExplain: "Measurements can't be changed after sending, because the boutique may already have started work. Tell them what's wrong and they'll send you a new link.",
      corrPh: "e.g., Waist should be 30, not 32",
      cancel: "Cancel",
      corrSend: "Ask for a new link",
      corrNeedNote: "Please tell the boutique what needs correcting.",
      corrTooLate: "It's been more than 24 hours — please contact {b} directly.",
      corrFail: "Couldn't send the request. Please try again.",
      corrServer: "Couldn't send the request right now. Please contact {b} directly."
    },
    te: {
      opening: "మీ కొలతల ఫారం తెరుస్తోంది…",
      usedTitle: "ఇప్పటికే పంపారు",
      usedBody: `ఈ కొలతలు ఇప్పటికే {b}${ZW}కు పంపబడ్డాయి. ప్రతి లింక్ ఒక్కసారి మాత్రమే పనిచేస్తుంది — ఏదైనా మార్చాలంటే దయచేసి బొటిక్‌ను సంప్రదించండి.`,
      expiredTitle: "ఈ లింక్ గడువు ముగిసింది",
      expiredBody: `లింక్‌లు {d} రోజులు మాత్రమే పనిచేస్తాయి. కొత్త లింక్ పంపమని దయచేసి {b}${ZW}ను అడగండి.`,
      invalidTitle: "ఈ లింక్ చెల్లదు",
      invalidBody: `ఇది అసంపూర్ణమైన లేదా పాత లింక్ కావచ్చు. కొత్త లింక్ పంపమని దయచేసి {b}${ZW}ను అడగండి.`,
      errorTitle: "ఫారం తెరవలేకపోయాం",
      errorBody: "దయచేసి మీ ఇంటర్నెట్ కనెక్షన్ తనిఖీ చేసి మళ్ళీ ప్రయత్నించండి.",
      retry: "మళ్ళీ ప్రయత్నించండి",
      badge: "కొలతల ఫారం",
      hello: "నమస్తే",
      intro: "దయచేసి మీ <strong>{g}</strong> కొలతలను క్రింద నమోదు చేసి <strong>{send}</strong> నొక్కండి. ఏదైనా కొలత ఖచ్చితంగా తెలియకపోతే ఖాళీగా వదిలేయండి.",
      send: `{b}${ZW}కు పంపండి`,
      sheetTitle: "{g} కొలతలు",
      sheetSub: "బాగా సరిపోయే దుస్తులపై మెత్తని టేప్‌తో కొలవండి. మీ టేప్‌లో ఉన్న యూనిట్‌ను ఎంచుకోండి.",
      unitGroup: "కొలత యూనిట్",
      inches: "అంగుళాలు (in)",
      cms: "సెంటీమీటర్లు (cm)",
      email: "మీ ఈమెయిల్ *",
      emailHint: "మీరే పంపారని బొటిక్ నిర్ధారించుకోవడానికి.",
      notes: "ఫిట్ గమనికలు (ఐచ్ఛికం)",
      notesPh: "ఉదా: స్లీవ్స్ కొంచెం లూజ్‌గా, ప్యాడెడ్ బ్లౌజ్",
      notesFor: "మీ {g} కోసం గమనికలు (ఐచ్ఛికం)",
      guide: "ఎక్కడ కొలవాలి — చిత్రం చూడండి",
      emptyGarmentAll: "{g} — నింపలేదు (ఇది పంపబడదు)",
      errBad: "కొన్ని కొలతలు తప్పుగా ఉన్నాయి (0 నుండి {max} {u} మధ్య ఉండాలి). దయచేసి గుర్తించిన బాక్సులను తనిఖీ చేయండి.",
      errNone: "పంపే ముందు కనీసం ఒక కొలతను నమోదు చేయండి.",
      errEmail: "దయచేసి సరైన ఈమెయిల్ చిరునామాను నమోదు చేయండి.",
      errGeneric: "ఏదో తప్పు జరిగింది. దయచేసి మళ్ళీ ప్రయత్నించండి.",
      errServer: `మా వైపు ఏదో సమస్య వచ్చింది. కొద్దిసేపటి తర్వాత మళ్ళీ ప్రయత్నించండి, లేదా {b}${ZW}ను సంప్రదించండి.`,
      errOffline: "పంపలేకపోయాం — దయచేసి మీ ఇంటర్నెట్ కనెక్షన్ తనిఖీ చేసి మళ్ళీ ప్రయత్నించండి.",
      sending: "పంపుతోంది…",
      emptyTitle: "కొన్ని బాక్సులు ఖాళీగా ఉన్నాయి — అలాగే పంపాలా?",
      emptyOne: "ఈ కొలతను నింపలేదు:",
      emptyMany: "ఈ {n} కొలతలను నింపలేదు:",
      emptyNote: "ఖచ్చితంగా తెలియకపోతే పర్వాలేదు — ఫిట్టింగ్ సమయంలో బొటిక్ వాటిని కొలుస్తుంది. ఈ లింక్ ఒక్కసారి మాత్రమే పనిచేస్తుంది.",
      sendAnyway: "అలాగే పంపండి",
      goBack: "వెనక్కి వెళ్ళి నింపండి",
      thanks: "ధన్యవాదాలు",
      downloadCopy: "కాపీ డౌన్‌లోడ్ చేయండి",
      downloadAll: "అన్నీ డౌన్‌లోడ్ చేయండి ({n})",
      downloadOne: "{g} డౌన్‌లోడ్ చేయండి",
      downloadMultiDone: "{n} చిత్రాలు మీ డౌన్‌లోడ్స్‌లో సేవ్ అవుతున్నాయి. బ్రౌజర్ అడిగితే, ఎక్కువ డౌన్‌లోడ్‌లకు “అనుమతించు” ఎంచుకోండి.",
      cardTitle: "మీ కొలతలు",
      cardName: "పేరు",
      cardSent: "పంపిన సమయం",
      cardSaved: "సేవ్ చేసిన సమయం",
      downloadDone: "మీ డౌన్‌లోడ్స్‌లో సేవ్ అయ్యింది.",
      sentBodyAt: `మీ {g} కొలతలు {when}న {b}${ZW}కు పంపబడ్డాయి. ఇది మీ సూచన కోసం ఒక కాపీ — దీన్ని మార్చలేరు.`,
      sentBody: `మీ {g} కొలతలు {b}${ZW}కు పంపబడ్డాయి. ఇది మీ సూచన కోసం ఒక కాపీ — దీన్ని మార్చలేరు.`,
      fitNotes: "ఫిట్ గమనికలు",
      fineprint: "పంపిన తర్వాత 24 గంటల వరకు ఈ కాపీ కనిపిస్తుంది.",
      corrDone: "✓ మీరు కొత్త లింక్ కోసం అడిగారు. {b} మిమ్మల్ని సంప్రదిస్తుంది.",
      corrToggle: "పొరపాటు జరిగిందా, లేదా ఏదైనా చెప్పాలా?",
      corrChoose: "మీరు ఏమి చేయాలనుకుంటున్నారు?",
      noteOpt: "గమనిక పంపండి",
      noteOptSub: "చిన్న సవరణ లేదా అదనపు కోరిక కోసం (గరిష్ఠంగా 2 గమనికలు). ఇది బొటిక్ కోసం మీ దుస్తు గమనికలలో చేరుతుంది.",
      linkOpt: "కొత్త లింక్ అడగండి",
      linkOptSub: "మీ కొలతలను మళ్ళీ నమోదు చేయడానికి. బొటిక్ మీకు కొత్త లింక్ పంపుతుంది.",
      noteFor: "ఈ గమనిక ఏ దుస్తు కోసం?",
      notePh: "ఉదా: నడుము 32 కాదు, 30 · స్లీవ్స్ కొంచెం లూజ్‌గా ఉంచండి",
      noteSend: "గమనిక పంపండి",
      noteSent: "✓ గమనిక పంపబడింది. మీ {g} కొలతలతో పాటు బొటిక్ దీన్ని చూస్తుంది.",
      notesSentTitle: "మీరు పంపిన గమనికలు",
      noteTooMany: `మీరు ఇప్పటికే 2 గమనికలు పంపారు. ఇంకేమైనా ఉంటే దయచేసి నేరుగా {b}${ZW}ను సంప్రదించండి.`,
      corrAllUsed: `మీరు గమనికలు పంపారు మరియు కొత్త లింక్ అడిగారు. ఇంకేమైనా ఉంటే దయచేసి నేరుగా {b}${ZW}ను సంప్రదించండి.`,
      corrExplain: "పంపిన తర్వాత కొలతలను మార్చలేరు, ఎందుకంటే బొటిక్ ఇప్పటికే పని మొదలుపెట్టి ఉండవచ్చు. ఏది తప్పో తెలియజేయండి, వారు మీకు కొత్త లింక్ పంపుతారు.",
      corrPh: "ఉదా: నడుము 32 కాదు, 30 ఉండాలి",
      cancel: "రద్దు చేయండి",
      corrSend: "కొత్త లింక్ అడగండి",
      corrNeedNote: "ఏది సరిచేయాలో దయచేసి బొటిక్‌కు తెలియజేయండి.",
      corrTooLate: `24 గంటలు దాటింది — దయచేసి నేరుగా {b}${ZW}ను సంప్రదించండి.`,
      corrFail: "అభ్యర్థన పంపలేకపోయాం. దయచేసి మళ్ళీ ప్రయత్నించండి.",
      corrServer: `ప్రస్తుతం అభ్యర్థన పంపలేకపోయాం. దయచేసి నేరుగా {b}${ZW}ను సంప్రదించండి.`
    }
  };

  // Telugu names for the measurements on the client form (keyed by the English label)
  const FIELD_LABEL_TE = {
    "Full Length": "పూర్తి పొడవు",
    "Yoke / Body Length": "యోక్ / బాడీ పొడవు",
    "Shoulder": "భుజం (షోల్డర్)",
    "Chest / Bust": "ఛాతీ / బస్ట్",
    "Waist": "నడుము",
    "Hip": "తుంటి",
    "Sleeve Length": "స్లీవ్ పొడవు",
    "Sleeve Loose / Round": "స్లీవ్ లూజ్ / చుట్టుకొలత",
    "Armhole": "చంక రంధ్రం (ఆర్మ్‌హోల్)",
    "Front Neck Deep": "ముందు మెడ లోతు",
    "Back Neck Deep": "వెనుక మెడ లోతు",
    "Blouse Length": "బ్లౌజ్ పొడవు",
    "Upper Chest": "పై ఛాతీ",
    "Bust / Point Chest": "బస్ట్ / పాయింట్ ఛాతీ",
    "Shoulder to Apex Point": "భుజం నుండి అపెక్స్ పాయింట్",
    "Sleeve Round": "స్లీవ్ చుట్టుకొలత",
    "Top / Kurti Length": "టాప్ / కుర్తీ పొడవు",
    "Chest": "ఛాతీ",
    "Side Slit Open": "సైడ్ స్లిట్ ఓపెన్",
    "Pant Full Length": "ప్యాంట్ పూర్తి పొడవు",
    "Ankle Length": "యాంకిల్ పొడవు",
    "Pant Waist": "ప్యాంట్ నడుము",
    "Hip Round": "తుంటి చుట్టుకొలత",
    "Thigh Round": "తొడ చుట్టుకొలత",
    "Knee Round": "మోకాలి చుట్టుకొలత",
    "Ankle / Bottom Round": "యాంకిల్ / బాటమ్ చుట్టుకొలత",
    "Lehanga Full Length": "లెహంగా పూర్తి పొడవు",
    "Lehanga Waist": "లెహంగా నడుము",
    "Blouse / Crop Top Length": "బ్లౌజ్ / క్రాప్ టాప్ పొడవు",
    "Blouse Chest": "బ్లౌజ్ ఛాతీ",
    "Short Top Length": "షార్ట్ టాప్ పొడవు",
    "Crop Top Length": "క్రాప్ టాప్ పొడవు"
  };

  const portalLang = () => (typeof currentLang !== "undefined" && currentLang === "te" ? "te" : "en");
  const boutiqueName = () => (typeof t === "function" ? t("brandName") : BOUTIQUE_NAME);
  function pt(key, vars = {}) {
    let s = (PORTAL_TEXT[portalLang()] || PORTAL_TEXT.en)[key] || PORTAL_TEXT.en[key] || key;
    const all = { b: boutiqueName(), d: LINK_VALID_DAYS, ...vars };
    Object.entries(all).forEach(([k, v]) => { s = s.split(`{${k}}`).join(String(v)); });
    return s;
  }
  // Same as pt(), but HTML-escapes the substituted values (for strings that contain markup).
  function ptHtml(key, vars = {}) {
    const safe = {};
    Object.entries({ b: boutiqueName(), ...vars }).forEach(([k, v]) => { safe[k] = k === "send" ? v : escapeHtml(String(v)); });
    return pt(key, safe);
  }
  const fieldLabel_ = (label) => (portalLang() === "te" && FIELD_LABEL_TE[label])
    || (typeof fieldLabel === "function" ? fieldLabel(label) : label);
  const garmentLabel = (g) => (typeof garmentName === "function" ? garmentName(g) : g);
  const spinnerHtml = () => `<div class="intake-state"><div class="intake-spinner" aria-hidden="true"></div><p>${escapeHtml(pt("opening"))}</p></div>`;

  // Errors we wrote for the client. Anything else (database/server errors) is never shown
  // to the client as-is: they get a plain message and the details go to the console.
  class ClientMessage extends Error {}
  function clientErrorText(err, fallback) {
    if (err instanceof ClientMessage) return err.message;
    if (err) console.warn("[FitFolio intake]", err);
    if (!navigator.onLine || (err && /fetch|network|offline/i.test(err.message || ""))) return pt("errOffline");
    return fallback;
  }

  function newIntakeCode() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
    const b = new Uint8Array(16);
    window.crypto.getRandomValues(b);
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    const h = Array.from(b, x => x.toString(16).padStart(2, "0")).join("");
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  }

  // A link only works for clients if the app is online at a public address.
  function isLinkShareable() {
    const host = window.location.hostname || "";
    if (window.location.protocol === "file:") return false;
    return !/^(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host) && !host.endsWith(".local");
  }

  /* ------------------------------------------------------------------------
     1. CLIENT-FACING FORM (opened via ?intake=<one-time code>)
     ------------------------------------------------------------------------ */
  // What the client page is showing, so it can be re-drawn in the other language
  // (EN / తెలుగు) without losing anything typed.
  const portal = { view: null, token: null, info: null, status: null, justSent: false, correctionRequested: false };

  function checkAndRenderClientPortal() {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("intake");
    if (!token) return false;

    // Hide studio chrome so the client only sees the form
    ["navTabs", "syncNowBtn", "mobileBottomNav", "profileMenuRoot"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = "none";
    });
    const syncPill = document.querySelector(".sync-pill");
    if (syncPill) syncPill.style.display = "none";

    // First visit on a Telugu phone: start in Telugu (the client can still switch).
    try {
      if (typeof LANG_STORAGE_KEY !== "undefined" && !localStorage.getItem(LANG_STORAGE_KEY)
          && /^te\b/i.test(navigator.language || "") && typeof setLanguage === "function") {
        setLanguage("te");
      }
    } catch (_) { /* storage blocked */ }

    // Re-draw the client page whenever the language is switched.
    if (typeof window.setLanguage === "function" && !window.setLanguage._portalHooked) {
      const original = window.setLanguage;
      window.setLanguage = function (lang) {
        original(lang);
        rerenderPortal();
      };
      window.setLanguage._portalHooked = true;
    }

    const main = document.querySelector("main.page-wrap");
    if (!main) return true;
    main.innerHTML = `
      <section class="intake-portal" style="max-width:860px;margin:0 auto;">
        <div class="sheet-card" id="intakePortalCard">${spinnerHtml()}</div>
      </section>`;

    portal.token = token;
    loadClientPortal(token);
    return true;
  }

  function rerenderPortal() {
    if (portal.view === "form") {
      renderPortalForm(portal.token, portal.info, captureFormDraft());
    } else if (portal.view === "summary") {
      // Keep notes sent since the page loaded, and anything typed in the open box
      const corrOpen = document.getElementById("corrForm") && !document.getElementById("corrForm").hidden;
      const typed = { note: document.getElementById("corrNoteText")?.value || "", link: document.getElementById("corrNote")?.value || "" };
      const sentItems = portal.items;
      const info = { ...portal.info, correction_requested: portal.correctionRequested };
      if (Array.isArray(info.items) && sentItems) info.items = info.items.map(it => ({ ...it, followups: sentItems.find(x => x.garment === it.garment)?.followups || it.followups }));
      renderSubmittedSummary(portal.token, info, portal.justSent);
      if (corrOpen) {
        document.getElementById("corrToggle")?.click();
        if (typed.note) { document.querySelector('.intake-corr-choice[data-mode="note"]')?.click(); document.getElementById("corrNoteText").value = typed.note; }
        else if (typed.link) { document.querySelector('.intake-corr-choice[data-mode="link"]')?.click(); document.getElementById("corrNote").value = typed.link; }
      }
    } else if (portal.view === "message") {
      renderPortalMessage(portal.status, portal.token);
    } else if (portal.view === "loading") {
      const card = document.getElementById("intakePortalCard");
      if (card) card.innerHTML = spinnerHtml();
    }
  }

  // Everything typed so far (used when switching language).
  function captureFormDraft() {
    const card = document.getElementById("intakePortalCard");
    const draft = { values: {}, notes: {}, unit: card?.querySelector(".unit-btn.active")?.dataset.unit };
    card?.querySelectorAll(".measure-cell input").forEach(inp => { draft.values[inp.id] = inp.value; });
    card?.querySelectorAll("textarea[data-notes-for]").forEach(ta => { draft.notes[ta.dataset.notesFor] = ta.value; });
    draft.email = document.getElementById("rm_email")?.value || "";
    return draft;
  }

  async function loadClientPortal(token) {
    portal.view = "loading";
    const sb = getSupabaseClient();
    if (!sb) return renderPortalMessage("error", token);
    try {
      const { data, error } = await sb.rpc("fitfolio_get_intake", { p_token: token });
      if (error) throw error;
      if (data && data.status === "used" && data.show) return renderSubmittedSummary(token, data, false);
      if (!data || data.status !== "active") return renderPortalMessage((data && data.status) || "invalid", token);
      renderPortalForm(token, data);
    } catch (err) {
      console.warn("[FitFolio intake]", err);
      renderPortalMessage("error", token);
    }
  }

  function renderPortalMessage(status, token) {
    const card = document.getElementById("intakePortalCard");
    if (!card) return;
    const known = ["used", "expired", "invalid", "error"];
    const st = known.includes(status) ? status : "invalid";
    Object.assign(portal, { view: "message", status: st });
    card.innerHTML = `
      <div class="intake-state">
        <div class="intake-state-icon ${st === "used" ? "is-ok" : ""}" aria-hidden="true">${st === "used" ? "✓" : "!"}</div>
        <h3>${escapeHtml(pt(`${st}Title`))}</h3>
        <p>${escapeHtml(pt(`${st}Body`))}</p>
        ${st === "error" ? `<button type="button" class="btn-couture" id="intakeRetryBtn">${escapeHtml(pt("retry"))}</button>` : ""}
      </div>`;
    const retry = document.getElementById("intakeRetryBtn");
    if (retry) retry.addEventListener("click", () => {
      card.innerHTML = spinnerHtml();
      loadClientPortal(token);
    });
  }

  const listJoin = (items) => {
    const and = portalLang() === "te" ? " మరియు " : " and ";
    return items.length <= 1 ? (items[0] || "") : `${items.slice(0, -1).join(", ")}${and}${items[items.length - 1]}`;
  };
  const linkGarments = (info) => {
    const list = Array.isArray(info.garments) && info.garments.length ? info.garments : [info.garment];
    return list.filter(g => REMOTE_GARMENT_FIELDS[g]);
  };

  function renderPortalForm(token, info, draft = null) {
    const card = document.getElementById("intakePortalCard");
    const garments = linkGarments(info);
    if (!garments.length) return renderPortalMessage("invalid", token);
    let unit = (draft && draft.unit) || (info.unit === "cm" ? "cm" : "in");
    const firstName = info.name || "";
    const gList = listJoin(garments.map(garmentLabel));
    Object.assign(portal, { view: "form", info });
    const dv = (id) => escapeHtml((draft && draft.values && draft.values[id]) || "");

    card.innerHTML = `
      <div class="client-details-plum-panel" style="margin-bottom:26px;">
        <span class="step-badge">${escapeHtml(pt("badge"))}</span>
        <h2 style="font-size:1.75rem;font-weight:800;margin-bottom:6px;">${escapeHtml(pt("hello"))}${firstName ? `, ${escapeHtml(firstName)}` : ""}</h2>
        <p style="opacity:0.92;font-size:0.95rem;">${ptHtml("intro", { g: gList, send: escapeHtml(pt("send")) })}</p>
      </div>

      <div class="intake-unit-bar">
        <span class="atelier-sheet-sub">${escapeHtml(pt("sheetSub"))}</span>
        <div class="unit-toggle" role="group" aria-label="${escapeHtml(pt("unitGroup"))}">
          <button type="button" class="unit-btn ${unit === "in" ? "active" : ""}" data-unit="in">${escapeHtml(pt("inches"))}</button>
          <button type="button" class="unit-btn ${unit === "cm" ? "active" : ""}" data-unit="cm">${escapeHtml(pt("cms"))}</button>
        </div>
      </div>

      <form id="remoteClientIntakeForm" novalidate>
        ${garments.map(g => `
          <section class="intake-garment" data-garment="${g}">
            <h3 class="intake-garment-title">${escapeHtml(pt("sheetTitle", { g: garmentLabel(g) }))}</h3>
            ${typeof window.drawGarmentGuide === "function" && window.garmentHasDiagram?.(g) ? `
            <details class="intake-guide" data-guide="${escapeHtml(g)}">
              <summary>${escapeHtml(pt("guide"))}</summary>
              <img alt="${escapeHtml(pt("guide"))}" />
            </details>` : ""}
            ${sectionsOf(g).map(({ section, fields }, si, all) => `
            ${all.length > 1 && section && typeof t === "function" ? `<h4 class="intake-section-title">${escapeHtml(t(section))}</h4>` : ""}
            <div class="measure-grid" style="margin-bottom:14px;">
              ${fields.map(([f, i]) => {
                const id = `rm_${g}_${i}`;
                return `
                <div class="measure-cell" data-key="${escapeHtml(f.key)}">
                  <label for="${id}">${escapeHtml(fieldLabel_(f.label))}</label>
                  <div class="measure-input-row">
                    <input type="text" inputmode="decimal" id="${id}" placeholder="0.0" autocomplete="off" value="${dv(id)}" />
                    <span class="unit-suffix remote-unit-label">${unit}</span>
                  </div>
                </div>`;
              }).join("")}
            </div>`).join("")}
            <div class="floating-field">
              <label for="rm_notes_${g}">${escapeHtml(pt("notesFor", { g: garmentLabel(g) }))}</label>
              <textarea id="rm_notes_${g}" data-notes-for="${g}" class="lux-input" rows="2" maxlength="500"
                        placeholder="${escapeHtml(pt("notesPh"))}">${escapeHtml((draft && draft.notes && draft.notes[g]) || "")}</textarea>
            </div>
          </section>`).join("")}

        <div class="floating-field intake-email">
          <label for="rm_email">${escapeHtml(pt("email"))}</label>
          <input type="email" id="rm_email" name="email" class="lux-input" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false"
                 placeholder="you@example.com" value="${escapeHtml((draft && draft.email) || "")}" />
          <div class="field-hint">${escapeHtml(pt("emailHint"))}</div>
        </div>

        <div class="field-hint is-error" id="remoteFormError" hidden></div>

        <div class="form-footer-actions">
          <button type="submit" id="remoteSubmitBtn" class="btn-couture">${escapeHtml(pt("send"))} →</button>
        </div>
      </form>`;

    card.querySelectorAll(".unit-btn").forEach(btn => btn.addEventListener("click", () => {
      unit = btn.dataset.unit;
      card.querySelectorAll(".unit-btn").forEach(b => b.classList.toggle("active", b === btn));
      card.querySelectorAll(".remote-unit-label").forEach(el => { el.textContent = unit; });
    }));
    card.querySelectorAll(".measure-cell input").forEach(inp => inp.addEventListener("input", () => {
      inp.value = inp.value.replace(/,/g, ".").replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1");
      inp.closest(".measure-cell").classList.remove("field-error");
    }));
    document.getElementById("rm_email").addEventListener("input", e => e.target.classList.remove("field-error"));
    // "Where to measure": the boutique's drawing of the garment, drawn when first opened
    card.querySelectorAll("details.intake-guide").forEach(d => d.addEventListener("toggle", async () => {
      const img = d.querySelector("img");
      if (!d.open || img.dataset.ready) return;
      img.dataset.ready = "1";
      if (document.fonts?.ready) await document.fonts.ready;
      const canvas = window.drawGarmentGuide(d.dataset.guide);
      if (canvas) img.src = canvas.toDataURL("image/png");
    }));

    const form = document.getElementById("remoteClientIntakeForm");
    const errBox = document.getElementById("remoteFormError");
    const showError = (msg) => {
      errBox.textContent = msg || "";
      errBox.hidden = !msg;
      if (msg) errBox.scrollIntoView({ behavior: "smooth", block: "center" });
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      showError("");
      const maxVal = unit === "cm" ? 300 : 120;
      const items = [];
      const emptyLines = [];
      let bad = false;

      garments.forEach(g => {
        const values = {};
        const emptyHere = [];
        REMOTE_GARMENT_FIELDS[g].forEach((f, i) => {
          const inp = document.getElementById(`rm_${g}_${i}`);
          const raw = (inp.value || "").trim();
          if (!raw) { emptyHere.push(fieldLabel_(f.label)); return; }
          const n = Number(raw);
          if (!Number.isFinite(n) || n <= 0 || n > maxVal) { inp.closest(".measure-cell").classList.add("field-error"); bad = true; return; }
          values[f.key] = n;
        });
        const notes = (document.getElementById(`rm_notes_${g}`)?.value || "").trim();
        if (Object.keys(values).length) {
          items.push({ garment: g, values, notes });
          emptyHere.forEach(lbl => emptyLines.push(`${garmentLabel(g)}: ${lbl}`));
        } else {
          emptyLines.push(pt("emptyGarmentAll", { g: garmentLabel(g) }));
        }
      });

      const emailEl = document.getElementById("rm_email");
      const email = emailEl.value.trim();
      if (bad) return showError(pt("errBad", { max: maxVal, u: unit }));
      if (!items.length) return showError(pt("errNone"));
      if (!(typeof isValidEmail === "function" ? isValidEmail(email) : /^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(email))) {
        emailEl.classList.add("field-error");
        emailEl.focus();
        return showError(pt("errEmail"));
      }
      if (emptyLines.length) {
        const ok = await confirmEmptyFields(emptyLines);
        if (!ok) return;
      }

      const submitBtn = document.getElementById("remoteSubmitBtn");
      submitBtn.disabled = true;
      submitBtn.textContent = pt("sending");
      try {
        const sb = getSupabaseClient();
        if (!sb) throw new Error("offline");
        let { data, error } = await sb.rpc("fitfolio_submit_intake_multi", {
          p_token: token, p_items: items, p_unit: unit, p_email: email
        });
        // Database still on the older version (single garment only).
        if (error && items.length === 1 && /submit_intake_multi|schema cache|function/i.test(error.message || "")) {
          ({ data, error } = await sb.rpc("fitfolio_submit_intake", {
            p_token: token, p_values: items[0].values, p_unit: unit, p_notes: items[0].notes, p_email: email
          }));
        }
        if (error) throw error;
        if (!data || !data.ok) {
          const st = data && data.status;
          if (st === "used" || st === "expired" || st === "invalid") return renderPortalMessage(st, token);
          if (st === "bad_email") { emailEl.classList.add("field-error"); throw new ClientMessage(pt("errEmail")); }
          throw new ClientMessage(pt("errGeneric"));
        }
        renderSubmittedSummary(token, {
          name: firstName,
          items: items.map(it => ({ ...it, unit })),
          submitted_at: new Date().toISOString(),
          correction_requested: false
        }, true);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = `${pt("send")} →`;
        showError(clientErrorText(err, pt("errServer")));
      }
    });
  }

  // Read-only copy of what was sent (shown right after sending, and when the link is
  // reopened within 24 hours). Clients can't edit — they can only ask for a new link.
  function renderSubmittedSummary(token, info, justSent) {
    const card = document.getElementById("intakePortalCard");
    if (!card) return;
    Object.assign(portal, { view: "summary", info, justSent, correctionRequested: Boolean(info.correction_requested) });
    // Older single-garment responses have garment/values at the top level.
    const items = Array.isArray(info.items) && info.items.length
      ? info.items
      : [{ garment: info.garment, unit: info.unit, values: info.values, notes: info.notes }];
    const sentAt = info.submitted_at ? new Date(info.submitted_at) : null;
    const sentText = sentAt && !isNaN(sentAt)
      ? sentAt.toLocaleString(portalLang() === "te" ? "te-IN" : "en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })
      : "";
    const gList = listJoin(items.map(it => garmentLabel(it.garment)));

    const canDownload = typeof window.drawMeasurementCardBlob === "function";
    const DL_ICON = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/></svg>';
    const sections = items.map((it, idx) => {
      const unit = it.unit === "cm" ? "cm" : "in";
      const values = it.values || {};
      const rows = fieldsForValues(it.garment, values).filter(f => values[f.key] !== undefined && values[f.key] !== "").map(f => `
        <div class="intake-sum-row">
          <span>${escapeHtml(fieldLabel_(f.label))}</span>
          <strong>${escapeHtml(String(values[f.key]))} ${unit}</strong>
        </div>`).join("");
      return `
        <div class="intake-summary">
          ${items.length > 1 ? `<div class="intake-sum-head">
            <h4 class="intake-sum-title">${escapeHtml(garmentLabel(it.garment))}</h4>
            ${canDownload ? `<button type="button" class="intake-sum-dl" data-idx="${idx}" aria-label="${escapeHtml(pt("downloadOne", { g: garmentLabel(it.garment) }))}" title="${escapeHtml(pt("downloadOne", { g: garmentLabel(it.garment) }))}">${DL_ICON}</button>` : ""}
          </div>` : ""}
          <div class="intake-sum-grid">${rows}</div>
          ${it.notes ? `<div class="intake-sum-notes"><span>${escapeHtml(pt("fitNotes"))}</span>${escapeHtml(it.notes)}</div>` : ""}
        </div>`;
    }).join("");

    card.innerHTML = `
      <div class="intake-state" style="padding-bottom:18px;">
        <div class="intake-state-icon is-ok" aria-hidden="true">✓</div>
        <h3>${justSent ? `${escapeHtml(pt("thanks"))}${info.name ? `, ${escapeHtml(info.name)}` : ""}!` : escapeHtml(pt("usedTitle"))}</h3>
        <p>${escapeHtml(sentText ? pt("sentBodyAt", { g: gList, when: sentText }) : pt("sentBody", { g: gList }))}</p>
      </div>
      ${sections}
      ${canDownload ? `
      <div class="intake-download">
        <button type="button" class="icon-btn intake-download-btn" id="intakeDownloadBtn">
          ${DL_ICON}
          ${escapeHtml(items.length > 1 ? pt("downloadAll", { n: items.length }) : pt("downloadCopy"))}</button>
        <span class="intake-download-status" id="intakeDownloadStatus" role="status" aria-live="polite"></span>
      </div>` : ""}
      <div class="intake-correction" id="intakeCorrection"></div>
      <p class="intake-fineprint">${escapeHtml(pt("fineprint"))}</p>`;

    portal.items = items.map(it => ({ garment: it.garment, followups: Array.isArray(it.followups) ? [...it.followups] : [] }));
    renderCorrectionBox(token, Boolean(info.correction_requested));

    // Download: each garment is its own picture card (like the boutique's measurement cards).
    const labels = { brand: boutiqueName(), title: pt("cardTitle"), client: pt("cardName"), notes: pt("fitNotes"), updated: pt("cardSent"), created: pt("cardSaved") };
    const stamp = (info.submitted_at || new Date().toISOString()).slice(0, 10);
    const cardFile = async (it) => {
      const unit = it.unit === "cm" ? "cm" : "in";
      const values = it.values || {};
      const blob = await window.drawMeasurementCardBlob({
        clientName: info.name || "", nickname: "",
        garment: garmentLabel(it.garment),
        unitName: unit === "cm" ? (portalLang() === "te" ? "సెంటీమీటర్లు" : "centimetres") : (portalLang() === "te" ? "అంగుళాలు" : "inches"),
        rows: fieldsForValues(it.garment, values).filter(f => values[f.key] !== undefined && values[f.key] !== "")
          .map(f => [fieldLabel_(f.label), `${values[f.key]} ${unit}`]),
        notes: it.notes || "",
        updatedAt: info.submitted_at || new Date().toISOString(),
        createdAt: new Date().toISOString()
      }, labels);
      const name = `measurements_${String(it.garment || "garment").toLowerCase()}_${stamp}.png`;
      return { name, blob, file: new File([blob], name, { type: "image/png" }) };
    };
    const setDlStatus = (msg) => { const el = document.getElementById("intakeDownloadStatus"); if (el) el.textContent = msg; };

    // One garment: its download icon saves just that card.
    card.querySelectorAll(".intake-sum-dl").forEach(btn => btn.addEventListener("click", async () => {
      const f = await cardFile(items[Number(btn.dataset.idx)]);
      window.saveBlobAs(f.blob, f.name);
      btn.classList.add("is-done");
      setDlStatus(pt("downloadDone"));
    }));

    document.getElementById("intakeDownloadBtn")?.addEventListener("click", async () => {
      const files = await Promise.all(items.map(cardFile));
      if (files.length === 1) { window.saveBlobAs(files[0].blob, files[0].name); setDlStatus(pt("downloadDone")); return; }
      // Each card as its own picture: share sheet on phones ("Save images"), separate downloads on computers.
      const how = await window.saveImagesIndividually(files.map(f => ({ name: f.name, blob: f.blob })));
      if (how === "shared") setDlStatus(pt("downloadDone"));
      else if (how === "downloaded") setDlStatus(pt("downloadMultiDone", { n: files.length }));
    });
  }

  // "Made a mistake, or want to add something?" — the client can't edit what was sent, but can
  //   - send a note (added to that garment's notes in the boutique's app; up to 5 per garment), or
  //   - ask for a new link (once), to enter the measurements again.
  function renderCorrectionBox(token, alreadyRequested, opts = {}) {
    const box = document.getElementById("intakeCorrection");
    if (!box) return;
    portal.correctionRequested = alreadyRequested;
    const items = portal.items || [];
    const garments = items.map(it => it.garment).filter(Boolean);
    const sentNotes = items.flatMap(it => (it.followups || []).map(f => ({ garment: it.garment, note: f.note })));
    const notesHtml = sentNotes.length ? `
      <div class="intake-corr-notes">
        <span class="intake-corr-notes-title">${escapeHtml(pt("notesSentTitle"))}</span>
        ${sentNotes.map(n => `<div class="intake-corr-note">${garments.length > 1 ? `<strong>${escapeHtml(garmentLabel(n.garment))}:</strong> ` : ""}${escapeHtml(n.note)}</div>`).join("")}
      </div>` : "";
    const confirmHtml = opts.sentFor ? `<div class="intake-corr-done">${escapeHtml(pt("noteSent", { g: garmentLabel(opts.sentFor) }))}</div>` : "";
    // Each option works a limited number of times: 2 notes per link, 1 new-link request
    const NOTE_LIMIT = 2;
    const canNote = sentNotes.length < NOTE_LIMIT;
    const canLink = !alreadyRequested;
    if (!canNote && !canLink) {
      box.innerHTML = `${alreadyRequested ? `<div class="intake-corr-done">${escapeHtml(pt("corrDone"))}</div>` : ""}${confirmHtml}${notesHtml}
        <p class="intake-corr-limit">${escapeHtml(pt("corrAllUsed"))}</p>`;
      return;
    }
    box.innerHTML = `
      ${alreadyRequested ? `<div class="intake-corr-done">${escapeHtml(pt("corrDone"))}</div>` : ""}
      ${confirmHtml}
      ${notesHtml}
      <button type="button" class="intake-corr-toggle" id="corrToggle" aria-expanded="false">${escapeHtml(pt("corrToggle"))}</button>
      <div class="intake-corr-form" id="corrForm" hidden>
        <p class="intake-corr-lead">${escapeHtml(pt("corrChoose"))}</p>
        <div class="intake-corr-choices">
          ${canNote ? `<button type="button" class="intake-corr-choice" data-mode="note">
            <strong>${escapeHtml(pt("noteOpt"))}</strong><span>${escapeHtml(pt("noteOptSub"))}</span></button>` : ""}
          ${!canLink ? "" : `<button type="button" class="intake-corr-choice" data-mode="link">
            <strong>${escapeHtml(pt("linkOpt"))}</strong><span>${escapeHtml(pt("linkOptSub"))}</span></button>`}
        </div>
        ${!canNote ? `<p class="intake-corr-limit">${escapeHtml(pt("noteTooMany"))}</p>` : ""}
        <div class="intake-corr-pane" data-pane="note" hidden>
          ${garments.length > 1 ? `
          <p class="intake-corr-lead">${escapeHtml(pt("noteFor"))}</p>
          <div class="share-garment-chips intake-corr-garments" role="group" aria-label="${escapeHtml(pt("noteFor"))}">
            ${garments.map((g, k) => `<button type="button" class="share-chip" data-garment="${escapeHtml(g)}" aria-pressed="${k === 0}">${escapeHtml(garmentLabel(g))}</button>`).join("")}
          </div>` : ""}
          <textarea id="corrNoteText" class="lux-input" rows="3" maxlength="500" placeholder="${escapeHtml(pt("notePh"))}"></textarea>
        </div>
        <div class="intake-corr-pane" data-pane="link" hidden>
          <p>${escapeHtml(pt("corrExplain"))}</p>
          <textarea id="corrNote" class="lux-input" rows="3" maxlength="500" placeholder="${escapeHtml(pt("corrPh"))}"></textarea>
        </div>
        <div class="field-hint is-error" id="corrError" hidden></div>
        <div class="intake-corr-actions" id="corrActions">
          <button type="button" class="icon-btn" id="corrCancel">${escapeHtml(pt("cancel"))}</button>
          <button type="button" class="btn-couture" id="corrSend" hidden></button>
        </div>
      </div>`;
    const toggle = document.getElementById("corrToggle");
    const form = document.getElementById("corrForm");
    const err = document.getElementById("corrError");
    const sendBtn = document.getElementById("corrSend");
    let mode = null;
    const showErr = (msg) => { err.textContent = msg || ""; err.hidden = !msg; };
    const choose = (m) => {
      mode = m;
      form.querySelectorAll(".intake-corr-choice").forEach(b => b.classList.toggle("is-active", b.dataset.mode === m));
      form.querySelectorAll(".intake-corr-pane").forEach(p => { p.hidden = p.dataset.pane !== m; });
      sendBtn.hidden = false;
      sendBtn.textContent = m === "note" ? pt("noteSend") : pt("corrSend");
      showErr("");
      document.getElementById(m === "note" ? "corrNoteText" : "corrNote")?.focus();
    };
    // Opening the box is a step of its own: the phone's Back button closes it instead of leaving the page.
    if (!portal.corrBackHooked) {
      portal.corrBackHooked = true;
      window.addEventListener("popstate", () => {
        const f = document.getElementById("corrForm");
        const tg = document.getElementById("corrToggle");
        if (!f || f.hidden || (history.state && history.state.fitfolioCorr)) return;
        f.hidden = true;
        if (tg) { tg.hidden = false; tg.setAttribute("aria-expanded", "false"); }
      });
    }
    const leaveCorrStep = () => { if (history.state && history.state.fitfolioCorr) history.back(); };
    toggle.addEventListener("click", () => {
      form.hidden = false; toggle.hidden = true; toggle.setAttribute("aria-expanded", "true");
      if (!(history.state && history.state.fitfolioCorr)) history.pushState({ ...(history.state || {}), fitfolioCorr: true }, "");
      if (!canLink) choose("note"); // only one choice left
      else if (!canNote) choose("link");
    });
    form.querySelectorAll(".intake-corr-choice").forEach(b => b.addEventListener("click", () => choose(b.dataset.mode)));
    form.querySelectorAll(".intake-corr-garments .share-chip").forEach(chip => chip.addEventListener("click", () => {
      form.querySelectorAll(".intake-corr-garments .share-chip").forEach(c => c.setAttribute("aria-pressed", String(c === chip)));
    }));
    document.getElementById("corrCancel").addEventListener("click", () => {
      form.hidden = true; toggle.hidden = false; toggle.setAttribute("aria-expanded", "false");
      leaveCorrStep();
    });
    sendBtn.addEventListener("click", async () => {
      const textEl = document.getElementById(mode === "note" ? "corrNoteText" : "corrNote");
      const note = (textEl?.value || "").trim();
      showErr("");
      if (note.length < 3) return showErr(pt("corrNeedNote"));
      const label = sendBtn.textContent;
      sendBtn.disabled = true;
      sendBtn.textContent = pt("sending");
      try {
        const sb = getSupabaseClient();
        if (!sb) throw new Error("offline");
        if (mode === "note") {
          const garment = form.querySelector(".intake-corr-garments .share-chip[aria-pressed='true']")?.dataset.garment || garments[0];
          const { data, error } = await sb.rpc("fitfolio_add_client_note", { p_token: token, p_garment: garment, p_note: note });
          if (error) throw error;
          if (data && data.ok) {
            const it = (portal.items || []).find(x => x.garment === garment);
            if (it) it.followups.push({ note, at: new Date().toISOString() });
            leaveCorrStep();
            return renderCorrectionBox(token, alreadyRequested, { sentFor: garment });
          }
          if (data && data.status === "too_late") throw new ClientMessage(pt("corrTooLate"));
          if (data && data.status === "too_many") throw new ClientMessage(pt("noteTooMany"));
          throw new ClientMessage(pt("corrFail"));
        }
        const { data, error } = await sb.rpc("fitfolio_request_correction", { p_token: token, p_note: note });
        if (error) throw error;
        if (data && (data.ok || data.status === "already")) { leaveCorrStep(); return renderCorrectionBox(token, true); }
        if (data && data.status === "too_late") throw new ClientMessage(pt("corrTooLate"));
        throw new ClientMessage(pt("corrFail"));
      } catch (e) {
        sendBtn.disabled = false;
        sendBtn.textContent = label;
        showErr(clientErrorText(e, pt("corrServer")));
      }
    });
  }

  async function confirmEmptyFields(emptyLabels) {
    const list = emptyLabels.map(l => `<li>${escapeHtml(l)}</li>`).join("");
    const lead = emptyLabels.length === 1 ? pt("emptyOne") : pt("emptyMany", { n: emptyLabels.length });
    if (typeof showDialog === "function") {
      return Boolean(await showDialog({
        title: pt("emptyTitle"),
        bodyHtml: `<p>${escapeHtml(lead)}</p>
                   <ul>${list}</ul>
                   <p style="margin-top:10px;">${escapeHtml(pt("emptyNote"))}</p>`,
        badgeType: "warn",
        buttons: [
          { label: pt("sendAnyway"), value: true, primary: true },
          { label: pt("goBack"), value: false, primary: false }
        ]
      }));
    }
    return window.confirm(`${lead} ${emptyLabels.join(", ")}`);
  }

  // Small confirmation at the bottom of the screen after a link is sent.
  function showShareToast(text) {
    let toast = document.getElementById("shareToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "shareToast";
      toast.className = "share-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = `✓ ${text}`;
    toast.classList.add("is-visible");
    clearTimeout(showShareToast._t);
    showShareToast._t = setTimeout(() => toast.classList.remove("is-visible"), 4500);
  }

  /* ------------------------------------------------------------------------
     2. STUDIO: CREATE & SHARE A ONE-TIME LINK
     ------------------------------------------------------------------------ */
  const COPY_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
  const CHECK_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';

  // onShared: called once, the first time the link is actually copied or sent.
  window.openRemoteShareModal = function (customerId, customerName, customerPhone, initialGarment, onShared) {
    const cleanName = customerName || "Client";
    const firstName = cleanName.split(" ")[0];
    const allGarments = Object.keys(REMOTE_GARMENT_FIELDS);
    const canShareSheet = typeof navigator.share === "function";
    // Computers get the app's centred share panel (chooseShareTarget in app.js); phones their share sheet
    const useChooser = typeof chooseShareTarget === "function" && !(typeof usesPhoneShareSheet === "function" && usesPhoneShareSheet());
    const shareable = isLinkShareable();
    const label = g => (typeof garmentName === "function" ? garmentName(g) : g);

    const bodyHtml = `
      <p style="margin-bottom:16px;color:var(--muted);">
        Send <strong>${escapeHtml(cleanName)}</strong> a link to fill in their measurements. What they send shows up in their profile for you to approve.
      </p>
      ${shareable ? "" : `
      <div class="share-warning" role="alert">
        <strong>Clients can't open this link yet.</strong>
        The app is running from this computer (${escapeHtml(window.location.protocol === "file:" ? "a file" : window.location.host)}), so the link only works here.
        Put the app online first (for example on Netlify or GitHub Pages) and send links from there.
      </div>`}
      <div class="floating-field" style="margin-bottom:16px;">
        <label id="shareGarmentsLabel">Garments <span class="share-label-hint">— choose one or more</span></label>
        <div class="share-garment-chips" role="group" aria-labelledby="shareGarmentsLabel">
          ${allGarments.map(g => `<button type="button" class="share-chip" data-garment="${g}" aria-pressed="false">${escapeHtml(label(g))}</button>`).join("")}
        </div>
      </div>
      <div class="floating-field" style="margin-bottom:8px;">
        <label for="generatedIntakeUrl">Link</label>
        <div class="share-link-box">
          <input type="text" id="generatedIntakeUrl" class="lux-input readonly-box" readonly value="" placeholder="Choose at least one garment" />
          <button type="button" class="share-copy-btn" id="copyIntakeUrlBtn" aria-label="Copy link" title="Copy link" disabled>${COPY_ICON}</button>
        </div>
      </div>
      <div class="field-hint" id="shareLinkNote" style="margin-bottom:18px;">Works once · expires in ${LINK_VALID_DAYS} days</div>
      <div class="modal-actions share-actions">
        <button type="button" class="icon-btn" onclick="dismissEditModal()">Close</button>
        ${canShareSheet || useChooser ? `<button type="button" class="btn-couture share-main-btn" id="shareViaBtn" disabled><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg> ${escapeHtml(tx_("Share"))}</button>` : ""}
      </div>`;

    const backdrop = document.getElementById("editEntityModalBackdrop");
    // Opened right after another pop-up closed (e.g. a client request): cancel its pending
    // clean-up, which would otherwise empty this pop-up a moment later.
    if (typeof modalCloseTimer !== "undefined" && modalCloseTimer) { clearTimeout(modalCloseTimer); modalCloseTimer = null; }
    if (typeof setEditModalBack === "function") setEditModalBack(null);
    document.getElementById("editEntityModalBadge").textContent = "Measurement link";
    document.getElementById("editEntityModalTitle").textContent = "Ask client for measurements";
    document.getElementById("editEntityModalSub").textContent = cleanName;
    document.getElementById("editEntityModalBody").innerHTML = bodyHtml;
    const card = backdrop.querySelector(".modal-card");
    if (card) card.scrollTop = 0;
    backdrop.classList.add("open");
    // Same as every pop-up: the page behind stays put, and the back button closes it
    if (typeof syncPopupScrollLock === "function") syncPopupScrollLock();
    if (typeof ensureModalHistoryEntry === "function") ensureModalHistoryEntry();

    const chips = Array.from(document.querySelectorAll(".share-chip"));
    const urlInput = document.getElementById("generatedIntakeUrl");
    const copyBtn = document.getElementById("copyIntakeUrlBtn");
    const viaBtn = document.getElementById("shareViaBtn");
    const note = document.getElementById("shareLinkNote");
    const DEFAULT_NOTE = `Works once · expires in ${LINK_VALID_DAYS} days`;

    // code: the link currently shown. shared: it has been copied/sent, so it must never be
    // changed again — a different garment selection then gets a brand-new link.
    let code = null;
    let shared = false;
    let busy = Promise.resolve();
    let debounce = null;

    // Use the phone number from the client's record. The text shown under the client's
    // name also contains email, address and PIN, whose digits used to get mixed into the
    // WhatsApp number. Looked up now (not on click) so the WhatsApp tab isn't popup-blocked.
    let clientPhone = String(customerPhone || "").split(/•|\n/)[0].trim();
    if (typeof db !== "undefined" && db.customers && customerId) {
      db.customers.get(customerId).then(c => { if (c && c.phone) clientPhone = c.phone; }).catch(() => {});
    }

    const selected = () => chips.filter(c => c.getAttribute("aria-pressed") === "true").map(c => c.dataset.garment);
    const setReady = (ready) => [copyBtn, viaBtn].forEach(b => { if (b) b.disabled = !ready; });
    const setNote = (text, isError = false) => { note.textContent = text; note.classList.toggle("is-error", isError); };
    const linkUrl = () => {
      const base = window.location.origin && window.location.origin !== "null"
        ? window.location.origin + window.location.pathname
        : window.location.href.split(/[?#]/)[0];
      return `${base}?intake=${code}`;
    };
    // The message to the client follows the app's language (Telugu when the app is in Telugu).
    const inTelugu = () => typeof currentLang !== "undefined" && currentLang === "te";
    const listText = (items) => {
      const names = inTelugu() ? items.map(label) : items;
      const and = inTelugu() ? " మరియు " : " and ";
      return names.length <= 1 ? (names[0] || "") : `${names.slice(0, -1).join(", ")}${and}${names[names.length - 1]}`;
    };
    const message = () => inTelugu()
      ? `నమస్తే ${firstName}! దయచేసి ${BOUTIQUE_NAME} కోసం మీ ${listText(selected())} కొలతలను ఈ లింక్ ద్వారా నింపండి (ఇది ఒక్కసారే పనిచేస్తుంది):`
      : `Hi ${firstName}! Please fill in your ${listText(selected())} measurements for ${BOUTIQUE_NAME} using this link (it works once):`;
    const setupError = (err) => {
      urlInput.value = "";
      const missingSetup = err && /client_name|expires_at|garments|column|schema cache/i.test(err.message || "");
      setNote(missingSetup
        ? "Measurement links need a database update: run supabase/03-single-use-links.sql in Supabase (again if you ran an older version)."
        : (!navigator.onLine ? "You're offline — connect to the internet to create a link." : "Couldn't create the link. Please try again."), true);
    };

    async function createLink(garments) {
      const sb = getSupabaseClient();
      if (!sb) throw new Error("offline");
      const newCode = newIntakeCode();
      const now = new Date();
      const { error } = await sb.from("remote_intake_tokens").insert({
        intake_id: newCode,
        customer_id: customerId,
        client_name: cleanName,
        garment_type: garments[0],
        garments,
        unit: "in",
        status: "active",
        created_at: now.toISOString(),
        expires_at: new Date(now.getTime() + LINK_VALID_DAYS * 86400000).toISOString()
      });
      if (error) throw error;
      code = newCode;
      shared = false;
    }

    async function syncLink() {
      const garments = selected();
      if (!garments.length) {
        setReady(false);
        urlInput.value = "";
        setNote(code && shared ? "The link you already sent still works. Choose garments to make another link." : DEFAULT_NOTE);
        return;
      }
      setReady(false);
      urlInput.value = "Creating link…";
      try {
        if (code && !shared) {
          // Not sent to anyone yet: just update what it asks for.
          const { error } = await getSupabaseClient().from("remote_intake_tokens")
            .update({ garments, garment_type: garments[0] }).eq("intake_id", code);
          if (error) throw error;
          setNote(DEFAULT_NOTE);
        } else {
          const replacing = Boolean(code && shared);
          await createLink(garments);
          setNote(replacing
            ? "New link for this selection. The link you already sent still works for what it asked for."
            : DEFAULT_NOTE);
        }
        urlInput.value = linkUrl();
        setReady(true);
      } catch (err) {
        console.warn("[FitFolio share]", err);
        setupError(err);
      }
    }

    chips.forEach(chip => chip.addEventListener("click", () => {
      chip.setAttribute("aria-pressed", chip.getAttribute("aria-pressed") === "true" ? "false" : "true");
      setReady(false);
      clearTimeout(debounce);
      debounce = setTimeout(() => { busy = busy.then(syncLink); }, 350);
    }));

    let reported = false;
    const markShared = () => {
      shared = true;
      if (!reported && typeof onShared === "function") {
        reported = true;
        Promise.resolve(onShared()).catch(err => console.warn("[FitFolio share] onShared", err));
      }
    };

    // Copies the finished link on the first tap. The visible link box is never selected (that
    // scrolled the long link and, on iPad, moved the page), and a failed copy says so.
    const copyText = async (text) => {
      if (navigator.clipboard && window.isSecureContext) {
        try { await navigator.clipboard.writeText(text); return true; } catch (_) { /* try the fallback */ }
      }
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none;font-size:16px;";
      document.body.appendChild(ta);
      ta.focus({ preventScroll: true });
      ta.select();
      ta.setSelectionRange(0, text.length);
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (_) { ok = false; }
      ta.remove();
      copyBtn.focus({ preventScroll: true });
      return ok;
    };
    copyBtn.addEventListener("click", async () => {
      const text = urlInput.value;
      if (!code || !/\?intake=/.test(text)) return; // link still being made
      if (copyBtn.dataset.copying) return;
      copyBtn.dataset.copying = "1";
      const ok = await copyText(text);
      delete copyBtn.dataset.copying;
      if (!ok) {
        setNote("Couldn't copy automatically. Press and hold the link above to copy it.", true);
        return;
      }
      markShared();
      copyBtn.innerHTML = CHECK_ICON;
      copyBtn.classList.add("is-copied");
      setNote("Link copied — it's now locked. Changing the garments will make a new link.");
      setTimeout(() => {
        copyBtn.innerHTML = COPY_ICON;
        copyBtn.classList.remove("is-copied");
      }, 1800);
    });

    const finishSharing = (how) => {
      markShared();
      if (typeof closeEditEntityModal === "function") closeEditEntityModal();
      showShareToast(`${how} — the link works once and expires in ${LINK_VALID_DAYS} days.`);
    };

    const shareSheet = async () => {
      try {
        await navigator.share({ title: `${BOUTIQUE_NAME} — measurement form`, text: message(), url: urlInput.value });
        finishSharing(`Link shared with ${firstName}`);
      } catch (_) { /* share sheet closed without sharing: keep the pop-up open */ }
    };
    if (viaBtn) viaBtn.addEventListener("click", async () => {
      if (!useChooser) return shareSheet();
      const url = urlInput.value;
      if (!url) return;
      const text = `${message()} ${url}`;
      const wa = whatsAppNumber(customerPhone);
      const choice = await chooseShareTarget({
        title: tx_("Send the link"),
        note: cleanName,
        options: [
          { value: "whatsapp", icon: "whatsapp", label: "WhatsApp",
            hint: wa ? tx_("Opens a chat with the client, message ready") : tx_("Opens WhatsApp with the message ready") },
          { value: "email", icon: "email", label: tx_("Email"), hint: tx_("Opens your email app") },
          { value: "copy", icon: "copy", label: tx_("Copy message"), hint: tx_("Paste it anywhere") },
          ...(canShareSheet ? [{ value: "more", icon: "more", label: tx_("More apps…"), hint: tx_("The Windows share window") }] : []),
        ],
      });
      if (choice === "whatsapp") {
        const link = `https://wa.me/${wa}?text=${encodeURIComponent(text)}`;
        const opened = typeof openWhatsAppLink === "function" ? openWhatsAppLink(link) : Boolean(window.open(link, "_blank", "noopener"));
        if (opened) finishSharing(`WhatsApp opened for ${firstName}`);
        else setNote("The browser blocked the new window. Allow pop-ups for this site, or copy the message instead.", true);
      } else if (choice === "email") {
        window.location.href = `mailto:?subject=${encodeURIComponent(`${BOUTIQUE_NAME} — measurement form`)}&body=${encodeURIComponent(text)}`;
        finishSharing(`Email started for ${firstName}`);
      } else if (choice === "copy") {
        if (await copyText(text)) finishSharing(`Message copied for ${firstName}`);
        else setNote("Couldn't copy automatically. Press and hold the link above to copy it.", true);
      } else if (choice === "more") {
        await shareSheet();
      }
    });

    const preselect = (Array.isArray(initialGarment) ? initialGarment : [initialGarment]).filter(g => g && REMOTE_GARMENT_FIELDS[g]);
    if (preselect.length) {
      preselect.forEach(g => chips.find(c => c.dataset.garment === g)?.setAttribute("aria-pressed", "true"));
      busy = busy.then(syncLink);
    }
  };

  /* ------------------------------------------------------------------------
     3. STUDIO INBOX: REVIEW & APPROVE REMOTE SUBMISSIONS
     ------------------------------------------------------------------------ */
  const submissionCache = new Map(); // id -> { sub, customerId, customerName } for the pop-up
  const tx_ = (str) => (typeof tx === "function" ? tx(str) : str);
  const whenText = (iso) => (typeof formatDateTime === "function" ? formatDateTime(iso) : new Date(iso).toLocaleString());

  // A client's request in a pop-up: measurements, note, and the Approve / Dismiss actions.
  window.openSubmissionPopup = function (submissionId) {
    const entry = submissionCache.get(submissionId);
    if (!entry || typeof openEditEntityModal !== "function") return;
    const { sub, customerId, customerName } = entry;
    if (sub.followup_unseen) markFollowupSeen(sub.id);
    const unit = sub.unit || "in";
    const labelFor = (k) => fieldLabel_(fieldsForValues(sub.garment_type, sub.values).find(f => f.key === k)?.label || k);
    const tags = Object.entries(sub.values || {})
      .map(([k, v]) => `<div class="measure-row"><dt>${escapeHtml(labelFor(k))}</dt><dd class="tabular-nums">${escapeHtml(String(v))} ${escapeHtml(unit)}</dd></div>`)
      .join("");
    const isPending = sub.status === "pending";
    const wantsCorrection = sub.correction_requested_at && !sub.correction_handled_at;
    const fullBadge = isPending
      ? (wantsCorrection ? "Client asked for a new link · Waiting for your approval" : "Client submitted · Waiting for your review")
      : `${sub.status === "approved" ? "Saved earlier" : "Dismissed earlier"} · Client asked for a new link · Waiting for your approval`;
    // A request for a new link: close it, fix the values yourself and approve, or send a new link
    const corrBanner = wantsCorrection ? `
      <div class="corr-banner">
        <strong>Client says something is wrong and asked for a new link</strong>
        <span>“${escapeHtml(sub.correction_note || "")}” · ${escapeHtml(whenText(sub.correction_requested_at))}</span>
        <div class="corr-banner-actions">
          <button type="button" class="icon-btn" onclick="closeEditEntityModal(); markCorrectionHandled('${sub.id}', '${customerId}')">Close without link</button>
          <button type="button" class="icon-btn" onclick="openEditApproveSubmission('${sub.id}')">Edit &amp; approve</button>
          <button type="button" class="btn-couture" style="padding:9px 16px;font-size:0.84rem;" onclick="sendCorrectionLink('${sub.id}', '${customerId}')">Send new link</button>
        </div>
      </div>` : "";
    // Notes the client sent after the measurements ("Send a note" on their page)
    const followups = Array.isArray(sub.followup_notes) ? sub.followup_notes : [];
    const followupHtml = followups.length ? `
      <div class="sub-followups">
        <strong>Notes the client sent afterwards</strong>
        ${followups.map(f => `<div class="sub-followup">“${escapeHtml(f.note)}” <span>· ${escapeHtml(whenText(f.at))}</span></div>`).join("")}
        <span class="sub-followups-hint">${isPending ? "Added to the garment's notes when you approve." : "Added to the garment's notes."}</span>
      </div>` : "";

    openEditEntityModal({
      badgeText: tx_("Client request"),
      title: `${garmentLabel(sub.garment_type)} — ${customerName}`,
      subtitle: `Sent ${whenText(sub.submitted_at)}`,
      bodyHtml: `
        <div class="sub-popup">
          <span class="modal-badge warn sub-card-badge">${escapeHtml(fullBadge)}</span>
          <div class="sub-card-info">
            ${sub.client_email ? `<span>${escapeHtml(sub.client_email)}</span>` : ""}
            <span>${escapeHtml(unit)}</span>
          </div>
          ${sub.client_notes ? `<div class="sub-card-note">Note: ${escapeHtml(sub.client_notes)}</div>` : ""}
          ${corrBanner}
          ${followupHtml}
          ${tags ? `<dl class="measure-list is-large">${tags}</dl>` : ""}
          <div class="modal-actions" style="margin-top:18px;">
            <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(typeof t === "function" ? t("btnClose") : "Close")}</button>
            ${isPending && !wantsCorrection ? `
            <button type="button" class="icon-btn" onclick="closeEditEntityModal(); dismissRemoteSubmission('${sub.id}', '${customerId}')">Dismiss</button>
            <button type="button" class="icon-btn" onclick="openEditApproveSubmission('${sub.id}')">Edit &amp; approve</button>
            <button type="button" class="btn-couture" style="padding:11px 22px;font-size:0.86rem;" onclick="closeEditEntityModal(); approveRemoteSubmission('${sub.id}')">Approve &amp; Save</button>` : ""}
          </div>
        </div>`
    });
  };

  // Edit & approve: the client's values in the garment's full sheet, ready to correct, then
  // saved like Approve. Blank boxes keep what's already saved for that garment.
  window.openEditApproveSubmission = function (submissionId) {
    const entry = submissionCache.get(submissionId);
    if (!entry || typeof openEditEntityModal !== "function") return;
    const { sub, customerName } = entry;
    const unit = sub.unit === "cm" ? "cm" : "in";
    const values = normalizeRemoteValuesForTemplate(sub.values || {});
    const sheet = (typeof GARMENT_TEMPLATES !== "undefined" && GARMENT_TEMPLATES[sub.garment_type]) || [];
    const keys = [...sheet, ...Object.keys(values).filter(k => !sheet.includes(k))];
    const wantsCorrection = sub.correction_requested_at && !sub.correction_handled_at;
    openEditEntityModal({
      badgeText: tx_("Edit & approve"),
      title: `${garmentLabel(sub.garment_type)} — ${customerName}`,
      subtitle: `Sent ${whenText(sub.submitted_at)} · ${unit}`,
      bodyHtml: `
        <form id="editApproveForm" novalidate>
          ${wantsCorrection && sub.correction_note ? `<div class="corr-banner"><strong>What the client said is wrong</strong><span>“${escapeHtml(sub.correction_note)}”</span></div>` : ""}
          <p class="field-hint" style="margin-bottom:12px;">Fix any values, then approve. Blank boxes keep what's already saved for this garment.</p>
          <div class="measure-grid">
            ${keys.map((k, i) => `
              <div class="measure-cell">
                <label for="ea_${i}">${escapeHtml(fieldLabel_(k))}</label>
                <div class="measure-input-row">
                  <input type="text" inputmode="decimal" id="ea_${i}" data-key="${escapeHtml(k)}" placeholder="0.0" autocomplete="off"
                         value="${values[k] !== undefined && values[k] !== null ? escapeHtml(String(values[k])) : ""}" />
                  <span class="unit-suffix">${unit}</span>
                </div>
              </div>`).join("")}
          </div>
          <div class="field-hint is-error" id="editApproveError" hidden></div>
          <div class="modal-actions" style="margin-top:18px;">
            <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(tx_("← Back"))}</button>
            <button type="submit" class="btn-couture" style="padding:11px 22px;font-size:0.86rem;">Approve &amp; Save</button>
          </div>
        </form>`
    });
    if (typeof setEditModalBack === "function") setEditModalBack(() => openSubmissionPopup(submissionId));
    const form = document.getElementById("editApproveForm");
    form.querySelectorAll("input[data-key]").forEach(inp => inp.addEventListener("input", () => {
      inp.value = inp.value.replace(/,/g, ".").replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1");
      inp.closest(".measure-cell").classList.remove("field-error");
    }));
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const out = {};
      let bad = false;
      form.querySelectorAll("input[data-key]").forEach(inp => {
        const raw = inp.value.trim();
        if (!raw) return;
        const n = Number(raw);
        if (!Number.isFinite(n) || n <= 0) { inp.closest(".measure-cell").classList.add("field-error"); bad = true; return; }
        out[inp.dataset.key] = n;
      });
      const errEl = document.getElementById("editApproveError");
      const msg = bad ? "Some values aren't valid numbers. Please check the highlighted boxes."
        : !Object.keys(out).length ? "Enter at least one measurement." : "";
      errEl.textContent = msg; errEl.hidden = !msg;
      if (msg) return;
      closeEditEntityModal();
      await approveRemoteSubmission(submissionId, { values: out, resolveCorrection: true });
    });
  };

  const noteDay = (iso) => new Date(iso || Date.now()).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  // Adds the client's lines to a garment's notes (each once, even if added from two devices)
  function withClientLines(notes, lines) {
    let out = notes || "";
    lines.forEach(line => { if (line && !out.includes(line)) out = out ? `${out}\n${line}` : line; });
    return out;
  }
  const followupLines = (sub) => (Array.isArray(sub.followup_notes) ? sub.followup_notes : [])
    .filter(f => f && String(f.note || "").trim())
    .map(f => `Client (${noteDay(f.at)}): ${String(f.note).trim()}`);

  function markFollowupSeen(submissionId) {
    const sb = getSupabaseClient();
    if (!sb) return;
    sb.from("measurement_submissions").update({ followup_unseen: false }).eq("id", submissionId).then(() => {
      if (typeof window.refreshNotifications === "function") window.refreshNotifications();
    }, () => {});
  }
  window.markFollowupSeen = markFollowupSeen;

  // Client notes sent with "Send a note" go straight into that garment's notes. Runs with the
  // notification check (every 30 s while the app is open). Notes on measurements still waiting
  // for review are added when they're approved. Returns the notes the boutique hasn't opened yet.
  window.applyClientFollowupNotes = async function () {
    const sb = getSupabaseClient();
    if (!sb || typeof db === "undefined" || typeof findLatestMeasurementForType !== "function") return [];
    const { data, error } = await sb.from("measurement_submissions")
      .select("id, customer_id, garment_type, status, submitted_at, followup_notes, followup_pending, followup_unseen")
      .or("followup_pending.eq.true,followup_unseen.eq.true")
      .limit(100);
    if (error || !data) return []; // database not updated yet (12-client-followup-notes.sql)
    const now = new Date().toISOString();
    const touched = new Set();
    for (const sub of data) {
      if (!sub.followup_pending || sub.status === "pending") continue;
      const rec = await findLatestMeasurementForType(sub.customer_id, sub.garment_type);
      if (!rec) continue; // no saved garment on this device yet: stays waiting (shown in the bell)
      const notes = withClientLines(rec.notes, followupLines(sub));
      if (notes !== (rec.notes || "")) {
        await db.measurements.put({ ...rec, notes, updatedAt: now, syncStatus: "pending" });
        touched.add(sub.customer_id);
      }
      await sb.from("measurement_submissions").update({ followup_pending: false }).eq("id", sub.id);
    }
    if (touched.size) {
      if (typeof updateQueueStatus === "function") await updateQueueStatus();
      if (typeof scheduleBackgroundSync === "function") scheduleBackgroundSync(200);
      const pane = document.getElementById("clientDetailPane");
      const open = pane?.dataset.customerId;
      if (open && touched.has(open) && typeof renderClientDetail === "function"
          && !(typeof isEditModalOpen === "function" && isEditModalOpen())) renderClientDetail(open, { force: true });
    }
    return data.filter(sub => sub.followup_unseen);
  };

  window.fetchPendingSubmissionsForCustomer = async function (customerId) {
    const sb = getSupabaseClient();
    if (!sb || !customerId) return [];
    // Pending submissions + any open "please send me a new link" requests.
    let { data, error } = await sb
      .from("measurement_submissions")
      .select("*")
      .eq("customer_id", customerId)
      .or("status.eq.pending,and(correction_requested_at.not.is.null,correction_handled_at.is.null)")
      .order("submitted_at", { ascending: false });
    if (error) {
      // Database not updated yet (no correction columns): fall back to pending only.
      ({ data, error } = await sb
        .from("measurement_submissions")
        .select("*")
        .eq("customer_id", customerId)
        .eq("status", "pending")
        .order("submitted_at", { ascending: false }));
    }
    if (error) return [];
    return (data || []).filter(sub => sub.status === "pending" || sub.status === "approved" || sub.status === "dismissed");
  };

  // opts.values: corrected values from Edit & approve (already in the sheet's names).
  // opts.resolveCorrection: also close the client's "new link" request for this garment.
  window.approveRemoteSubmission = async function (submissionId, opts = {}) {
    const sb = getSupabaseClient();
    if (!sb) return;
    const { data: sub, error } = await sb
      .from("measurement_submissions")
      .select("*")
      .eq("id", submissionId)
      .single();
    if (error || !sub) return;

    const now = new Date().toISOString();
    const garmentType = sub.garment_type;
    const unit = sub.unit || "in";
    const values = opts.values || normalizeRemoteValuesForTemplate(sub.values || {});

    // Reuse the client's existing record for this garment instead of creating a duplicate.
    // Duplicates broke sync (the cloud allows one record per client + garment) and could
    // make the app show the older measurements.
    let existing = null;
    if (typeof findLatestMeasurementForType === "function") {
      existing = await findLatestMeasurementForType(sub.customer_id, garmentType, { includeDeleted: true });
    }
    const recordId = existing ? existing.id : (crypto.randomUUID ? crypto.randomUUID() : "meas_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6));
    // Keep any previously recorded values the client left blank in the remote form.
    const revived = Boolean(existing?.deletedAt); // garment was in the trash: start fresh
    const mergedValues = existing && !revived && typeof mergeMeasurementValues === "function"
      ? mergeMeasurementValues(existing.values, values)
      : values;

    // The client's fit note goes into this garment's notes, dated, under any existing notes.
    let notes = revived ? "" : (existing?.notes || "");
    const clientNote = String(sub.client_notes || "").trim();
    if (clientNote) {
      const day = new Date(sub.submitted_at || now).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
      const line = `Client (${day}): ${clientNote}`;
      if (!notes.includes(line)) notes = notes ? `${notes}
${line}` : line;
    }
    // Notes the client sent afterwards ("Send a note") join them
    notes = withClientLines(notes, followupLines(sub));

    const dexieRecord = {
      ...(existing || {}),
      id: recordId,
      customerId: sub.customer_id,
      garmentType,
      recordKey: `${sub.customer_id}:${garmentType}`,
      unit,
      values: mergedValues,
      notes,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
      deletedAt: null,
      syncStatus: "pending"
    };

    if (typeof db !== "undefined" && db.measurements) {
      await db.measurements.put(dexieRecord);
      await applyClientEmail(sub, now);
      if (typeof updateQueueStatus === "function") await updateQueueStatus();
    }
    // The regular sync engine uploads the record (and resolves any conflict safely).
    const { error: statusErr } = await sb.from("measurement_submissions").update({ status: "approved" }).eq("id", submissionId);
    if (statusErr) console.warn("[FitFolio] could not mark submission approved", statusErr);
    if (opts.resolveCorrection && sub.correction_requested_at && !sub.correction_handled_at) {
      await sb.from("measurement_submissions").update({ correction_handled_at: now }).eq("id", submissionId);
    }
    // Its follow-up notes are now in the garment's notes (separate update: older databases lack the column)
    if (sub.followup_pending) await sb.from("measurement_submissions").update({ followup_pending: false }).eq("id", submissionId);
    if (typeof triggerImmediateSync === "function") triggerImmediateSync();

    if (typeof openArchive === "function") {
      await openArchive(sub.customer_id);
    }
  };

  // Email the client typed on the form: fill it in if the profile has none; if it's
  // different from the one on file, let staff choose (never overwrite silently).
  async function applyClientEmail(sub, now) {
    const newEmail = String(sub.client_email || "").trim().toLowerCase();
    if (!newEmail || typeof db === "undefined" || !db.customers) return;
    const cust = await db.customers.get(sub.customer_id);
    if (!cust) return;
    const oldEmail = String(cust.email || "").trim();
    if (oldEmail.toLowerCase() === newEmail) return;
    let useNew = !oldEmail;
    if (oldEmail && typeof showDialog === "function" && typeof t === "function") {
      useNew = await showDialog({
        title: t("emailUpdateTitle"),
        bodyHtml: `<p>${escapeHtml(t("emailUpdateBody", { newEmail, oldEmail }))}</p>`,
        badgeType: "warn",
        buttons: [
          { label: t("btnUseNewEmail", { newEmail }), value: true, primary: true },
          { label: t("btnKeepOldEmail", { oldEmail }), value: false, primary: false }
        ]
      });
    }
    if (useNew) await db.customers.put({ ...cust, email: newEmail, updatedAt: now, syncStatus: "pending" });
  }

  // "Send new link" on a correction request: mark it handled and open the share pop-up
  // with the same garment selected.
  // A correction request covers everything the client sent with that link, so handle
  // all of those submissions together (and offer a new link for the same garments).
  async function siblingsOf(submissionId) {
    const sb = getSupabaseClient();
    if (!sb) return { sb: null, rows: [] };
    const { data: sub } = await sb.from("measurement_submissions").select("id, intake_id, garment_type").eq("id", submissionId).maybeSingle();
    if (!sub) return { sb, rows: [] };
    if (!sub.intake_id) return { sb, rows: [sub] };
    const { data: rows } = await sb.from("measurement_submissions").select("id, intake_id, garment_type").eq("intake_id", sub.intake_id);
    return { sb, rows: rows && rows.length ? rows : [sub] };
  }
  async function markHandled(sb, rows) {
    if (!sb || !rows.length) return;
    await sb.from("measurement_submissions")
      .update({ correction_handled_at: new Date().toISOString() })
      .in("id", rows.map(r => r.id));
  }

  // The request stays open until the new link is really sent (copied, WhatsApp or share
  // sheet). Closing the share pop-up without sending leaves it waiting for approval.
  window.sendCorrectionLink = async function (submissionId, customerId) {
    const { sb, rows } = await siblingsOf(submissionId);
    const pane = document.getElementById("clientDetailPane");
    const name = pane?.querySelector("h3")?.textContent.trim() || "Client";
    const garments = [...new Set(rows.map(r => r.garment_type).filter(Boolean))];
    openRemoteShareModal(customerId, name, "", garments, async () => {
      await markHandled(sb, rows);
      rows.forEach(r => pane?.querySelector(`[data-sub-card="${r.id}"] .corr-banner`)?.remove());
      if (typeof renderClientDetail === "function") renderClientDetail(customerId, { force: true });
    });
  };

  window.markCorrectionHandled = async function (submissionId, customerId) {
    if (typeof showDialog === "function") {
      const ok = await showDialog({
        title: "Close this request without a new link?",
        bodyHtml: "<p>The client asked for a new link. Closing the request removes it from this profile and no new link is sent.</p>",
        badgeType: "warn",
        buttons: [
          { label: "Keep request", value: false, primary: false },
          { label: "Close request", value: true, primary: true }
        ]
      });
      if (!ok) return;
    }
    const { sb, rows } = await siblingsOf(submissionId);
    await markHandled(sb, rows);
    if (typeof openArchive === "function") openArchive(customerId);
  };

  // Dismiss a client's request. The card is removed straight away: the client page keeps the request
  // cards it already shows while it is redrawn (so it doesn't jump), and when nothing else on the page
  // changed it never fetched again, so a dismissed card stayed until a second or third Dismiss.
  window.dismissRemoteSubmission = async function (submissionId, customerId) {
    const sb = getSupabaseClient();
    if (!sb) return;
    const { error } = await sb.from("measurement_submissions").update({ status: "dismissed" }).eq("id", submissionId);
    if (error) {
      if (typeof showAppToast === "function") showAppToast(navigator.onLine ? "Couldn't dismiss the request. Please try again." : "You're offline. Connect to the internet and try again.", "error");
      return;
    }
    submissionCache.delete(submissionId);
    const pane = document.getElementById("clientDetailPane");
    pane?.querySelectorAll(`[data-sub-card="${submissionId}"]`).forEach(card => card.remove());
    pane?.querySelectorAll(".remote-inbox-wrap").forEach(wrap => { if (!wrap.querySelector("[data-sub-card]")) wrap.remove(); });
    if (typeof showAppToast === "function") showAppToast("Request dismissed.", "info", 3000);
    if (typeof openArchive === "function") {
      openArchive(customerId);
    }
  };

  // Inject "Share Measurement Link" button & Pending Submissions card into Client Detail Pane
  function observeClientDetailPane() {
    const pane = document.getElementById("clientDetailPane");
    if (!pane) return;

    const observer = new MutationObserver(async () => {
      const actionsRow = pane.querySelector(".detail-actions-row");
      if (!actionsRow || actionsRow.dataset.remoteHooked === "1") return;
      actionsRow.dataset.remoteHooked = "1";

      const selectedId =
        (typeof currentSelectedCustomerId !== "undefined" && currentSelectedCustomerId) ||
        pane.dataset.customerId;
      if (!selectedId) return;

      const nameEl = pane.querySelector("h3");
      const metaEl = pane.querySelector(".detail-meta-line");
      const customerName = nameEl ? nameEl.textContent.trim() : "Client";
      const customerPhone = metaEl ? metaEl.textContent.trim() : "";

      // The same client redrawn keeps its button (app.js renderClientDetail): reuse it, don't add a second
      const shareBtn = actionsRow.querySelector(".detail-share-btn") || document.createElement("button");
      shareBtn.type = "button";
      shareBtn.className = "btn-couture detail-share-btn";
      shareBtn.dataset.injected = "1";   // added after the page is drawn (see replaceContentSmoothly in app.js)
      shareBtn.textContent = "Share measurement link";
      shareBtn.onclick = () => openRemoteShareModal(selectedId, customerName, customerPhone);
      if (!shareBtn.isConnected) actionsRow.prepend(shareBtn);

      // Check for any pending submissions from this client. Cards kept from before stay on screen
      // until this answer arrives, then are swapped in place (no gap, so the page doesn't jump).
      const pending = await fetchPendingSubmissionsForCustomer(selectedId);
      if (pane.dataset.customerId !== String(selectedId)) return;   // another client was opened meanwhile
      const oldWraps = [...pane.querySelectorAll(".remote-inbox-wrap")];
      if (!pending.length) oldWraps.forEach(w => w.remove());
      if (pending.length > 0) {
        const inboxWrap = document.createElement("div");
        inboxWrap.className = "remote-inbox-wrap";
        inboxWrap.dataset.injected = "1";
        inboxWrap.innerHTML = pending
          .map((sub) => {
            // One compact row per request (garment, status, count, time).
            // Tapping it opens the full request in a pop-up (openSubmissionPopup).
            submissionCache.set(sub.id, { sub, customerId: selectedId, customerName });
            const entries = Object.entries(sub.values || {});
            const wantsCorrection = sub.correction_requested_at && !sub.correction_handled_at;
            const statusText = wantsCorrection ? tx_("New link requested") : tx_("Waiting for review");
            return `
              <button type="button" class="sub-card${wantsCorrection ? " wants-correction" : ""}" data-sub-card="${sub.id}"
                      onclick="openSubmissionPopup('${sub.id}')">
                <span class="sub-card-summary">
                  <span class="sub-card-dot" aria-hidden="true"></span>
                  <span class="sub-card-main">
                    <span class="sub-card-titleline">
                      <span class="sub-card-title">${escapeHtml(garmentLabel(sub.garment_type))}</span>
                      <span class="sub-card-status">${escapeHtml(statusText)}</span>
                    </span>
                    <span class="sub-card-meta tabular-nums">${escapeHtml(tx_(`${entries.length} measurements`))} · ${escapeHtml(whenText(sub.submitted_at))}</span>
                  </span>
                  <span class="sub-card-chev" aria-hidden="true">›</span>
                </span>
              </button>
            `;
          })
          .join("");

        // Below the client card and its family members (both sit at the top of the page).
        if (oldWraps.length) {
          oldWraps[0].replaceWith(inboxWrap);          // same place: no gap while swapping
          oldWraps.slice(1).forEach(w => w.remove());
        } else {
          const anchor = pane.querySelector(".linked-members-section") || pane.querySelector(".detail-top-bar");
          if (anchor && anchor.parentNode) {
            anchor.insertAdjacentElement("afterend", inboxWrap);
          }
        }
      }
      // Opened from the notification bell: expand that request and bring it into view.
      if (typeof window.openPendingReviewCard === "function") window.openPendingReviewCard();
    });

    observer.observe(pane, { childList: true, subtree: true });
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function start() {
    const isClientPortal = checkAndRenderClientPortal();
    if (!isClientPortal) {
      observeClientDetailPane();
    }
  }
  // This script sits at the end of <body>, so the page structure is already there:
  // start now rather than waiting for DOMContentLoaded, to show the client form sooner.
  if (document.querySelector("main.page-wrap")) start();
  else document.addEventListener("DOMContentLoaded", start);
})();
