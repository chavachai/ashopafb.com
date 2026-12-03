// ================= CLOUD DATABASE CONFIGURATION =================
const RAW_SUPABASE_URL = "https://qwdnssjnvgyctuvmgwzs.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_E0s6i84THVhpYnyggTLvtg_a5aY2Tst";
const LAST_SYNC_STORAGE_KEY = "fitfolio_last_pulled_at";
const REMEMBERED_DEVICE_KEY = "fitfolio_remembered_user_v1";
const REMEMBER_MAX_AUTOFILLS = 5;
const REMEMBER_MAX_DAYS = 14;
const LANG_STORAGE_KEY = "fitfolio_lang_v1";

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
db.version(4).stores({
  customers: "id, firstName, lastName, preferredName, phone, updatedAt, deletedAt, syncStatus",
  measurements: "id, customerId, garmentType, recordKey, updatedAt, createdAt, syncStatus",
  users: "id, email, displayName, updatedAt, syncStatus"
});
db.version(5).stores({
  customers: "id, firstName, lastName, preferredName, phone, updatedAt, deletedAt, syncStatus",
  measurements: "id, customerId, garmentType, recordKey, updatedAt, createdAt, syncStatus",
  customMeasurements: "id, customerId, title, updatedAt, createdAt, syncStatus",
  users: "id, email, displayName, updatedAt, syncStatus"
});
db.version(6).stores({
  customers: "id, firstName, lastName, preferredName, phone, updatedAt, deletedAt, syncStatus",
  measurements: "id, customerId, garmentType, recordKey, updatedAt, createdAt, syncStatus",
  customMeasurements: "id, customerId, title, updatedAt, createdAt, syncStatus",
  users: "id, email, displayName, updatedAt, syncStatus",
  customerLinks: "id, customerAId, customerBId, updatedAt, deletedAt, syncStatus"
});
db.version(7).stores({
  customers: "id, firstName, lastName, preferredName, phone, updatedAt, deletedAt, syncStatus",
  measurements: "id, customerId, garmentType, recordKey, updatedAt, createdAt, syncStatus",
  customMeasurements: "id, customerId, title, updatedAt, createdAt, syncStatus",
  users: "id, email, displayName, updatedAt, syncStatus",
  customerLinks: "id, customerAId, customerBId, updatedAt, deletedAt, syncStatus"
});

if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist();
}

// ================= STRICTLY INDEPENDENT TRANSLATIONS =================
const I18N = {
  en: {
    brandName: "Aaswani Fashion Boutique",
    tagline: "FitFolio Couture Atelier",
    navHub: "Studio Hub",
    navNew: "New Fitting",
    navArchive: "Client Archive",
    syncNow: "Sync Now",
    online: "Online",
    offline: "Offline",
    synced: "DB Synced",
    syncing: "Syncing...",
    syncError: "Sync Error",
    localOnly: "Local Only",
    queued: "{n} queued",
    kickerTailoring: "Bespoke Tailoring",
    quote: "“Every silhouette begins with an exact measure.”",
    loginSub: "Sign in with your email/username and password",
    hubTitle: "Tailoring & Measurement Book",
    hubSubtitle: "Offline-first across devices with automatic sync and measurement checks.",
    statClients: "Clients",
    statFittings: "Fittings",
    createEyebrow: "New / Edit Entry",
    newFittingCardTitle: "New Customer Fitting",
    newFittingCardDesc: "Add a client, set an optional preferred name, and record garment measurements.",
    openSheetLink: "Open measurement sheet",
    archiveEyebrow: "Client Directory",
    archiveCardTitle: "Existing Customer Archive",
    archiveCardDesc: "Search clients, review saved sheets, add custom records, and edit details.",
    browseBookLink: "Browse client book",
    recentClientsTitle: "Recent Client Fittings",
    btnViewAll: "View All →",
    noClientsYet: "No clients recorded yet. Click New Customer Fitting to begin.",
    formSubheading: "Complete required client fields and measurements before saving.",
    btnBackHub: "← Back to Hub",
    stepClient: "01 • Client Details",
    lblFirstName: "First Name (FN) *",
    phFirstName: "Ananya",
    lblLastName: "Last Name (LN) *",
    phLastName: "Sharma",
    lblPhone: "Phone Number (PN) *",
    phPhone: "+91 98765 43210",
    lblPreferredName: "Preferred / Custom Name",
    phPreferredName: "e.g., Jyoti - Nirmal Latha Daughter",
    lblEmail: "Email Address",
    phEmail: "client@example.com",
    lblAddress: "Address",
    phAddress: "Street / Area",
    lblZipCode: "Zip / Postal Code *",
    phZipCode: "500001",
    lblLastEdited: "Last Edited",
    recordedOnSave: "Recorded when saved",
    familyLinkTitle: "Family / Relative Link (Optional)",
    linkingToExistingLabel: "Adding Relative / Family Member For",
    btnClearLink: "Clear Link",
    lblLinkCustomer: "Link to Existing Customer",
    noneOption: "— None —",
    lblRelation: "Relationship (This Customer Is Their...)",
    phRelation: "e.g., Daughter, Mother, Sister, Spouse",
    lblCopyFamilyContact: "Copy Last Name, Phone, Address & Zip from linked relative",
    missingRelationError: "Relationship (specify how this customer is related to the linked customer)",
    linkedMembersTitle: "Linked Family & Relatives",
    noLinkedMembers: "No family members or relatives linked yet.",
    btnAddRelative: "+ Add Family / Relative",
    btnLinkExistingRelative: "+ Link Existing Client",
    btnUnlink: "Unlink",
    confirmUnlinkTitle: "Remove Family Link",
    confirmUnlinkBody: "Remove the link between {a} and {b}? Both customer records will remain intact.",
    linkExistingDialogTitle: "Link Existing Customer",
    linkExistingDialogBody: "Select an existing customer and specify their relationship to {client}.",
    btnSaveLink: "Link Customers",
    stepGarment: "02 • Silhouette or Custom Record",
    garmentFrock: "Frock",
    descFrock: "11 measurements • 1 sheet per client",
    garmentBlouse: "Blouse",
    descBlouse: "11 measurements • 1 sheet per client",
    garmentLehanga: "Lehanga",
    descLehanga: "9 measurements • 1 sheet per client",
    garmentCustom: "Custom Record",
    descCustom: "Custom fields like Full Length & Front Neck",
    badgeOnePerClient: "1 Per Client",
    badgeAlreadySaved: "Saved • Edit",
    badgeCustomSheet: "Custom Sheet",
    btnCancel: "Cancel",
    btnSaveRecord: "Save Fitting Record",
    archiveHeading: "Client Measurement Archive",
    archiveSub: "Search by first name, last name, preferred name, or phone number.",
    btnNewClient: "+ New Client",
    phSearch: "Search by first name, last name, preferred name, or phone...",
    archiveCountLabel: "{n} clients shown",
    noMatchingClients: "No matching clients found.",
    noClientSelected: "No client selected.",
    selectClientPrompt: "Select a client from the directory to view their profile and garment measurements.",
    noFittingsForClient: "No garment fittings recorded yet for this client.",
    noMeasurementValues: "No measurement values recorded",
    editRecord: "Edit Record",
    editProfile: "Edit Profile",
    deleteCustomer: "Delete Customer",
    lastEditedLabel: "Last Edited",
    profileLastEditedLabel: "Profile Last Edited",
    preferredLabel: "Preferred Name",
    sheetHeading: "{garment} Measurement Sheet",
    sheetSub: "All fields required • Minimum limits checked automatically",
    sheetMeasureCount: "{n} measures",
    customSheetHeading: "Custom Measurement Record",
    customSheetSub: "Add unique measurement fields and values.",
    customFieldCount: "{n} custom fields",
    btnAddCustomField: "+ Add Field",
    phCustomFieldName: "Field Name (e.g., Full Length, Front Neck)",
    phCustomFieldValue: "Value (e.g., 42 in or 8.5 in)",
    btnRemoveRow: "Remove",
    duplicateFieldTitle: "Duplicate Measurement Field",
    duplicateFieldBody: "\"{field}\" is already added to this custom record. Duplicate field names are not allowed.",
    exitCustomTitle: "Are You Sure You Want to Exit?",
    exitCustomBody: "You are currently adding or editing custom record fields. Are you sure you want to exit without saving?",
    btnYesExit: "Yes, Exit",
    btnNoStay: "Stay Here",
    confirmSaveEditTitle: "Confirm Edit Before Saving",
    confirmSaveEditBody: "You're about to edit record {clientName} ({detail}). Do you want to save these changes?",
    btnYesSaveChanges: "Save Changes",
    btnNoCancel: "Cancel",
    minHint: "Min: {min} {unit}",
    reqFieldHint: "Required",
    missingFieldsTitle: "Cannot save — please fill these empty or invalid fields:",
    cautionTitle: "Caution — Unusually Small Measurement Value(s):",
    cautionBody: "Please double-check the entries below before saving. Click Confirm & Save Anyway to proceed.",
    cautionItem: "{field}: entered {entered} (typical minimum is {minVal})",
    btnConfirmSave: "Confirm & Save Anyway",
    duplicateTitle: "Possible Duplicate Customer ({reasons}):",
    duplicateBody: "An existing record matches these details. Verify whether this is the same customer before creating a duplicate.",
    btnOpenExisting: "Open & Edit Existing Client",
    btnViewArchive: "Go to Client Archive",
    switchedToEdit: "A {garment} measurement sheet already exists for this client (Last edited: {stamp}). Multiple {garment} sheets are not allowed—switched to Edit Existing {garment}.",
    savedDialogTitle: "Record Saved",
    savedDialogBody: "Saved {garment} record for {client} (Last edited: {stamp}). Would you like to add more measurements for this client or view them in Client Archive?",
    addMorePrompt: "Add more measurements ({available}):",
    btnGoToArchive: "Go to Client Archive",
    btnOk: "OK",
    dialogInfoBadge: "Notice",
    dialogErrorBadge: "Error",
    dialogWarnBadge: "Alert",
    dialogOkBadge: "Saved",
    fields: {
      "Full Length": "Full Length",
      "Yoke": "Yoke",
      "Shoulder": "Shoulder",
      "Chest": "Chest",
      "Waist": "Waist",
      "Hip": "Hip",
      "Sleeve": "Sleeve",
      "Round": "Round",
      "Armhole": "Armhole",
      "Front Neck": "Front Neck",
      "Back Neck": "Back Neck",
      "Front 1": "Front 1",
      "Front 2": "Front 2",
      "Skirt Length": "Skirt Length",
      "Skirt Waist": "Skirt Waist",
      "Skirt Hip": "Skirt Hip",
      "Blouse Length": "Blouse Length",
      "Blouse Chest": "Blouse Chest",
      "Blouse Waist": "Blouse Waist",
      "Sleeve Length": "Sleeve Length",
      "Dupatta Length": "Dupatta Length",
      "Dupatta Width": "Dupatta Width",
      "Custom Title": "Custom Title",
      "Tailoring Notes": "Tailoring Notes"
    }
  },
  te: {
    brandName: "ఆస్వాని ఫ్యాషన్ బొటిక్",
    tagline: "ఫిట్‌ఫోలియో కౌచర్ అటెలియర్",
    navHub: "స్టూడియో హబ్",
    navNew: "కొత్త ఫిట్టింగ్",
    navArchive: "క్లయింట్ ఆర్కైవ్",
    syncNow: "ఇప్పుడే సింక్ చేయండి",
    online: "ఆన్‌లైన్",
    offline: "ఆఫ్‌లైన్",
    synced: "సింక్ పూర్తయింది",
    syncing: "సింక్ అవుతోంది...",
    syncError: "సింక్ లోపం",
    localOnly: "లోకల్ మాత్రమే",
    queued: "{n} పెండింగ్",
    kickerTailoring: "ప్రత్యేక టైలరింగ్",
    quote: "“ప్రతి ఆకృతి కచ్చితమైన కొలతతో మొదలవుతుంది.”",
    loginSub: "మీ ఈమెయిల్/యూజర్‌నేమ్ మరియు పాస్‌వర్డ్‌తో సైన్ ఇన్ చేయండి",
    hubTitle: "టైలరింగ్ & కొలతల పుస్తకం",
    hubSubtitle: "ఆఫ్‌లైన్ మరియు క్లౌడ్ సింక్, కచ్చితమైన కొలతల తనిఖీతో.",
    statClients: "క్లయింట్లు",
    statFittings: "ఫిట్టింగ్‌లు",
    createEyebrow: "రికార్డ్ రూపొందించండి / సవరించండి",
    newFittingCardTitle: "కొత్త కస్టమర్ ఫిట్టింగ్",
    newFittingCardDesc: "కస్టమర్ వివరాలు, ప్రత్యేక పేరు, మరియు కొలతల రికార్డ్‌లను నమోదు చేయండి.",
    openSheetLink: "కొలతల షీట్ తెరవండి",
    archiveEyebrow: "క్లయింట్ డైరెక్టరీ",
    archiveCardTitle: "కస్టమర్ ఆర్కైవ్",
    archiveCardDesc: "పేరు లేదా ఫోన్ నంబర్‌తో వెతకండి, పాత కొలతలు సవరించండి, కస్టమ్ రికార్డ్‌లు చేర్చండి.",
    browseBookLink: "పుస్తకం చూడండి",
    recentClientsTitle: "ఇటీవలి కస్టమర్ ఫిట్టింగ్‌లు",
    btnViewAll: "అన్నీ చూడండి →",
    noClientsYet: "ఇంకా కస్టమర్ రికార్డ్‌లు లేవు. కొత్త కస్టమర్ ఫిట్టింగ్ క్లిక్ చేయండి.",
    formSubheading: "సేవ్ చేసే ముందు తప్పనిసరి ఫీల్డ్‌లు మరియు కొలతలు నింపాలి.",
    btnBackHub: "← హబ్‌కు వెళ్ళండి",
    stepClient: "01 • కస్టమర్ వివరాలు",
    lblFirstName: "మొదటి పేరు (FN) *",
    phFirstName: "అనన్య",
    lblLastName: "ఇంటి పేరు / చివరి పేరు (LN) *",
    phLastName: "శర్మ",
    lblPhone: "ఫోన్ నంబర్ (PN) *",
    phPhone: "98765 43210",
    lblPreferredName: "ప్రత్యేక పేరు / గుర్తింపు నోట్",
    phPreferredName: "ఉదా: జ్యోతి - నిర్మల లత కూతురు",
    lblEmail: "ఈమెయిల్ చిరునామా",
    phEmail: "client@example.com",
    lblAddress: "చిరునామా",
    phAddress: "వీధి / ప్రాంతం",
    lblZipCode: "పిన్ / జిప్ కోడ్ *",
    phZipCode: "500001",
    lblLastEdited: "చివరిగా మార్చిన సమయం",
    recordedOnSave: "సేవ్ చేసినప్పుడు నమోదు అవుతుంది",
    familyLinkTitle: "కుటుంబ సభ్యులు / బంధువుల లింక్ (ఐచ్ఛికం)",
    linkingToExistingLabel: "ఈ కస్టమర్‌కు కుటుంబ సభ్యుడిని చేర్చుతున్నారు",
    btnClearLink: "లింక్ తొలగించు",
    lblLinkCustomer: "ఇప్పటికే ఉన్న కస్టమర్‌తో లింక్ చేయండి",
    noneOption: "— ఏదీ లేదు —",
    lblRelation: "బంధుత్వం (ఈ కస్టమర్ వారికి ఏమవుతారు)",
    phRelation: "ఉదా: కూతురు, తల్లి, సోదరి, భార్య",
    lblCopyFamilyContact: "బంధువు ఇంటి పేరు, ఫోన్, చిరునామా & పిన్ కాపీ చేయండి",
    missingRelationError: "బంధుత్వం (లింక్ చేసిన కస్టమర్‌తో సంబంధం నమోదు చేయండి)",
    linkedMembersTitle: "లింక్ అయిన కుటుంబ సభ్యులు & బంధువులు",
    noLinkedMembers: "ఇంకా కుటుంబ సభ్యులు ఎవరూ లింక్ కాలేదు.",
    btnAddRelative: "+ కుటుంబ సభ్యుడిని చేర్చండి",
    btnLinkExistingRelative: "+ ఉన్న కస్టమర్‌ను లింక్ చేయండి",
    btnUnlink: "లింక్ తీసివేయి",
    confirmUnlinkTitle: "కుటుంబ లింక్ తొలగించండి",
    confirmUnlinkBody: "{a} మరియు {b} మధ్య లింక్ తొలగించాలా? ఇద్దరి రికార్డులు అలాగే ఉంటాయి.",
    linkExistingDialogTitle: "ఇప్పటికే ఉన్న కస్టమర్‌ను లింక్ చేయండి",
    linkExistingDialogBody: "కస్టమర్‌ను ఎంచుకుని {client} తో వారి బంధుత్వాన్ని నమోదు చేయండి.",
    btnSaveLink: "లింక్ సేవ్ చేయండి",
    stepGarment: "02 • దుస్తువు రకం లేదా కస్టమ్ రికార్డ్ ఎంచుకోండి",
    garmentFrock: "ఫ్రాక్",
    descFrock: "11 కొలతలు • క్లయింట్‌కు 1 షీట్",
    garmentBlouse: "బ్లౌజ్",
    descBlouse: "11 కొలతలు • క్లయింట్‌కు 1 షీట్",
    garmentLehanga: "లెహంగా",
    descLehanga: "9 కొలతలు • క్లయింట్‌కు 1 షీట్",
    garmentCustom: "కస్టమ్ రికార్డ్",
    descCustom: "పూర్తి పొడవు, ముందు మెడ వంటి ఫీల్డ్‌లు",
    badgeOnePerClient: "క్లయింట్‌కు 1 షీట్",
    badgeAlreadySaved: "ఉంది • సవరించండి",
    badgeCustomSheet: "కస్టమ్ షీట్",
    btnCancel: "రద్దు చేయండి",
    btnSaveRecord: "రికార్డ్ సేవ్ చేయండి",
    archiveHeading: "కస్టమర్ కొలతల ఆర్కైవ్",
    archiveSub: "మొదటి పేరు, ఇంటి పేరు, ప్రత్యేక పేరు లేదా ఫోన్ నంబర్ ద్వారా శోధించండి.",
    btnNewClient: "+ కొత్త క్లయింట్",
    phSearch: "మొదటి పేరు, ఇంటి పేరు, ప్రత్యేక పేరు లేదా ఫోన్‌తో వెతకండి...",
    archiveCountLabel: "{n} క్లయింట్లు",
    noMatchingClients: "సరిపోయే క్లయింట్‌లు లేరు.",
    noClientSelected: "క్లయింట్ ఎంచుకోబడలేదు.",
    selectClientPrompt: "వివరాలు మరియు కొలతలు చూడటానికి జాబితా నుండి క్లయింట్‌ను ఎంచుకోండి.",
    noFittingsForClient: "ఈ క్లయింట్‌కు ఇంకా కొలతల రికార్డ్‌లు లేవు.",
    noMeasurementValues: "కొలత విలువలు నమోదు కాలేదు",
    editRecord: "సవరించండి",
    editProfile: "ప్రొఫైల్ సవరించండి",
    deleteCustomer: "తొలగించండి",
    lastEditedLabel: "చివరిగా మార్చిన సమయం",
    profileLastEditedLabel: "ప్రొఫైల్ చివరిగా మార్చిన సమయం",
    preferredLabel: "ప్రత్యేక పేరు",
    sheetHeading: "{garment} కొలతల షీట్",
    sheetSub: "అన్ని ఫీల్డ్‌లు తప్పనిసరి • కనీస కొలత పరిమితులు తనిఖీ చేయబడతాయి",
    sheetMeasureCount: "{n} కొలతలు",
    customSheetHeading: "కస్టమ్ కొలతల రికార్డ్",
    customSheetSub: "పూర్తి పొడవు, ముందు మెడ వంటి కొలత ఫీల్డ్‌లు మరియు విలువలు చేర్చండి.",
    customFieldCount: "{n} కస్టమ్ ఫీల్డ్‌లు",
    btnAddCustomField: "+ ఫీల్డ్ చేర్చండి",
    phCustomFieldName: "ఫీల్డ్ పేరు (ఉదా: పూర్తి పొడవు, ముందు మెడ)",
    phCustomFieldValue: "విలువ (ఉదా: 42 in లేదా 8.5 in)",
    btnRemoveRow: "తొలగించండి",
    duplicateFieldTitle: "ఒకే కొలత ఫీల్డ్ మళ్ళీ ఉంది",
    duplicateFieldBody: "\"{field}\" ఫీల్డ్ ఇప్పటికే ఈ కస్టమ్ రికార్డ్‌లో ఉంది. ఒకే పేరుతో రెండు ఫీల్డ్‌లు అనుమతించబడవు.",
    exitCustomTitle: "మీరు ఖచ్చితంగా నిష్క్రమించాలనుకుంటున్నారా?",
    exitCustomBody: "మీరు కస్టమ్ కొలత ఫీల్డ్‌లను నమోదు చేస్తున్నారు. సేవ్ చేయకుండా నిష్క్రమించాలనుకుంటున్నారా?",
    btnYesExit: "అవును, నిష్క్రమించండి",
    btnNoStay: "ఇక్కడే ఉండండి",
    confirmSaveEditTitle: "సేవ్ చేసే ముందు సవరణ నిర్ధారణ",
    confirmSaveEditBody: "మీరు {clientName} ({detail}) రికార్డ్‌ను సవరించబోతున్నారు. మార్పులను సేవ్ చేయాలా?",
    btnYesSaveChanges: "మార్పులు సేవ్ చేయండి",
    btnNoCancel: "రద్దు చేయండి",
    minHint: "కనీస కొలత: {min} {unit}",
    reqFieldHint: "తప్పనిసరి",
    missingFieldsTitle: "సేవ్ చేయలేము — దయచేసి ఈ ఖాళీ/తప్పు ఫీల్డ్‌లను సరిచేయండి:",
    cautionTitle: "హెచ్చరిక — చాలా తక్కువ కొలత విలువ:",
    cautionBody: "సేవ్ చేసే ముందు ఈ కొలతలను మరొకసారి తనిఖీ చేయండి. కొనసాగాలంటే నిర్ధారించి సేవ్ చేయండి క్లిక్ చేయండి.",
    cautionItem: "{field}: నమోదు చేసింది {entered} (సాధారణ కనీస పరిమితి {minVal})",
    btnConfirmSave: "నిర్ధారించి సేవ్ చేయండి",
    duplicateTitle: "ఇప్పటికే ఉన్న కస్టమర్‌తో సరిపోలుతోంది ({reasons}):",
    duplicateBody: "ఈ వివరాలతో ఇప్పటికే ఒక రికార్డ్ ఉంది. ఇద్దరూ ఒకరేనా కాదా నిర్ధారించుకోండి.",
    btnOpenExisting: "ఉన్న క్లయింట్‌ను తెరచి సవరించండి",
    btnViewArchive: "క్లయింట్ ఆర్కైవ్‌కు వెళ్ళండి",
    switchedToEdit: "ఈ క్లయింట్‌కు {garment} షీట్ ఇప్పటికే ఉంది (చివరిగా మార్చినది: {stamp}). ఒకే రకం షీట్ మళ్ళీ చేర్చలేము—సవరణ మోడ్‌కు మార్చబడింది.",
    savedDialogTitle: "రికార్డ్ సేవ్ చేయబడింది",
    savedDialogBody: "{client} కోసం {garment} రికార్డ్ సేవ్ చేయబడింది (చివరిగా మార్చినది: {stamp}). మరిన్ని కొలతలు చేర్చాలా లేదా క్లయింట్ ఆర్కైవ్‌కు వెళ్ళాలా?",
    addMorePrompt: "మరిన్ని కొలతలు చేర్చండి ({available}):",
    btnGoToArchive: "క్లయింట్ ఆర్కైవ్‌కు వెళ్ళండి",
    btnOk: "సరే",
    dialogInfoBadge: "సమాచారం",
    dialogErrorBadge: "లోపం",
    dialogWarnBadge: "హెచ్చరిక",
    dialogOkBadge: "సేవ్ అయింది",
    fields: {
      "Full Length": "పూర్తి పొడవు",
      "Yoke": "యోక్ పొడవు",
      "Shoulder": "భుజం (షోల్డర్)",
      "Chest": "ఛాతీ",
      "Waist": "నడుము",
      "Hip": "తుంటి",
      "Sleeve": "చేయి పొడవు",
      "Round": "చేయి చుట్టుకొలత",
      "Armhole": "చంక రంధ్రం",
      "Front Neck": "ముందు మెడ",
      "Back Neck": "వెనుక మెడ",
      "Front 1": "ఫ్రంట్ 1",
      "Front 2": "ఫ్రంట్ 2",
      "Skirt Length": "స్కర్ట్ పొడవు",
      "Skirt Waist": "స్కర్ట్ నడుము",
      "Skirt Hip": "స్కర్ట్ తుంటి",
      "Blouse Length": "బ్లౌజ్ పొడవు",
      "Blouse Chest": "బ్లౌజ్ ఛాతీ",
      "Blouse Waist": "బ్లౌజ్ నడుము",
      "Sleeve Length": "స్లీవ్ పొడవు",
      "Dupatta Length": "చున్నీ పొడవు",
      "Dupatta Width": "చున్నీ వెడల్పు",
      "Custom Title": "కస్టమ్ శీర్షిక",
      "Tailoring Notes": "టైలరింగ్ నోట్స్"
    }
  }
};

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
  ],
  Custom: []
};

const MIN_LIMITS_IN = {
  "Full Length": 8,
  "Yoke": 4,
  "Shoulder": 6,
  "Chest": 16,
  "Waist": 14,
  "Hip": 18,
  "Sleeve": 2,
  "Round": 5,
  "Armhole": 6,
  "Front Neck": 3,
  "Back Neck": 3,
  "Front 1": 4,
  "Front 2": 4,
  "Skirt Length": 12,
  "Skirt Waist": 14,
  "Skirt Hip": 18,
  "Blouse Length": 7,
  "Blouse Chest": 16,
  "Blouse Waist": 14,
  "Sleeve Length": 2,
  "Dupatta Length": 36,
  "Dupatta Width": 15
};

const CUSTOM_PRESET_FIELDS = [
  "Full Length",
  "Front Neck",
  "Back Neck",
  "Shoulder",
  "Chest",
  "Waist",
  "Sleeve"
];

const RECIPROCAL_RELATIONS = {
  mother: "Daughter / Son",
  mom: "Daughter / Son",
  father: "Daughter / Son",
  dad: "Daughter / Son",
  daughter: "Parent",
  son: "Parent",
  sister: "Sister / Brother",
  brother: "Sister / Brother",
  wife: "Husband",
  husband: "Wife",
  spouse: "Spouse",
  "wife / spouse": "Husband / Spouse",
  "husband / spouse": "Wife / Spouse",
  "mother-in-law": "Daughter-in-Law / Son-in-Law",
  "daughter-in-law": "Mother-in-Law / Father-in-Law",
  "son-in-law": "Mother-in-Law / Father-in-Law",
  aunt: "Niece / Nephew",
  uncle: "Niece / Nephew",
  niece: "Aunt / Uncle",
  nephew: "Aunt / Uncle",
  cousin: "Cousin",
  grandmother: "Grandchild",
  grandfather: "Grandchild",
  granddaughter: "Grandparent",
  grandson: "Grandparent"
};

const WEAK_PASSWORDS = new Set([
  "password", "password1", "password123", "12345678", "123456789",
  "qwerty123", "aaswani123", "fitfolio123", "admin123"
]);

function inferReciprocalRelation(relation) {
  const clean = String(relation || "").trim();
  if (!clean) return "Relative";
  const mapped = RECIPROCAL_RELATIONS[clean.toLowerCase()];
  return mapped || `Relative (${clean})`;
}

let activeUser = null;
let activeCustomerId = null;
let editingCustomerId = null;
let editingMeasurementId = null;
let editingIsCustomRecord = false;
let presetLinkParentCustomer = null;
let currentUnit = "in";
let currentLang = localStorage.getItem(LANG_STORAGE_KEY) === "te" ? "te" : "en";
let isSyncing = false;
let lastSyncError = "";
let pendingCautionBypassKey = "";
let dialogResolve = null;
let currentViewId = "loginView";

// ================= DIALOG HELPER =================
function showDialog({ title, bodyHtml = "", badgeType = "info", badgeText = "", buttons = [] }) {
  const backdrop = document.getElementById("appDialogBackdrop");
  const badgeEl = document.getElementById("appDialogBadge");
  const titleEl = document.getElementById("appDialogTitle");
  const bodyEl = document.getElementById("appDialogBody");
  const actionsEl = document.getElementById("appDialogActions");

  const defaultBadge =
    badgeType === "err" ? t("dialogErrorBadge") :
    badgeType === "warn" ? t("dialogWarnBadge") :
    badgeType === "ok" ? t("dialogOkBadge") : t("dialogInfoBadge");

  badgeEl.className = `modal-badge ${badgeType === "info" ? "ok" : badgeType}`;
  badgeEl.textContent = badgeText || defaultBadge;
  titleEl.textContent = title;
  bodyEl.innerHTML = bodyHtml;

  const actionDefs = buttons.length > 0
    ? buttons
    : [{ label: t("btnOk"), value: true, primary: true }];

  return new Promise(resolve => {
    dialogResolve = resolve;
    actionsEl.innerHTML = "";
    actionDefs.forEach(btn => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = btn.primary ? "btn-couture" : "icon-btn";
      el.style.padding = "10px 18px";
      el.style.fontSize = "0.84rem";
      el.textContent = btn.label;
      el.onclick = () => closeDialog(btn.value);
      actionsEl.appendChild(el);
    });
    backdrop.classList.add("open");
  });
}

function closeDialog(resultValue = false) {
  const backdrop = document.getElementById("appDialogBackdrop");
  backdrop.classList.remove("open");
  if (dialogResolve) {
    const fn = dialogResolve;
    dialogResolve = null;
    fn(resultValue);
  }
}

// ================= LANGUAGE & TIMESTAMP HELPERS =================
function t(key, params = {}) {
  const dict = I18N[currentLang] || I18N.en;
  let template = dict[key] !== undefined ? dict[key] : (I18N.en[key] !== undefined ? I18N.en[key] : key);
  Object.entries(params).forEach(([k, v]) => {
    template = template.replaceAll(`{${k}}`, String(v));
  });
  return template;
}

function fieldLabel(fieldName) {
  const dict = I18N[currentLang] || I18N.en;
  return (dict.fields && dict.fields[fieldName]) || fieldName;
}

function garmentName(garment) {
  if (garment === "Frock") return t("garmentFrock");
  if (garment === "Blouse") return t("garmentBlouse");
  if (garment === "Lehanga") return t("garmentLehanga");
  if (garment === "Custom") return t("garmentCustom");
  return garment;
}

function applyLanguage() {
  document.documentElement.lang = currentLang === "te" ? "te" : "en";
  document.getElementById("langBtnEn")?.classList.toggle("active", currentLang === "en");
  document.getElementById("langBtnTe")?.classList.toggle("active", currentLang === "te");

  document.querySelectorAll("[data-i18n]").forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });

  const syncBtn = document.getElementById("syncNowBtn");
  if (syncBtn) syncBtn.textContent = t("syncNow");

  const activeGarment = document.getElementById("selectedGarment")?.value;
  if (activeGarment) {
    if (activeGarment === "Custom") {
      const titleVal = document.getElementById("customRecordTitle")?.value || "";
      const rows = getCustomBuilderRows();
      selectGarment("Custom", { title: titleVal, rows }, false);
    } else {
      const currentVals = {};
      document.querySelectorAll("#dynamicSheetWrap .measure-cell[data-field]").forEach(cell => {
        const f = cell.dataset.field;
        const inp = cell.querySelector("input[data-input='true']");
        if (inp) currentVals[f] = inp.value;
      });
      selectGarment(activeGarment, currentVals, false);
    }
  }
}

function setLanguage(lang) {
  currentLang = lang === "te" ? "te" : "en";
  localStorage.setItem(LANG_STORAGE_KEY, currentLang);
  applyLanguage();
  updateNetIndicator();
  updateQueueStatus();
  if (document.getElementById("hubView")?.classList.contains("active")) refreshHubStats();
  if (document.getElementById("archiveView")?.classList.contains("active")) renderArchiveDirectory();
}

function formatDateTime(isoString) {
  if (!isoString) return "—";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return String(isoString);
  return d.toLocaleString(currentLang === "te" ? "te-IN" : "en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
}

function getMinThresholdForField(fieldName, unit = currentUnit) {
  const baseIn = MIN_LIMITS_IN[fieldName];
  if (typeof baseIn !== "number") return null;
  if (unit === "cm") {
    return parseFloat((baseIn * 2.54).toFixed(1));
  }
  return baseIn;
}

// ================= COMPLEXITY VALIDATION & PROFILE AVATAR =================
function validateIdentifier(raw) {
  const val = String(raw || "").trim().toLowerCase();
  if (!val) return { ok: false, reason: "Enter an email address or username." };
  if (val.length > 120) return { ok: false, reason: "Email or username must be 120 characters or fewer." };

  if (val.includes("@")) {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val);
    return emailOk
      ? { ok: true, normalized: val }
      : { ok: false, reason: "Enter a valid email address (for example, stylist@aaswani.com)." };
  }

  const userOk = /^[a-z0-9][a-z0-9._-]{2,31}$/.test(val);
  return userOk
    ? { ok: true, normalized: val }
    : { ok: false, reason: "Username must be 3–32 characters (letters, numbers, ., _, -) and start with a letter or number." };
}

function checkPasswordComplexity(password, identifier = "") {
  const pw = String(password || "");
  const normId = String(identifier || "").trim().toLowerCase();
  const checks = {
    length: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    number: /[0-9]/.test(pw),
    special: /[^A-Za-z0-9]/.test(pw),
    notCommon: pw.length > 0 && pw.toLowerCase() !== normId && !WEAK_PASSWORDS.has(pw.toLowerCase())
  };
  return { valid: Object.values(checks).every(Boolean), checks };
}

function renderPasswordChecklist(containerId, password, identifier = "") {
  const el = document.getElementById(containerId);
  if (!el) return;
  const { checks } = checkPasswordComplexity(password, identifier);
  const items = [
    [checks.length, "At least 8 characters"],
    [checks.upper, "One uppercase letter (A–Z)"],
    [checks.lower, "One lowercase letter (a–z)"],
    [checks.number, "One number (0–9)"],
    [checks.special, "One special character (!@#$%^&*)"],
    [checks.notCommon, "Not a common password or your username/email"]
  ];
  el.innerHTML = items.map(([ok, label]) =>
    `<li class="${ok ? "met" : ""}">${ok ? "✓" : "•"} ${escapeHtml(label)}</li>`
  ).join("");
}

function getUserInitials(user) {
  const source = (user?.displayName || user?.email || "U").trim();
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function renderHeaderProfile() {
  const container = document.getElementById("profileMenuRoot");
  const avatarContent = document.getElementById("profileAvatarContent");
  const nameEl = document.getElementById("profileTriggerName");
  const emailEl = document.getElementById("profileMenuEmail");

  if (!container || !avatarContent || !nameEl) return;

  if (!activeUser) {
    container.style.display = "none";
    return;
  }

  container.style.display = "inline-block";
  nameEl.textContent = activeUser.displayName || activeUser.email;
  if (emailEl) emailEl.textContent = activeUser.email;

  if (activeUser.avatarUrl) {
    avatarContent.innerHTML = `<img src="${activeUser.avatarUrl}" alt="Profile photo" />`;
  } else {
    avatarContent.textContent = getUserInitials(activeUser);
  }
}

function compressAvatarFile(file, maxSize = 240, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image format."));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        canvas.width = maxSize;
        canvas.height = maxSize;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, sx, sy, side, side, 0, 0, maxSize, maxSize);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function handleAvatarUpload(event) {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file || !activeUser) return;

  if (!file.type.startsWith("image/")) {
    await showDialog({
      title: "Invalid Photo",
      bodyHtml: "<p>Please choose a PNG, JPG, or WEBP image file.</p>",
      badgeType: "err"
    });
    return;
  }

  try {
    const dataUrl = await compressAvatarFile(file);
    const now = new Date().toISOString();
    const existing = await db.users.get(activeUser.id);
    const updatedUser = {
      ...(existing || {}),
      id: activeUser.id,
      email: activeUser.email,
      displayName: activeUser.displayName,
      avatarUrl: dataUrl,
      updatedAt: now,
      syncStatus: "pending"
    };
    await db.users.put(updatedUser);
    activeUser = { ...activeUser, avatarUrl: dataUrl };
    renderHeaderProfile();
    await updateQueueStatus();
    if (navigator.onLine && supabaseClient) await syncNow(false);
  } catch (err) {
    await showDialog({
      title: "Photo Upload Failed",
      bodyHtml: `<p>${escapeHtml(err.message)}</p>`,
      badgeType: "err"
    });
  }
}

async function removeProfilePhoto() {
  if (!activeUser) return;
  const now = new Date().toISOString();
  const existing = await db.users.get(activeUser.id);
  if (existing) {
    await db.users.put({
      ...existing,
      avatarUrl: "",
      updatedAt: now,
      syncStatus: "pending"
    });
  }
  activeUser = { ...activeUser, avatarUrl: "" };
  renderHeaderProfile();
  await updateQueueStatus();
  if (navigator.onLine && supabaseClient) await syncNow(false);
}

function openAccountSettingsFromMenu() {
  setAuthMode("register");
  const regName = document.getElementById("regName");
  const regEmail = document.getElementById("regEmail");
  if (regName && activeUser) regName.value = activeUser.displayName || "";
  if (regEmail && activeUser) regEmail.value = activeUser.email || "";
  renderPasswordChecklist("regPasswordRules", document.getElementById("regPassword")?.value || "", regEmail?.value || "");
  switchView("loginView");
}

async function deleteCurrentAccount() {
  if (!activeUser) return;
  const targetUser = { ...activeUser };
  const labelText = targetUser.displayName
    ? `${targetUser.displayName} (${targetUser.email})`
    : targetUser.email;

  const confirmed = await showDialog({
    title: "Delete Account",
    bodyHtml: `<p>Are you sure you want to permanently delete the account <strong>${escapeHtml(labelText)}</strong>? This removes your sign-in credentials and clears any remembered device sign-in.</p>`,
    badgeType: "err",
    buttons: [
      { label: "Delete Account", value: true, primary: true },
      { label: "Cancel", value: false, primary: false }
    ]
  });
  if (!confirmed) return;

  await db.users.delete(targetUser.id);

  const rawRem = localStorage.getItem(REMEMBERED_DEVICE_KEY);
  if (rawRem) {
    try {
      const rem = JSON.parse(rawRem);
      if (rem.userId === targetUser.id || normalizeIdentifier(rem.email) === normalizeIdentifier(targetUser.email)) {
        localStorage.removeItem(REMEMBERED_DEVICE_KEY);
        const rememberBox = document.getElementById("rememberDeviceCheck");
        if (rememberBox) rememberBox.checked = false;
      }
    } catch (_) {
      localStorage.removeItem(REMEMBERED_DEVICE_KEY);
    }
  }

  if (navigator.onLine && supabaseClient) {
    const { error } = await supabaseClient
      .from("boutique_users")
      .delete()
      .eq("id", targetUser.id);
    if (error) {
      console.warn("Could not delete remote boutique_users row:", error.message);
    }
  }

  activeUser = null;
  renderHeaderProfile();
  await updateQueueStatus();
  setAuthMode("signin");
  await switchView("loginView", { replaceHistory: true });
}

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

function saveRememberedCredentials(userId, email, plainPassword) {
  const tokenBytes = crypto.getRandomValues(new Uint8Array(16));
  const encodedPw = btoa(unescape(encodeURIComponent(plainPassword)));
  localStorage.setItem(
    REMEMBERED_DEVICE_KEY,
    JSON.stringify({
      userId,
      email,
      secret: encodedPw,
      deviceToken: bytesToHex(tokenBytes),
      rememberedAt: new Date().toISOString(),
      autofillCount: 0
    })
  );
}

function decodeRememberedPassword(encoded) {
  if (!encoded) return "";
  try {
    return decodeURIComponent(escape(atob(encoded)));
  } catch (_) {
    return "";
  }
}

function applyRememberedAutofillOnLoad() {
  const raw = localStorage.getItem(REMEMBERED_DEVICE_KEY);
  const emailInput = document.getElementById("loginEmail");
  const pwInput = document.getElementById("loginPassword");
  const rememberBox = document.getElementById("rememberDeviceCheck");
  if (!raw) return;

  try {
    const parsed = JSON.parse(raw);
    const createdMs = Date.parse(parsed.rememberedAt || "");
    const ageDays = Number.isFinite(createdMs) ? (Date.now() - createdMs) / 86400000 : Infinity;
    const count = Number(parsed.autofillCount || 0);
    const plainPw = decodeRememberedPassword(parsed.secret);

    if (!parsed.email || !plainPw || count >= REMEMBER_MAX_AUTOFILLS || ageDays >= REMEMBER_MAX_DAYS) {
      localStorage.removeItem(REMEMBERED_DEVICE_KEY);
      if (rememberBox) rememberBox.checked = false;
      return;
    }

    if (emailInput) emailInput.value = parsed.email;
    if (pwInput) pwInput.value = plainPw;
    if (rememberBox) rememberBox.checked = true;

    parsed.autofillCount = count + 1;
    localStorage.setItem(REMEMBERED_DEVICE_KEY, JSON.stringify(parsed));
  } catch (_) {
    localStorage.removeItem(REMEMBERED_DEVICE_KEY);
  }
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  const idCheck = validateIdentifier(document.getElementById("loginEmail").value);
  const password = document.getElementById("loginPassword").value;
  const rememberDevice = Boolean(document.getElementById("rememberDeviceCheck")?.checked);

  if (!idCheck.ok || !password) {
    await showDialog({
      title: t("dialogErrorBadge"),
      bodyHtml: `<p>${escapeHtml(idCheck.ok ? "Enter your password." : idCheck.reason)}</p>`,
      badgeType: "err"
    });
    return;
  }

  if (navigator.onLine && supabaseClient) {
    await pullUsersFromCloud();
  }

  const localUser = await db.users.where("email").equals(idCheck.normalized).first();
  if (!localUser) {
    await showDialog({
      title: t("dialogErrorBadge"),
      bodyHtml: "<p>No account found for that email or username.</p>",
      badgeType: "err"
    });
    return;
  }

  const computed = await hashPassword(password, localUser.passwordSalt);
  if (!constantTimeEqual(computed.hashHex, localUser.passwordHash)) {
    await showDialog({
      title: t("dialogErrorBadge"),
      bodyHtml: "<p>Incorrect password.</p>",
      badgeType: "err"
    });
    return;
  }

  await completeSignIn(localUser, rememberDevice, password);
}

async function handleRegisterOrUpdateUser(e) {
  e.preventDefault();
  const idCheck = validateIdentifier(document.getElementById("regEmail").value);
  const displayName = (document.getElementById("regName")?.value || "").trim();
  const password = document.getElementById("regPassword").value;
  const rememberDevice = Boolean(document.getElementById("rememberDeviceCheck")?.checked);

  if (!idCheck.ok) {
    await showDialog({
      title: t("dialogErrorBadge"),
      bodyHtml: `<p>${escapeHtml(idCheck.reason)}</p>`,
      badgeType: "err"
    });
    return;
  }

  const pwCheck = checkPasswordComplexity(password, idCheck.normalized);
  if (!pwCheck.valid) {
    renderPasswordChecklist("regPasswordRules", password, idCheck.normalized);
    await showDialog({
      title: "Weak Password",
      bodyHtml: "<p>Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character (and not match your email/username or a common password).</p>",
      badgeType: "err"
    });
    return;
  }

  if (navigator.onLine && supabaseClient) {
    await pullUsersFromCloud();
  }

  const existing = await db.users.where("email").equals(idCheck.normalized).first();
  const hashed = await hashPassword(password);
  const now = new Date().toISOString();

  const userRecord = {
    id: existing ? existing.id : crypto.randomUUID(),
    email: idCheck.normalized,
    displayName: displayName || (existing ? existing.displayName : idCheck.normalized.split("@")[0]),
    avatarUrl: existing ? (existing.avatarUrl || "") : "",
    passwordHash: hashed.hashHex,
    passwordSalt: hashed.saltHex,
    updatedAt: now,
    syncStatus: "pending"
  };

  await db.users.put(userRecord);
  await completeSignIn(userRecord, rememberDevice, password);
}

async function handleForgotPasswordSubmit(e) {
  e.preventDefault();
  const idCheck = validateIdentifier(document.getElementById("forgotEmail").value);
  const newPw = document.getElementById("forgotNewPassword").value;
  const confirmPw = document.getElementById("forgotConfirmPassword").value;
  const rememberDevice = Boolean(document.getElementById("rememberDeviceCheck")?.checked);

  if (!idCheck.ok) {
    await showDialog({
      title: t("dialogErrorBadge"),
      bodyHtml: `<p>${escapeHtml(idCheck.reason)}</p>`,
      badgeType: "err"
    });
    return;
  }

  const pwCheck = checkPasswordComplexity(newPw, idCheck.normalized);
  if (!pwCheck.valid) {
    renderPasswordChecklist("forgotPasswordRules", newPw, idCheck.normalized);
    await showDialog({
      title: "Weak Password",
      bodyHtml: "<p>New password must be at least 8 characters and include uppercase, lowercase, a number, and a special character.</p>",
      badgeType: "err"
    });
    return;
  }

  if (newPw !== confirmPw) {
    await showDialog({
      title: t("dialogErrorBadge"),
      bodyHtml: "<p>New password and confirmation do not match.</p>",
      badgeType: "err"
    });
    return;
  }

  if (navigator.onLine && supabaseClient) {
    await pullUsersFromCloud();
  }

  const existing = await db.users.where("email").equals(idCheck.normalized).first();
  if (!existing) {
    await showDialog({
      title: "Account Not Found",
      bodyHtml: "<p>No account matches that email or username. Switch to <strong>Create / Update</strong> to register.</p>",
      badgeType: "err"
    });
    return;
  }

  const hashed = await hashPassword(newPw);
  const now = new Date().toISOString();
  const updated = {
    ...existing,
    passwordHash: hashed.hashHex,
    passwordSalt: hashed.saltHex,
    updatedAt: now,
    syncStatus: "pending"
  };

  await db.users.put(updated);
  await completeSignIn(updated, rememberDevice, newPw);
}

async function completeSignIn(userRecord, rememberDevice, plainPassword = "") {
  activeUser = {
    id: userRecord.id,
    email: userRecord.email,
    displayName: userRecord.displayName,
    avatarUrl: userRecord.avatarUrl || ""
  };

  if (rememberDevice && plainPassword) {
    saveRememberedCredentials(userRecord.id, userRecord.email, plainPassword);
  } else if (!rememberDevice) {
    localStorage.removeItem(REMEMBERED_DEVICE_KEY);
  }

  renderHeaderProfile();
  await switchView("hubView", { replaceHistory: true });
  if (navigator.onLine) await syncNow(false);
}

function lockPortal() {
  activeUser = null;
  renderHeaderProfile();
  const pwInput = document.getElementById("loginPassword");
  if (pwInput) pwInput.value = "";
  setAuthMode("signin");
  applyRememberedAutofillOnLoad();
  switchView("loginView", { replaceHistory: true });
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

// ================= VIEW ROUTING & BROWSER HISTORY GUARD =================
window.addEventListener("popstate", async (event) => {
  if (!activeUser) {
    await switchView("loginView", { fromPopstate: true });
    return;
  }

  const state = event.state;
  const targetView = state && state.viewId && state.viewId !== "loginView"
    ? state.viewId
    : "hubView";

  if (state && state.customerId) {
    activeCustomerId = state.customerId;
  }

  if (!state || !state.viewId || state.viewId === "loginView") {
    history.pushState({ viewId: "hubView" }, "", "#hubView");
  }

  await switchView(targetView, { fromPopstate: true });
});

async function switchView(viewId, options = {}) {
  const { fromPopstate = false, replaceHistory = false } = options;

  if (viewId !== "loginView" && !activeUser) {
    viewId = "loginView";
  }

  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  const target = document.getElementById(viewId);
  if (target) target.classList.add("active");
  currentViewId = viewId;

  const unlocked = Boolean(activeUser) && viewId !== "loginView";
  const navTabs = document.getElementById("navTabs");
  const bottomNav = document.getElementById("mobileBottomNav");
  if (navTabs) navTabs.classList.toggle("visible", unlocked);
  if (bottomNav) bottomNav.classList.toggle("active-user", unlocked);
  renderHeaderProfile();

  document.querySelectorAll(".nav-tab, .mobile-nav-btn").forEach(tab => {
    tab.classList.toggle("active", tab.dataset.view === viewId);
  });

  if (!fromPopstate && window.history && window.history.pushState) {
    const historyState = {
      viewId,
      customerId: viewId === "archiveView" ? activeCustomerId : null
    };
    const hash = `#${viewId}`;
    if (replaceHistory) {
      window.history.replaceState(historyState, "", hash);
    } else if (!window.history.state || window.history.state.viewId !== viewId || window.history.state.customerId !== historyState.customerId) {
      window.history.pushState(historyState, "", hash);
    }
  }

  if (viewId === "hubView") await refreshHubStats();
  if (viewId === "archiveView") await renderArchiveDirectory();
  applyLanguage();
  await updateQueueStatus();
}

// ================= HUB & STATS =================
async function getActiveCustomers() {
  const all = await db.customers.orderBy("updatedAt").reverse().toArray();
  return all.filter(c => !c.deletedAt);
}

async function getAllRecordsForCustomer(customerId) {
  const standard = await db.measurements.where("customerId").equals(customerId).toArray();
  const custom = await db.customMeasurements.where("customerId").equals(customerId).toArray();
  const normalizedCustom = custom.map(cm => ({
    id: cm.id,
    customerId: cm.customerId,
    garmentType: "Custom",
    customTitle: cm.title || garmentName("Custom"),
    unit: cm.unit || "in",
    values: cm.fields || {},
    createdAt: cm.createdAt,
    updatedAt: cm.updatedAt || cm.createdAt,
    isCustomRecord: true
  }));
  return [...standard, ...normalizedCustom];
}

async function refreshHubStats() {
  const customers = await getActiveCustomers();
  const activeIds = new Set(customers.map(c => c.id));
  const allMeasurements = await db.measurements.toArray();
  const allCustom = await db.customMeasurements.toArray();
  const activeCount =
    allMeasurements.filter(m => activeIds.has(m.customerId)).length +
    allCustom.filter(cm => activeIds.has(cm.customerId)).length;

  document.getElementById("statClients").textContent = customers.length;
  document.getElementById("statFittings").textContent = activeCount;

  const recentWrap = document.getElementById("recentClientsList");
  if (customers.length === 0) {
    recentWrap.innerHTML = `<p style="color:var(--muted); font-size:0.9rem;">${escapeHtml(t("noClientsYet"))}</p>`;
    return;
  }

  recentWrap.innerHTML = customers.slice(0, 6).map(c => `
    <div class="client-mini-card" onclick="jumpToCustomer('${c.id}')">
      <div>
        <div class="client-mini-top">
          <span class="client-mini-name">
            ${escapeHtml(c.firstName)} ${escapeHtml(c.lastName)}
          </span>
          ${c.preferredName ? `<span class="client-mini-pref">${escapeHtml(c.preferredName)}</span>` : ""}
        </div>
        <div class="client-mini-meta tabular-nums">
          ${escapeHtml(c.phone)} • ${escapeHtml(formatDateTime(c.updatedAt))}
        </div>
      </div>
      <span style="color:var(--gold); font-weight:700; font-size:1.1rem;">→</span>
    </div>
  `).join("");
}

async function jumpToCustomer(customerId) {
  activeCustomerId = customerId;
  await switchView("archiveView");
}

// ================= FAMILY / RELATIVE LINKING HELPERS =================
async function getLinkedRelativesForCustomer(customerId) {
  const allLinks = await db.customerLinks.toArray();
  const activeLinks = allLinks.filter(
    l => !l.deletedAt && (l.customerAId === customerId || l.customerBId === customerId)
  );

  const results = [];
  for (const link of activeLinks) {
    const isA = link.customerAId === customerId;
    const otherId = isA ? link.customerBId : link.customerAId;
    const relationLabel = isA
      ? (link.relationBToA || link.relationAToB || "Relative")
      : (link.relationAToB || link.relationBToA || "Relative");

    const otherCustomer = await db.customers.get(otherId);
    if (otherCustomer && !otherCustomer.deletedAt) {
      results.push({
        linkId: link.id,
        customer: otherCustomer,
        relation: relationLabel
      });
    }
  }
  return results;
}

async function upsertCustomerLink(existingCustomerId, newCustomerId, newCustomerRelationToExisting) {
  if (!existingCustomerId || !newCustomerId || existingCustomerId === newCustomerId) return;

  const allLinks = await db.customerLinks.toArray();
  const existingPair = allLinks.find(
    l =>
      !l.deletedAt &&
      ((l.customerAId === existingCustomerId && l.customerBId === newCustomerId) ||
       (l.customerAId === newCustomerId && l.customerBId === existingCustomerId))
  );

  const now = new Date().toISOString();
  const cleanRel = String(newCustomerRelationToExisting || "").trim() || "Relative";
  const reciprocalRel = inferReciprocalRelation(cleanRel);

  await db.customerLinks.put({
    id: existingPair ? existingPair.id : crypto.randomUUID(),
    customerAId: existingCustomerId,
    relationAToB: reciprocalRel,
    customerBId: newCustomerId,
    relationBToA: cleanRel,
    updatedAt: now,
    deletedAt: null,
    syncStatus: "pending"
  });
}

async function populateLinkCustomerDropdown(excludeCustomerId = null, preselectCustomerId = null) {
  const selectEl = document.getElementById("linkExistingCustomerSelect");
  if (!selectEl) return;

  const activeCustomers = await getActiveCustomers();
  const options = activeCustomers.filter(c => !excludeCustomerId || c.id !== excludeCustomerId);

  selectEl.innerHTML = `<option value="">${escapeHtml(t("noneOption"))}</option>` +
    options.map(c => {
      const pref = c.preferredName ? ` (${c.preferredName})` : "";
      const selected = preselectCustomerId && c.id === preselectCustomerId ? "selected" : "";
      return `<option value="${escapeHtml(c.id)}" ${selected}>${escapeHtml(c.firstName)} ${escapeHtml(c.lastName)}${escapeHtml(pref)} — ${escapeHtml(c.phone)}</option>`;
    }).join("");
}

async function handleLinkCustomerSelectChange() {
  const selectEl = document.getElementById("linkExistingCustomerSelect");
  const copyWrap = document.getElementById("copyFamilyContactWrap");
  const copyCheck = document.getElementById("copyFamilyContactCheck");
  const chosenId = selectEl?.value || "";

  if (!chosenId) {
    presetLinkParentCustomer = null;
    if (copyWrap) copyWrap.style.display = "none";
    if (copyCheck) copyCheck.checked = false;
    return;
  }

  const cust = await db.customers.get(chosenId);
  presetLinkParentCustomer = cust || null;
  if (copyWrap && !editingCustomerId) {
    copyWrap.style.display = "inline-flex";
  }
}

function toggleCopyFamilyContact() {
  const checked = Boolean(document.getElementById("copyFamilyContactCheck")?.checked);
  if (!checked || !presetLinkParentCustomer) return;

  const ln = document.getElementById("lastName");
  const pn = document.getElementById("phone");
  const addr = document.getElementById("address");
  const zip = document.getElementById("zipCode");

  if (ln && !ln.value.trim()) ln.value = presetLinkParentCustomer.lastName || "";
  if (pn && !pn.value.trim()) pn.value = presetLinkParentCustomer.phone || "";
  if (addr && !addr.value.trim()) addr.value = presetLinkParentCustomer.address || "";
  if (zip && !zip.value.trim()) zip.value = presetLinkParentCustomer.zipCode || "";
}

async function clearPresetFamilyLink() {
  presetLinkParentCustomer = null;
  document.getElementById("presetFamilyBanner").style.display = "none";
  document.getElementById("linkCustomerSelectWrap").style.display = "flex";
  document.getElementById("copyFamilyContactWrap").style.display = "none";
  document.getElementById("copyFamilyContactCheck").checked = false;
  document.getElementById("linkRelationType").value = "";
  await populateLinkCustomerDropdown(editingCustomerId, null);
}

async function startAddFamilyMemberForClient(parentCustomerId) {
  const parentCust = await db.customers.get(parentCustomerId);
  if (!parentCust) return;
  await openNewEntry({ linkToCustomer: parentCust });
}

async function openLinkExistingCustomerDialog(baseCustomerId) {
  const baseCust = await db.customers.get(baseCustomerId);
  if (!baseCust) return;

  const existingLinks = await getLinkedRelativesForCustomer(baseCustomerId);
  const alreadyLinkedIds = new Set([baseCustomerId, ...existingLinks.map(l => l.customer.id)]);
  const candidates = (await getActiveCustomers()).filter(c => !alreadyLinkedIds.has(c.id));

  if (candidates.length === 0) {
    await showDialog({
      title: t("linkExistingDialogTitle"),
      bodyHtml: `<p>All other customers are already linked, or no other customers exist yet. Use <strong>${escapeHtml(t("btnAddRelative"))}</strong> to create a new relative record.</p>`,
      badgeType: "info"
    });
    return;
  }

  const optionsHtml = candidates.map(c => {
    const pref = c.preferredName ? ` (${c.preferredName})` : "";
    return `<option value="${escapeHtml(c.id)}">${escapeHtml(c.firstName)} ${escapeHtml(c.lastName)}${escapeHtml(pref)} — ${escapeHtml(c.phone)}</option>`;
  }).join("");

  const saved = await showDialog({
    title: t("linkExistingDialogTitle"),
    bodyHtml: `
      <p>${escapeHtml(t("linkExistingDialogBody", { client: `${baseCust.firstName} ${baseCust.lastName}` }))}</p>
      <div class="floating-field" style="margin-top:14px;">
        <label for="modalLinkCustomerSelect">${escapeHtml(t("lblLinkCustomer"))}</label>
        <select id="modalLinkCustomerSelect" class="lux-input">${optionsHtml}</select>
      </div>
      <div class="floating-field" style="margin-top:14px;">
        <label for="modalLinkRelationInput">${escapeHtml(t("lblRelation"))}</label>
        <input type="text" id="modalLinkRelationInput" list="relationSuggestions" class="lux-input" placeholder="${escapeHtml(t("phRelation"))}" />
      </div>
    `,
    badgeType: "info",
    buttons: [
      { label: t("btnSaveLink"), value: "save", primary: true },
      { label: t("btnNoCancel"), value: "cancel", primary: false }
    ]
  });

  if (saved !== "save") return;
  const targetId = document.getElementById("modalLinkCustomerSelect")?.value;
  const relText = (document.getElementById("modalLinkRelationInput")?.value || "").trim() || "Relative";
  if (!targetId) return;

  await upsertCustomerLink(baseCustomerId, targetId, relText);
  await updateQueueStatus();
  await renderClientDetail(baseCustomerId);
  if (navigator.onLine && supabaseClient) {
    await syncNow(false);
  }
}

async function removeCustomerLink(linkId, currentCustomerId, otherCustomerName) {
  const currentCust = await db.customers.get(currentCustomerId);
  const currentName = currentCust ? `${currentCust.firstName} ${currentCust.lastName}` : "";

  const confirmed = await showDialog({
    title: t("confirmUnlinkTitle"),
    bodyHtml: `<p>${escapeHtml(t("confirmUnlinkBody", { a: currentName, b: otherCustomerName }))}</p>`,
    badgeType: "warn",
    buttons: [
      { label: t("btnUnlink"), value: true, primary: true },
      { label: t("btnNoCancel"), value: false, primary: false }
    ]
  });
  if (!confirmed) return;

  const linkRec = await db.customerLinks.get(linkId);
  if (linkRec) {
    await db.customerLinks.put({
      ...linkRec,
      deletedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      syncStatus: "pending"
    });
  }

  await updateQueueStatus();
  await renderClientDetail(currentCustomerId);
  if (navigator.onLine && supabaseClient) {
    await syncNow(false);
  }
}

// ================= NUMERIC & UNIT HELPERS =================
function sanitizeDecimalInput(inputEl) {
  let cleaned = inputEl.value.replace(/[^0-9.]/g, "");
  const parts = cleaned.split(".");
  if (parts.length > 2) cleaned = parts[0] + "." + parts.slice(1).join("");
  inputEl.value = cleaned;
  clearFieldHighlight(inputEl);
  pendingCautionBypassKey = "";
  updateSheetFilledCounter();
}

function updateSheetFilledCounter() {
  const counterEl = document.getElementById("sheetFilledCounter");
  if (!counterEl) return;
  const cells = Array.from(document.querySelectorAll("#dynamicSheetWrap .measure-cell[data-field]"));
  if (cells.length === 0) return;
  const filled = cells.filter(cell => {
    const val = (cell.querySelector("input[data-input='true']")?.value || "").trim();
    return val !== "" && Number(val) > 0;
  }).length;
  counterEl.textContent = `${filled}/${cells.length} ${t("sheetMeasureCount", { n: cells.length })}`;
}

function clearFieldHighlight(el) {
  if (!el) return;
  el.classList.remove("field-error");
  const cell = el.closest(".measure-cell, .custom-row");
  if (cell) {
    cell.classList.remove("field-error");
    cell.classList.remove("field-caution");
  }
}

function clearAllHighlights() {
  document.querySelectorAll(".field-error, .field-caution").forEach(el => {
    el.classList.remove("field-error");
    el.classList.remove("field-caution");
  });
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
  document.querySelectorAll("#dynamicSheetWrap .measure-cell[data-field]").forEach(cell => {
    const fieldName = cell.dataset.field;
    const inp = cell.querySelector("input[data-input='true']");
    if (inp) {
      const raw = parseFloat(inp.value);
      if (!Number.isNaN(raw) && raw > 0) {
        inp.value = parseFloat((raw * factor).toFixed(2)).toString();
      }
    }
    const hint = cell.querySelector(".measure-min-hint");
    const minVal = getMinThresholdForField(fieldName, newUnit);
    if (hint && typeof minVal === "number") {
      hint.textContent = t("minHint", { min: minVal, unit: newUnit });
    }
  });
}

// ================= CUSTOM RECORD BUILDER & DUPLICATE GUARD =================
function normalizeCustomFieldKey(name) {
  return String(name || "").trim().replace(/\s+/g, " ").toLowerCase();
}

function getCustomBuilderRows() {
  const rows = Array.from(document.querySelectorAll("#customRowsList .custom-row"));
  return rows.map(r => ({
    name: (r.querySelector(".custom-field-name")?.value || "").trim(),
    value: (r.querySelector(".custom-field-value")?.value || "").trim()
  }));
}

function updateCustomFieldCounter() {
  const badge = document.getElementById("customFieldCounter");
  if (!badge) return;
  const count = document.querySelectorAll("#customRowsList .custom-row").length;
  badge.textContent = t("customFieldCount", { n: count });
}

async function handleCustomFieldNameBlurOrChange(inputEl) {
  clearFieldHighlight(inputEl);
  const currentRow = inputEl.closest(".custom-row");
  const candidate = inputEl.value.trim();
  const normCandidate = normalizeCustomFieldKey(candidate);
  if (!normCandidate) return;

  const allRows = Array.from(document.querySelectorAll("#customRowsList .custom-row"));
  const isDuplicate = allRows.some(r => {
    if (r === currentRow) return false;
    const otherNorm = normalizeCustomFieldKey(r.querySelector(".custom-field-name")?.value || "");
    return otherNorm && otherNorm === normCandidate;
  });

  if (isDuplicate) {
    inputEl.classList.add("field-error");
    currentRow?.classList.add("field-error");
    await showDialog({
      title: t("duplicateFieldTitle"),
      bodyHtml: `<p>${escapeHtml(t("duplicateFieldBody", { field: candidate }))}</p>`,
      badgeType: "err"
    });
    inputEl.value = "";
    inputEl.focus();
  }
}

function addCustomFieldRow(presetName = "", presetValue = "") {
  const list = document.getElementById("customRowsList");
  if (!list) return;
  const rowEl = document.createElement("div");
  rowEl.className = "custom-row";
  rowEl.innerHTML = `
    <input
      type="text"
      class="custom-field-name"
      value="${escapeHtml(presetName)}"
      placeholder="${escapeHtml(t("phCustomFieldName"))}"
      oninput="clearFieldHighlight(this)"
      onchange="handleCustomFieldNameBlurOrChange(this)"
    />
    <input
      type="text"
      class="custom-field-value"
      value="${escapeHtml(presetValue)}"
      placeholder="${escapeHtml(t("phCustomFieldValue"))}"
      oninput="clearFieldHighlight(this)"
    />
    <button type="button" class="remove-row-btn" onclick="removeCustomFieldRow(this)">
      ${escapeHtml(t("btnRemoveRow"))}
    </button>
  `;
  list.appendChild(rowEl);
  updateCustomFieldCounter();
}

function removeCustomFieldRow(btnEl) {
  const list = document.getElementById("customRowsList");
  if (!list) return;
  if (list.children.length <= 1) {
    const row = btnEl.closest(".custom-row");
    if (row) {
      row.querySelector(".custom-field-name").value = "";
      row.querySelector(".custom-field-value").value = "";
      clearFieldHighlight(row.querySelector(".custom-field-name"));
    }
    return;
  }
  btnEl.closest(".custom-row")?.remove();
  updateCustomFieldCounter();
}

async function addPresetCustomField(presetKey) {
  const label = fieldLabel(presetKey);
  const normLabel = normalizeCustomFieldKey(label);
  const rows = getCustomBuilderRows();

  if (rows.some(r => normalizeCustomFieldKey(r.name) === normLabel)) {
    await showDialog({
      title: t("duplicateFieldTitle"),
      bodyHtml: `<p>${escapeHtml(t("duplicateFieldBody", { field: label }))}</p>`,
      badgeType: "err"
    });
    return;
  }

  const emptyRow = Array.from(document.querySelectorAll("#customRowsList .custom-row")).find(r => {
    const n = (r.querySelector(".custom-field-name")?.value || "").trim();
    const v = (r.querySelector(".custom-field-value")?.value || "").trim();
    return !n && !v;
  });
  if (emptyRow) {
    emptyRow.querySelector(".custom-field-name").value = label;
    emptyRow.querySelector(".custom-field-value").focus();
    return;
  }

  addCustomFieldRow(label, "");
}

function renderCustomSheet(presetTitle = "", presetRows = []) {
  const wrap = document.getElementById("dynamicSheetWrap");
  const initialRows = presetRows.length > 0
    ? presetRows
    : [{ name: fieldLabel("Full Length"), value: "" }, { name: fieldLabel("Front Neck"), value: "" }];

  wrap.innerHTML = `
    <div class="atelier-sheet">
      <div class="atelier-sheet-head">
        <div>
          <h3>${escapeHtml(t("customSheetHeading"))}</h3>
          <span class="atelier-sheet-sub">${escapeHtml(t("customSheetSub"))}</span>
        </div>
        <div class="sheet-head-controls">
          <span class="sheet-count-pill tabular-nums" id="customFieldCounter"></span>
          <button type="button" class="icon-btn" onclick="addCustomFieldRow()">${escapeHtml(t("btnAddCustomField"))}</button>
        </div>
      </div>

      <div class="floating-field" style="margin-bottom:14px;">
        <label for="customRecordTitle">${escapeHtml(fieldLabel("Custom Title"))} *</label>
        <input
          type="text"
          id="customRecordTitle"
          class="lux-input"
          value="${escapeHtml(presetTitle)}"
          placeholder="e.g., Anarkali / Bridal Blouse Extra Measures"
          oninput="clearFieldHighlight(this)"
        />
      </div>

      <div class="custom-builder-toolbar">
        <div class="preset-chips">
          ${CUSTOM_PRESET_FIELDS.map(pf => `
            <button type="button" class="preset-chip" onclick="addPresetCustomField('${escapeHtml(pf)}')">
              + ${escapeHtml(fieldLabel(pf))}
            </button>
          `).join("")}
        </div>
      </div>

      <div class="custom-rows-list" id="customRowsList"></div>
    </div>
  `;

  initialRows.forEach(r => addCustomFieldRow(r.name, r.value));
  updateCustomFieldCounter();
}

async function handleCancelFitting() {
  const garment = document.getElementById("selectedGarment")?.value;
  if (garment === "Custom") {
    const confirmed = await showDialog({
      title: t("exitCustomTitle"),
      bodyHtml: `<p>${escapeHtml(t("exitCustomBody"))}</p>`,
      badgeType: "warn",
      buttons: [
        { label: t("btnYesExit"), value: true, primary: true },
        { label: t("btnNoStay"), value: false, primary: false }
      ]
    });
    if (!confirmed) return;
  }
  await switchView("hubView");
}

// ================= NEW / EDIT FITTING =================
async function openNewEntry(options = {}) {
  const {
    prefillCustomer = null,
    existingMeasurement = null,
    forcedGarment = null,
    editCustomerOnly = false,
    linkToCustomer = null
  } = options || {};

  pendingCautionBypassKey = "";
  clearAllHighlights();
  document.getElementById("fittingForm").reset();
  document.getElementById("selectedGarment").value = "";
  document.getElementById("dynamicSheetWrap").innerHTML = "";
  document.querySelectorAll(".garment-option").forEach(el => {
    el.classList.remove("selected");
    el.classList.remove("locked-existing");
  });

  editingCustomerId = prefillCustomer ? prefillCustomer.id : null;
  editingMeasurementId = existingMeasurement ? existingMeasurement.id : null;
  editingIsCustomRecord = Boolean(existingMeasurement && existingMeasurement.isCustomRecord);
  presetLinkParentCustomer = linkToCustomer || null;

  const presetBanner = document.getElementById("presetFamilyBanner");
  const selectWrap = document.getElementById("linkCustomerSelectWrap");
  const copyWrap = document.getElementById("copyFamilyContactWrap");
  const copyCheck = document.getElementById("copyFamilyContactCheck");

  await populateLinkCustomerDropdown(editingCustomerId, presetLinkParentCustomer?.id || null);

  if (presetLinkParentCustomer) {
    presetBanner.style.display = "flex";
    const pref = presetLinkParentCustomer.preferredName ? ` (${presetLinkParentCustomer.preferredName})` : "";
    document.getElementById("presetFamilyCustomerName").textContent =
      `${presetLinkParentCustomer.firstName} ${presetLinkParentCustomer.lastName}${pref}`;
    selectWrap.style.display = "none";
    copyWrap.style.display = "inline-flex";
    copyCheck.checked = true;
  } else {
    presetBanner.style.display = "none";
    selectWrap.style.display = "flex";
    copyWrap.style.display = "none";
    copyCheck.checked = false;
  }

  if (prefillCustomer) {
    document.getElementById("firstName").value = prefillCustomer.firstName || "";
    document.getElementById("lastName").value = prefillCustomer.lastName || "";
    document.getElementById("phone").value = prefillCustomer.phone || "";
    document.getElementById("preferredName").value = prefillCustomer.preferredName || "";
    document.getElementById("email").value = prefillCustomer.email || "";
    document.getElementById("address").value = prefillCustomer.address || "";
    document.getElementById("zipCode").value = prefillCustomer.zipCode || "";
    document.getElementById("formLastEditedDisplay").textContent = formatDateTime(prefillCustomer.updatedAt);
  } else {
    document.getElementById("formLastEditedDisplay").textContent = t("recordedOnSave");
    if (presetLinkParentCustomer) {
      toggleCopyFamilyContact();
    }
  }

  await refreshGarmentCardBadges(prefillCustomer ? prefillCustomer.id : null, existingMeasurement);

  if (existingMeasurement) {
    currentUnit = existingMeasurement.unit || "in";
    document.getElementById("formHeading").textContent =
      `${garmentName(existingMeasurement.garmentType)} — ${prefillCustomer ? `${prefillCustomer.firstName} ${prefillCustomer.lastName}` : ""}`;
    document.getElementById("formSubheading").textContent =
      `${t("lastEditedLabel")}: ${formatDateTime(existingMeasurement.updatedAt || existingMeasurement.createdAt)}`;

    if (existingMeasurement.isCustomRecord || existingMeasurement.garmentType === "Custom") {
      const rows = Object.entries(existingMeasurement.values || {}).map(([name, value]) => ({ name, value }));
      selectGarment("Custom", {
        title: existingMeasurement.customTitle || garmentName("Custom"),
        rows
      }, false);
    } else {
      selectGarment(existingMeasurement.garmentType, existingMeasurement.values || {}, false);
    }
  } else if (editCustomerOnly && prefillCustomer) {
    document.getElementById("formHeading").textContent =
      `${t("editProfile")} — ${prefillCustomer.firstName} ${prefillCustomer.lastName}`;
    document.getElementById("formSubheading").textContent =
      `${t("lastEditedLabel")}: ${formatDateTime(prefillCustomer.updatedAt)}`;
    if (forcedGarment) {
      selectGarment(forcedGarment, {}, false);
    }
  } else {
    document.getElementById("formHeading").textContent = prefillCustomer
      ? `${prefillCustomer.firstName} ${prefillCustomer.lastName}`
      : t("newFittingCardTitle");
    document.getElementById("formSubheading").textContent = t("formSubheading");
    if (forcedGarment) {
      selectGarment(forcedGarment, {}, false);
    }
  }

  await switchView("newView");
}

async function refreshGarmentCardBadges(customerId, currentEditingMeasurement = null) {
  const existingSheets = customerId
    ? await db.measurements.where("customerId").equals(customerId).toArray()
    : [];

  ["Frock", "Blouse", "Lehanga", "Custom"].forEach(type => {
    const card = document.querySelector(`.garment-option[data-garment="${type}"]`);
    const badge = document.getElementById(`badge-${type}`);
    if (!card || !badge) return;

    if (type === "Custom") {
      badge.textContent = t("badgeCustomSheet");
      return;
    }

    const match = existingSheets.find(m => m.garmentType === type);
    const isEditingThisOne = currentEditingMeasurement && match && currentEditingMeasurement.id === match.id;
    if (match && !isEditingThisOne) {
      card.classList.add("locked-existing");
      badge.textContent = t("badgeAlreadySaved");
    } else {
      badge.textContent = t("badgeOnePerClient");
    }
  });
}

async function selectGarment(garment, presetData = {}, checkExistingDuplicate = true) {
  if (checkExistingDuplicate && garment !== "Custom" && editingCustomerId && !editingMeasurementId) {
    const existingForType = await db.measurements
      .where("customerId").equals(editingCustomerId)
      .filter(m => m.garmentType === garment)
      .first();

    if (existingForType) {
      await showDialog({
        title: t("dialogWarnBadge"),
        bodyHtml: escapeHtml(t("switchedToEdit", {
          garment: garmentName(garment),
          stamp: formatDateTime(existingForType.updatedAt || existingForType.createdAt)
        })),
        badgeType: "warn"
      });
      editingMeasurementId = existingForType.id;
      editingIsCustomRecord = false;
      await refreshGarmentCardBadges(editingCustomerId, existingForType);
      selectGarment(garment, existingForType.values || {}, false);
      return;
    }
  }

  document.getElementById("selectedGarment").value = garment;
  document.querySelectorAll(".garment-option").forEach(card => {
    card.classList.toggle("selected", card.dataset.garment === garment);
  });

  if (garment === "Custom") {
    const title = typeof presetData === "object" && presetData.title ? presetData.title : "";
    const rows = Array.isArray(presetData)
      ? presetData
      : (Array.isArray(presetData.rows) ? presetData.rows : []);
    renderCustomSheet(title, rows);
    return;
  }

  const fields = GARMENT_TEMPLATES[garment] || [];
  const wrap = document.getElementById("dynamicSheetWrap");

  wrap.innerHTML = `
    <div class="atelier-sheet">
      <div class="atelier-sheet-head">
        <div>
          <h3>${escapeHtml(t("sheetHeading", { garment: garmentName(garment) }))}</h3>
          <span class="atelier-sheet-sub">${escapeHtml(t("sheetSub"))}</span>
        </div>
        <div class="sheet-head-controls">
          <span class="sheet-count-pill tabular-nums" id="sheetFilledCounter"></span>
          <div class="unit-toggle" role="group" aria-label="Measurement Unit">
            <button type="button" class="unit-btn ${currentUnit === "in" ? "active" : ""}" data-unit="in" onclick="setMeasurementUnit('in')">Inches (in)</button>
            <button type="button" class="unit-btn ${currentUnit === "cm" ? "active" : ""}" data-unit="cm" onclick="setMeasurementUnit('cm')">Centimeters (cm)</button>
          </div>
        </div>
      </div>
      <div class="measure-grid">
        ${fields.map((f, i) => {
          const presetVal = presetData[f] !== undefined ? presetData[f] : "";
          const minVal = getMinThresholdForField(f, currentUnit);
          const displayField = fieldLabel(f);

          return `
            <div class="measure-cell" data-field="${escapeHtml(f)}">
              <label for="mf_${i}">${escapeHtml(displayField)} *</label>
              <div class="measure-input-row">
                <input
                  type="text"
                  data-input="true"
                  inputmode="decimal"
                  id="mf_${i}"
                  class="tabular-nums"
                  value="${escapeHtml(presetVal)}"
                  placeholder="0.0"
                  oninput="sanitizeDecimalInput(this)"
                />
                <span class="unit-suffix">${currentUnit}</span>
              </div>
              <div class="measure-min-hint tabular-nums">
                ${escapeHtml(typeof minVal === "number"
                  ? t("minHint", { min: minVal, unit: currentUnit })
                  : t("reqFieldHint"))}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;

  updateSheetFilledCounter();
}

async function findPotentialDuplicateCustomer(firstName, lastName, phone, ignoreCustomerId = null) {
  const normFirst = String(firstName || "").trim().toLowerCase();
  const normLast = String(lastName || "").trim().toLowerCase();
  const normPhone = String(phone || "").replace(/\D+/g, "");

  const active = await getActiveCustomers();
  for (const c of active) {
    if (ignoreCustomerId && c.id === ignoreCustomerId) continue;
    const cFirst = String(c.firstName || "").trim().toLowerCase();
    const cLast = String(c.lastName || "").trim().toLowerCase();
    const cPhone = String(c.phone || "").replace(/\D+/g, "");

    const nameMatches = Boolean(normFirst && normLast && cFirst === normFirst && cLast === normLast);
    const isLinkingFamily = Boolean(presetLinkParentCustomer || document.getElementById("linkExistingCustomerSelect")?.value);
    const phoneMatches = !isLinkingFamily && Boolean(normPhone.length >= 6 && cPhone === normPhone);

    if (nameMatches || phoneMatches) {
      const sheets = await getAllRecordsForCustomer(c.id);
      return { customer: c, sheets, nameMatches, phoneMatches };
    }
  }
  return null;
}

async function showDuplicateCustomerDialog(dupInfo) {
  const c = dupInfo.customer;
  const reasons = [];
  if (dupInfo.nameMatches) reasons.push(t("lblFirstName") + " & " + t("lblLastName"));
  if (dupInfo.phoneMatches) reasons.push(t("lblPhone"));

  const choice = await showDialog({
    title: t("duplicateTitle", { reasons: reasons.join(" & ") }),
    bodyHtml: `
      <p>${escapeHtml(t("duplicateBody"))}</p>
      <div style="margin-top:12px; padding:14px; background:var(--bg-blush); border:1px solid var(--border); border-radius:12px;">
        <div><strong>${escapeHtml(c.firstName)} ${escapeHtml(c.lastName)}</strong> ${c.preferredName ? `(${escapeHtml(c.preferredName)})` : ""}</div>
        <div>${escapeHtml(c.phone)}</div>
        <div class="timestamp-tag">${escapeHtml(t("lastEditedLabel"))}: ${escapeHtml(formatDateTime(c.updatedAt))}</div>
      </div>
    `,
    badgeType: "err",
    buttons: [
      { label: t("btnOpenExisting"), value: "edit", primary: true },
      { label: t("btnViewArchive"), value: "archive", primary: false },
      { label: t("btnNoCancel"), value: "cancel", primary: false }
    ]
  });

  if (choice === "edit") {
    const cust = await db.customers.get(c.id);
    if (cust) await openNewEntry({ prefillCustomer: cust, editCustomerOnly: true });
  } else if (choice === "archive") {
    await jumpToCustomer(c.id);
  }
}

async function promptRemainingMeasurementsDialog(customerId, clientDisplayName, savedGarmentType, stampText) {
  const existingStandard = await db.measurements.where("customerId").equals(customerId).toArray();
  const savedTypes = new Set(existingStandard.map(m => m.garmentType));

  const remainingStandard = ["Frock", "Blouse", "Lehanga"].filter(g => !savedTypes.has(g));
  const availableLabels = [
    ...remainingStandard.map(g => garmentName(g)),
    garmentName("Custom")
  ];

  const buttons = [
    ...remainingStandard.map(g => ({
      label: `+ ${garmentName(g)}`,
      value: { action: "add", garment: g },
      primary: false
    })),
    {
      label: `+ ${garmentName("Custom")}`,
      value: { action: "add", garment: "Custom" },
      primary: false
    },
    {
      label: t("btnGoToArchive"),
      value: { action: "archive" },
      primary: true
    }
  ];

  const decision = await showDialog({
    title: t("savedDialogTitle"),
    bodyHtml: `
      <p>${escapeHtml(t("savedDialogBody", {
        garment: garmentName(savedGarmentType),
        client: clientDisplayName,
        stamp: stampText
      }))}</p>
      <p style="margin-top:12px; font-weight:700;">
        ${escapeHtml(t("addMorePrompt", { available: availableLabels.join(", ") }))}
      </p>
    `,
    badgeType: "ok",
    buttons
  });

  activeCustomerId = customerId;

  if (decision && decision.action === "add" && decision.garment) {
    const cust = await db.customers.get(customerId);
    await openNewEntry({ prefillCustomer: cust, forcedGarment: decision.garment });
  } else {
    await switchView("archiveView");
  }
}

async function handleSaveFitting(e) {
  e.preventDefault();
  clearAllHighlights();

  const fnInput = document.getElementById("firstName");
  const lnInput = document.getElementById("lastName");
  const pnInput = document.getElementById("phone");
  const prefInput = document.getElementById("preferredName");
  const emailInput = document.getElementById("email");
  const addrInput = document.getElementById("address");
  const zipInput = document.getElementById("zipCode");
  const relInput = document.getElementById("linkRelationType");
  const linkSelect = document.getElementById("linkExistingCustomerSelect");

  const firstName = fnInput.value.trim();
  const lastName = lnInput.value.trim();
  const phone = pnInput.value.trim();
  const preferredName = prefInput.value.trim();
  const email = emailInput.value.trim();
  const address = addrInput.value.trim();
  const zipCode = zipInput.value.trim();
  const garmentType = document.getElementById("selectedGarment").value;

  const linkedParentId = presetLinkParentCustomer?.id || (linkSelect?.value || "");
  const linkRelation = (relInput?.value || "").trim();

  const missingFields = [];
  const requiredCustomerInputs = [
    { el: fnInput, label: t("lblFirstName") },
    { el: lnInput, label: t("lblLastName") },
    { el: pnInput, label: t("lblPhone") },
    { el: zipInput, label: t("lblZipCode") }
  ];

  for (const item of requiredCustomerInputs) {
    if (!item.el.value.trim()) {
      item.el.classList.add("field-error");
      missingFields.push(item.label);
    }
  }

  if (linkedParentId && !linkRelation) {
    relInput?.classList.add("field-error");
    missingFields.push(t("missingRelationError"));
  }

  if (!garmentType) {
    missingFields.push(t("stepGarment"));
  }

  const values = {};
  let customTitle = "";
  const lowValueCautions = [];

  if (garmentType === "Custom") {
    const titleInput = document.getElementById("customRecordTitle");
    customTitle = (titleInput?.value || "").trim();
    if (!customTitle) {
      titleInput?.classList.add("field-error");
      missingFields.push(`${t("garmentCustom")}: ${fieldLabel("Custom Title")}`);
    }

    const rowEls = Array.from(document.querySelectorAll("#customRowsList .custom-row"));
    if (rowEls.length === 0) {
      missingFields.push(`${t("garmentCustom")}: ${t("btnAddCustomField")}`);
    }

    const seenKeys = new Set();
    for (let idx = 0; idx < rowEls.length; idx++) {
      const rowEl = rowEls[idx];
      const nameInp = rowEl.querySelector(".custom-field-name");
      const valInp = rowEl.querySelector(".custom-field-value");
      const fName = (nameInp?.value || "").trim();
      const fVal = (valInp?.value || "").trim();

      if (!fName || !fVal) {
        rowEl.classList.add("field-error");
        missingFields.push(`${t("garmentCustom")} #${idx + 1}`);
        continue;
      }

      const normKey = normalizeCustomFieldKey(fName);
      if (seenKeys.has(normKey)) {
        rowEl.classList.add("field-error");
        await showDialog({
          title: t("duplicateFieldTitle"),
          bodyHtml: `<p>${escapeHtml(t("duplicateFieldBody", { field: fName }))}</p>`,
          badgeType: "err"
        });
        return;
      }
      seenKeys.add(normKey);
      values[fName] = fVal;
    }
  } else if (garmentType) {
    const cells = Array.from(document.querySelectorAll("#dynamicSheetWrap .measure-cell[data-field]"));
    for (const cell of cells) {
      const fieldName = cell.dataset.field;
      const inp = cell.querySelector("input[data-input='true']");
      const rawStr = (inp ? inp.value : "").trim();

      if (!rawStr) {
        cell.classList.add("field-error");
        missingFields.push(`${garmentName(garmentType)}: ${fieldLabel(fieldName)}`);
        continue;
      }

      const numVal = Number(rawStr);
      if (!Number.isFinite(numVal) || numVal <= 0) {
        cell.classList.add("field-error");
        missingFields.push(`${garmentName(garmentType)}: ${fieldLabel(fieldName)}`);
        continue;
      }

      values[fieldName] = numVal;

      const minLimit = getMinThresholdForField(fieldName, currentUnit);
      if (typeof minLimit === "number" && numVal < minLimit) {
        cell.classList.add("field-caution");
        lowValueCautions.push({
          fieldName: fieldLabel(fieldName),
          entered: `${numVal} ${currentUnit}`,
          minRecommended: `${minLimit} ${currentUnit}`
        });
      }
    }
  }

  if (missingFields.length > 0) {
    await showDialog({
      title: t("missingFieldsTitle"),
      bodyHtml: `<ul>${missingFields.map(f => `<li>${escapeHtml(f)}</li>`).join("")}</ul>`,
      badgeType: "err"
    });
    return;
  }

  if (!editingCustomerId) {
    const dup = await findPotentialDuplicateCustomer(firstName, lastName, phone, null);
    if (dup) {
      if (dup.nameMatches) {
        fnInput.classList.add("field-error");
        lnInput.classList.add("field-error");
      }
      if (dup.phoneMatches) {
        pnInput.classList.add("field-error");
      }
      await showDuplicateCustomerDialog(dup);
      return;
    }
  }

  const cautionSignature = `${garmentType}:${lowValueCautions.map(c => `${c.fieldName}=${c.entered}`).join("|")}`;
  if (lowValueCautions.length > 0 && pendingCautionBypassKey !== cautionSignature) {
    const proceed = await showDialog({
      title: t("cautionTitle"),
      bodyHtml: `
        <p>${escapeHtml(t("cautionBody"))}</p>
        <ul>
          ${lowValueCautions.map(c => `<li>${escapeHtml(t("cautionItem", { field: c.fieldName, entered: c.entered, minVal: c.minRecommended }))}</li>`).join("")}
        </ul>
      `,
      badgeType: "warn",
      buttons: [
        { label: t("btnConfirmSave"), value: true, primary: true },
        { label: t("btnNoCancel"), value: false, primary: false }
      ]
    });
    if (!proceed) return;
    pendingCautionBypassKey = cautionSignature;
  }

  const isBrandNewCustomer = !editingCustomerId;
  const isEditingExistingRecord = Boolean(editingCustomerId && editingMeasurementId);

  if (isEditingExistingRecord) {
    const detailLabel = garmentType === "Custom" ? (customTitle || garmentName("Custom")) : garmentName(garmentType);
    const confirmedEditSave = await showDialog({
      title: t("confirmSaveEditTitle"),
      bodyHtml: `<p>${escapeHtml(t("confirmSaveEditBody", {
        clientName: `${firstName} ${lastName}`,
        detail: detailLabel
      }))}</p>`,
      badgeType: "warn",
      buttons: [
        { label: t("btnYesSaveChanges"), value: true, primary: true },
        { label: t("btnNoCancel"), value: false, primary: false }
      ]
    });
    if (!confirmedEditSave) return;
  }

  pendingCautionBypassKey = "";
  const now = new Date().toISOString();
  const customerId = editingCustomerId || crypto.randomUUID();
  const existingCustomer = editingCustomerId ? await db.customers.get(customerId) : null;

  let targetRecordId = editingMeasurementId;
  let originalCreatedAt = now;

  if (garmentType === "Custom") {
    if (targetRecordId) {
      const existingCustom = await db.customMeasurements.get(targetRecordId);
      if (existingCustom) originalCreatedAt = existingCustom.createdAt || now;
    } else {
      targetRecordId = crypto.randomUUID();
    }
  } else {
    const existingForType = await db.measurements
      .where("customerId").equals(customerId)
      .filter(m => m.garmentType === garmentType)
      .first();

    if (existingForType) {
      targetRecordId = existingForType.id;
      originalCreatedAt = existingForType.createdAt || now;
    } else if (!targetRecordId) {
      targetRecordId = crypto.randomUUID();
    }
  }

  await db.transaction("rw", db.customers, db.measurements, db.customMeasurements, db.customerLinks, async () => {
    await db.customers.put({
      id: customerId,
      firstName,
      lastName,
      preferredName,
      phone,
      email,
      address,
      zipCode,
      createdAt: existingCustomer?.createdAt || now,
      updatedAt: now,
      deletedAt: null,
      syncStatus: "pending"
    });

    if (garmentType === "Custom") {
      await db.customMeasurements.put({
        id: targetRecordId,
        customerId,
        title: customTitle,
        unit: currentUnit,
        fields: values,
        createdAt: originalCreatedAt,
        updatedAt: now,
        syncStatus: "pending"
      });
    } else {
      await db.measurements.put({
        id: targetRecordId,
        customerId,
        garmentType,
        recordKey: `${customerId}:${garmentType}`,
        unit: currentUnit,
        values,
        createdAt: originalCreatedAt,
        updatedAt: now,
        syncStatus: "pending"
      });
    }

    if (linkedParentId && linkedParentId !== customerId) {
      await upsertCustomerLink(linkedParentId, customerId, linkRelation);
    }
  });

  presetLinkParentCustomer = null;
  editingCustomerId = customerId;
  editingMeasurementId = targetRecordId;
  activeCustomerId = customerId;
  document.getElementById("formLastEditedDisplay").textContent = formatDateTime(now);
  await updateQueueStatus();

  if (navigator.onLine && supabaseClient) {
    await syncNow(false);
  }

  const fullClientName = `${firstName} ${lastName}${preferredName ? ` (${preferredName})` : ""}`;
  const stampText = formatDateTime(now);

  if (isBrandNewCustomer) {
    await promptRemainingMeasurementsDialog(customerId, fullClientName, garmentType, stampText);
  } else {
    await showDialog({
      title: t("savedDialogTitle"),
      bodyHtml: `<p>${escapeHtml(fullClientName)} • ${escapeHtml(garmentName(garmentType))} • ${escapeHtml(stampText)}</p>`,
      badgeType: "ok",
      buttons: [
        { label: t("btnGoToArchive"), value: "archive", primary: true },
        { label: t("btnOk"), value: "stay", primary: false }
      ]
    }).then(async res => {
      if (res === "archive") {
        await switchView("archiveView");
      }
    });
  }
}

// ================= ARCHIVE, EDIT & DELETE CUSTOMER =================
function openArchive() {
  switchView("archiveView");
}

function handleSearchInput() {
  const input = document.getElementById("liveSearchInput");
  const clearBtn = document.getElementById("clearSearchBtn");
  if (clearBtn) {
    clearBtn.classList.toggle("visible", Boolean(input && input.value.trim().length > 0));
  }
  renderArchiveDirectory();
}

function clearArchiveSearch() {
  const input = document.getElementById("liveSearchInput");
  if (input) input.value = "";
  const clearBtn = document.getElementById("clearSearchBtn");
  if (clearBtn) clearBtn.classList.remove("visible");
  renderArchiveDirectory();
}

async function renderArchiveDirectory() {
  const searchEl = document.getElementById("liveSearchInput");
  const clearBtn = document.getElementById("clearSearchBtn");
  const q = (searchEl?.value || "").trim().toLowerCase();
  if (clearBtn) clearBtn.classList.toggle("visible", q.length > 0);

  const all = await getActiveCustomers();
  const filtered = all.filter(c => {
    const full = `${c.firstName} ${c.lastName} ${c.preferredName || ""} ${c.phone}`.toLowerCase();
    return full.includes(q);
  });

  const countBadge = document.getElementById("archiveCountBadge");
  if (countBadge) {
    countBadge.textContent = t("archiveCountLabel", { n: filtered.length });
  }

  const dirEl = document.getElementById("clientDirectory");
  if (filtered.length === 0) {
    dirEl.innerHTML = `<p style="color:var(--muted); font-size:0.9rem; padding:12px;">${escapeHtml(t("noMatchingClients"))}</p>`;
    document.getElementById("clientDetailPane").innerHTML = `<p style="color:var(--muted);">${escapeHtml(t("noClientSelected"))}</p>`;
    return;
  }

  if (!activeCustomerId || !filtered.some(c => c.id === activeCustomerId)) {
    activeCustomerId = filtered[0].id;
  }

  dirEl.innerHTML = filtered.map(c => `
    <div class="dir-item ${c.id === activeCustomerId ? "active" : ""}" onclick="selectArchiveClient('${c.id}')">
      <h4>${escapeHtml(c.firstName)} ${escapeHtml(c.lastName)}</h4>
      ${c.preferredName ? `<span class="dir-item-pref">${escapeHtml(c.preferredName)}</span>` : ""}
      <span class="dir-item-phone tabular-nums">${escapeHtml(c.phone)}</span>
    </div>
  `).join("");

  await renderClientDetail(activeCustomerId);
}

async function selectArchiveClient(customerId) {
  activeCustomerId = customerId;
  if (window.history && window.history.replaceState && currentViewId === "archiveView") {
    window.history.replaceState({ viewId: "archiveView", customerId }, "", "#archiveView");
  }
  await renderArchiveDirectory();
}

async function renderClientDetail(customerId) {
  const pane = document.getElementById("clientDetailPane");
  const cust = await db.customers.get(customerId);
  if (!cust || cust.deletedAt) {
    pane.innerHTML = `<p style="color:var(--muted);">${escapeHtml(t("noClientSelected"))}</p>`;
    return;
  }

  const records = await getAllRecordsForCustomer(customerId);
  records.sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));

  const linkedRelatives = await getLinkedRelativesForCustomer(customerId);

  const hasFrock = records.some(r => r.garmentType === "Frock");
  const hasBlouse = records.some(r => r.garmentType === "Blouse");
  const hasLehanga = records.some(r => r.garmentType === "Lehanga");

  const quickAddButtons = [
    !hasFrock ? `<button type="button" class="icon-btn" onclick="startAddGarmentForClient('${cust.id}', 'Frock')">+ ${escapeHtml(t("garmentFrock"))}</button>` : "",
    !hasBlouse ? `<button type="button" class="icon-btn" onclick="startAddGarmentForClient('${cust.id}', 'Blouse')">+ ${escapeHtml(t("garmentBlouse"))}</button>` : "",
    !hasLehanga ? `<button type="button" class="icon-btn" onclick="startAddGarmentForClient('${cust.id}', 'Lehanga')">+ ${escapeHtml(t("garmentLehanga"))}</button>` : "",
    `<button type="button" class="icon-btn" onclick="startAddGarmentForClient('${cust.id}', 'Custom')">+ ${escapeHtml(t("garmentCustom"))}</button>`
  ].filter(Boolean).join("");

  const linkedMembersHtml = `
    <div class="linked-members-section">
      <div class="linked-members-head">
        <h4>${escapeHtml(t("linkedMembersTitle"))}</h4>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="icon-btn" style="padding:7px 14px; font-size:0.82rem;" onclick="startAddFamilyMemberForClient('${cust.id}')">
            ${escapeHtml(t("btnAddRelative"))}
          </button>
          <button type="button" class="icon-btn" style="padding:7px 14px; font-size:0.82rem;" onclick="openLinkExistingCustomerDialog('${cust.id}')">
            ${escapeHtml(t("btnLinkExistingRelative"))}
          </button>
        </div>
      </div>
      ${linkedRelatives.length === 0
        ? `<p style="color:var(--muted); font-size:0.88rem;">${escapeHtml(t("noLinkedMembers"))}</p>`
        : `<div class="linked-member-grid">
            ${linkedRelatives.map(rel => {
              const other = rel.customer;
              const fullName = `${other.firstName} ${other.lastName}`.trim();
              return `
                <div class="linked-member-card">
                  <div style="cursor:pointer; flex:1;" onclick="selectArchiveClient('${other.id}')">
                    <span class="linked-rel-pill">${escapeHtml(rel.relation)}</span>
                    <div style="font-weight:700; font-size:0.95rem; color:var(--burgundy);">
                      ${escapeHtml(fullName)} →
                    </div>
                    <div class="tabular-nums" style="font-size:0.8rem; color:var(--muted);">
                      ${escapeHtml(other.phone)}
                    </div>
                  </div>
                  <button type="button" class="icon-btn" style="padding:5px 10px; font-size:0.76rem; color:#b91c1c; border-color:#fecaca;"
                          onclick='removeCustomerLink("${rel.linkId}", "${cust.id}", ${JSON.stringify(fullName)})'>
                    ${escapeHtml(t("btnUnlink"))}
                  </button>
                </div>
              `;
            }).join("")}
          </div>`
      }
    </div>
  `;

  const recordsHtml = records.length === 0
    ? `<p style="color:var(--muted); margin-top:20px; font-size:0.9rem;">${escapeHtml(t("noFittingsForClient"))}</p>`
    : records.map(r => {
        const unitLabel = escapeHtml(r.unit || "in");
        const entries = Object.entries(r.values || {});
        const editedStamp = formatDateTime(r.updatedAt || r.createdAt);
        const isCustom = Boolean(r.isCustomRecord || r.garmentType === "Custom");
        const headingText = isCustom
          ? `${r.customTitle || garmentName("Custom")}`
          : `${garmentName(r.garmentType)} (${unitLabel})`;

        return `
          <div class="record-card">
            <div class="record-card-head">
              <div>
                <h4>${escapeHtml(headingText)}</h4>
                <div class="timestamp-tag tabular-nums">${escapeHtml(t("lastEditedLabel"))}: ${escapeHtml(editedStamp)}</div>
              </div>
              <button type="button" class="icon-btn" onclick='startEditMeasurement("${cust.id}", "${r.id}", ${isCustom ? "true" : "false"})'>${escapeHtml(t("editRecord"))}</button>
            </div>
            <div class="spec-tags tabular-nums">
              ${entries.length
                ? entries.map(([k, v]) => {
                    const showUnit = !isCustom && !Number.isNaN(Number(v)) ? ` ${unitLabel}` : "";
                    return `<div class="spec-tag"><strong>${escapeHtml(fieldLabel(k))}</strong><span>${escapeHtml(v)}${showUnit}</span></div>`;
                  }).join("")
                : `<span style="color:var(--muted); font-size:0.86rem;">${escapeHtml(t("noMeasurementValues"))}</span>`}
            </div>
          </div>
        `;
      }).join("");

  const contactParts = [
    cust.phone,
    cust.email,
    [cust.address, cust.zipCode].filter(Boolean).join(" ")
  ].filter(Boolean);

  pane.innerHTML = `
    <div class="detail-top-bar">
      <div>
        <h3 style="font-family:var(--font-sans); font-size:1.55rem; font-weight:800; color:var(--ink); line-height:1.15;">
          ${escapeHtml(cust.firstName)} ${escapeHtml(cust.lastName)}
        </h3>
        ${cust.preferredName
          ? `<div class="dir-item-pref" style="margin-top:8px;">${escapeHtml(t("preferredLabel"))}: ${escapeHtml(cust.preferredName)}</div>`
          : ""}
        <p class="detail-meta-line tabular-nums">
          ${contactParts.map(p => escapeHtml(p)).join(" • ")}
        </p>
        <div class="timestamp-tag tabular-nums">
          ${escapeHtml(t("profileLastEditedLabel"))}: ${escapeHtml(formatDateTime(cust.updatedAt))}
        </div>
      </div>
      <div class="detail-actions-row">
        <button type="button" class="btn-couture" style="padding:10px 18px; font-size:0.84rem;"
                onclick='startEditClientProfile("${cust.id}")'>${escapeHtml(t("editProfile"))}</button>
        <button type="button" class="icon-btn" style="padding:10px 16px; font-size:0.84rem; border-color:#fca5a5; color:#b91c1c;"
                onclick='deleteCustomerRecord("${cust.id}")'>${escapeHtml(t("deleteCustomer"))}</button>
      </div>
    </div>

    ${linkedMembersHtml}

    <div class="quick-add-row">
      ${quickAddButtons}
    </div>

    ${recordsHtml}
  `;
}

async function startEditClientProfile(customerId) {
  const cust = await db.customers.get(customerId);
  if (!cust) return;
  await openNewEntry({ prefillCustomer: cust, editCustomerOnly: true });
}

async function startAddGarmentForClient(customerId, garmentType) {
  const cust = await db.customers.get(customerId);
  if (!cust) return;
  await openNewEntry({ prefillCustomer: cust, forcedGarment: garmentType });
}

async function startEditMeasurement(customerId, measurementId, isCustom = false) {
  const cust = await db.customers.get(customerId);
  if (!cust) return;

  if (isCustom) {
    const cm = await db.customMeasurements.get(measurementId);
    if (!cm) return;
    await openNewEntry({
      prefillCustomer: cust,
      existingMeasurement: {
        id: cm.id,
        customerId: cm.customerId,
        garmentType: "Custom",
        customTitle: cm.title,
        unit: cm.unit || "in",
        values: cm.fields || {},
        createdAt: cm.createdAt,
        updatedAt: cm.updatedAt,
        isCustomRecord: true
      }
    });
    return;
  }

  const meas = await db.measurements.get(measurementId);
  if (!meas) return;
  await openNewEntry({ prefillCustomer: cust, existingMeasurement: meas });
}

async function deleteCustomerRecord(customerId) {
  const cust = await db.customers.get(customerId);
  if (!cust) return;

  const fullName = `${cust.firstName} ${cust.lastName}`.trim();
  const confirmed = await showDialog({
    title: t("deleteCustomer"),
    bodyHtml: `<p>${escapeHtml(`${t("deleteCustomer")}: ${fullName}?`)}</p>`,
    badgeType: "warn",
    buttons: [
      { label: t("deleteCustomer"), value: true, primary: true },
      { label: t("btnNoCancel"), value: false, primary: false }
    ]
  });
  if (!confirmed) return;

  const now = new Date().toISOString();

  await db.transaction("rw", db.customers, db.measurements, db.customMeasurements, db.customerLinks, async () => {
    await db.customers.put({
      ...cust,
      updatedAt: now,
      deletedAt: now,
      syncStatus: "pending"
    });
    await db.measurements.where("customerId").equals(customerId).delete();
    await db.customMeasurements.where("customerId").equals(customerId).delete();

    const links = await db.customerLinks.toArray();
    for (const l of links) {
      if (!l.deletedAt && (l.customerAId === customerId || l.customerBId === customerId)) {
        await db.customerLinks.put({
          ...l,
          deletedAt: now,
          updatedAt: now,
          syncStatus: "pending"
        });
      }
    }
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

// ================= TWO-WAY SUPABASE SYNC =================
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

  const localUsers = await db.users.toArray();
  const localById = new Map(localUsers.map(u => [u.id, u]));

  const mapped = data.map(r => {
    const existing = localById.get(r.id);
    return {
      id: r.id,
      email: normalizeIdentifier(r.email),
      displayName: r.display_name || "",
      avatarUrl: existing?.avatarUrl || "",
      passwordHash: r.password_hash,
      passwordSalt: r.password_salt,
      updatedAt: r.updated_at,
      syncStatus: existing?.syncStatus === "pending" ? "pending" : "synced"
    };
  });

  await db.users.bulkPut(mapped);
}

async function syncNow(fullPull = false) {
  updateNetIndicator();
  await updateQueueStatus();

  if (!navigator.onLine) {
    lastSyncError = "Offline";
    await updateQueueStatus();
    if (fullPull) {
      await showDialog({
        title: t("offline"),
        bodyHtml: `<p>${escapeHtml(t("offline"))}</p>`,
        badgeType: "warn"
      });
    }
    return { ok: false, error: "offline" };
  }
  if (!supabaseClient) {
    lastSyncError = "Invalid RAW_SUPABASE_URL or SUPABASE_ANON_KEY in app.js";
    await updateQueueStatus();
    if (fullPull) {
      await showDialog({
        title: t("syncError"),
        bodyHtml: `<p>${escapeHtml(lastSyncError)}</p>`,
        badgeType: "err"
      });
    }
    return { ok: false, error: lastSyncError };
  }
  if (isSyncing) return { ok: true };

  isSyncing = true;
  document.getElementById("queueText").textContent = t("syncing");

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
        preferred_name: c.preferredName || "",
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
        await supabaseClient.from("measurements").delete().in("customer_id", deletedIds);
        await supabaseClient.from("custom_measurements").delete().in("customer_id", deletedIds);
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
        created_at: m.createdAt || new Date().toISOString(),
        updated_at: m.updatedAt || m.createdAt || new Date().toISOString()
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

    const allLocalCustom = await db.customMeasurements.toArray();
    const customToPush = allLocalCustom.filter(cm => cm.syncStatus !== "synced" || fullPull);

    if (customToPush.length > 0) {
      const customRows = customToPush.map(cm => ({
        id: cm.id,
        customer_id: cm.customerId,
        title: cm.title || "",
        unit: cm.unit || "in",
        fields: cm.fields || {},
        created_at: cm.createdAt || new Date().toISOString(),
        updated_at: cm.updatedAt || cm.createdAt || new Date().toISOString()
      }));

      const { error: customErr } = await supabaseClient
        .from("custom_measurements")
        .upsert(customRows, { onConflict: "id" });

      if (customErr) throw new Error(`custom_measurements upsert: ${customErr.message}`);

      await db.transaction("rw", db.customMeasurements, async () => {
        for (const cm of customToPush) {
          await db.customMeasurements.update(cm.id, { syncStatus: "synced" });
        }
      });
    }

    const allLocalLinks = await db.customerLinks.toArray();
    const linksToPush = allLocalLinks.filter(l => l.syncStatus !== "synced" || fullPull);

    if (linksToPush.length > 0) {
      const linkRows = linksToPush.map(l => ({
        id: l.id,
        customer_a_id: l.customerAId,
        relation_a_to_b: l.relationAToB || "",
        customer_b_id: l.customerBId,
        relation_b_to_a: l.relationBToA || "",
        updated_at: l.updatedAt || new Date().toISOString(),
        deleted_at: l.deletedAt || null
      }));

      const { error: linkErr } = await supabaseClient
        .from("customer_links")
        .upsert(linkRows, { onConflict: "id" });

      if (!linkErr) {
        await db.transaction("rw", db.customerLinks, async () => {
          for (const l of linksToPush) {
            await db.customerLinks.update(l.id, { syncStatus: "synced" });
          }
        });
      }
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
          preferredName: r.preferred_name || "",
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
        await db.customMeasurements.where("customerId").anyOf(pulledDeletedIds).delete();
      }
    }

    const { data: remoteMeasurements, error: pullMeasErr } = await supabaseClient
      .from("measurements")
      .select("*")
      .gt("created_at", lastPulledAt);

    if (pullMeasErr) throw new Error(`measurements pull: ${pullMeasErr.message}`);

    if (remoteMeasurements && remoteMeasurements.length > 0) {
      const mappedMeasurements = remoteMeasurements.map(r => {
        const stamp = r.updated_at || r.created_at;
        if (stamp && stamp > maxWatermark) maxWatermark = stamp;
        return {
          id: r.id,
          customerId: r.customer_id,
          garmentType: r.garment_type,
          unit: r.unit || "in",
          values: r.values || {},
          createdAt: r.created_at,
          updatedAt: r.updated_at || r.created_at,
          syncStatus: "synced"
        };
      });
      await db.measurements.bulkPut(mappedMeasurements);
    }

    const { data: remoteCustom, error: pullCustomErr } = await supabaseClient
      .from("custom_measurements")
      .select("*")
      .gt("updated_at", lastPulledAt);

    if (!pullCustomErr && remoteCustom && remoteCustom.length > 0) {
      const mappedCustom = remoteCustom.map(r => {
        const stamp = r.updated_at || r.created_at;
        if (stamp && stamp > maxWatermark) maxWatermark = stamp;
        return {
          id: r.id,
          customerId: r.customer_id,
          title: r.title || "",
          unit: r.unit || "in",
          fields: r.fields || {},
          createdAt: r.created_at,
          updatedAt: r.updated_at || r.created_at,
          syncStatus: "synced"
        };
      });
      await db.customMeasurements.bulkPut(mappedCustom);
    }

    const { data: remoteLinks, error: pullLinksErr } = await supabaseClient
      .from("customer_links")
      .select("*")
      .gt("updated_at", lastPulledAt);

    if (!pullLinksErr && remoteLinks && remoteLinks.length > 0) {
      const mappedLinks = remoteLinks.map(r => {
        if (r.updated_at && r.updated_at > maxWatermark) maxWatermark = r.updated_at;
        return {
          id: r.id,
          customerAId: r.customer_a_id,
          relationAToB: r.relation_a_to_b || "",
          customerBId: r.customer_b_id,
          relationBToA: r.relation_b_to_a || "",
          updatedAt: r.updated_at,
          deletedAt: r.deleted_at || null,
          syncStatus: "synced"
        };
      });
      await db.customerLinks.bulkPut(mappedLinks);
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

    if (fullPull) {
      await showDialog({
        title: t("synced"),
        bodyHtml: `<p>${escapeHtml(t("synced"))} (${formatDateTime(new Date().toISOString())})</p>`,
        badgeType: "ok"
      });
    }
    return { ok: true };
  } catch (err) {
    lastSyncError = err.message || "sync failed";
    console.error("FitFolio Sync Error:", lastSyncError);
    await updateQueueStatus();
    if (fullPull) {
      await showDialog({
        title: t("syncError"),
        bodyHtml: `<p>${escapeHtml(lastSyncError)}</p>`,
        badgeType: "err"
      });
    }
    return { ok: false, error: lastSyncError };
  } finally {
    isSyncing = false;
  }
}

async function updateQueueStatus() {
  const c = await db.customers.where("syncStatus").equals("pending").count();
  const m = await db.measurements.where("syncStatus").equals("pending").count();
  const cm = await db.customMeasurements.where("syncStatus").equals("pending").count();
  const l = await db.customerLinks.where("syncStatus").equals("pending").count();
  const u = await db.users.where("syncStatus").equals("pending").count();
  const total = c + m + cm + l + u;
  const labelEl = document.getElementById("queueText");

  if (!supabaseClient) {
    if (labelEl) labelEl.textContent = t("localOnly");
    return;
  }

  if (lastSyncError && lastSyncError !== "Offline") {
    if (labelEl) labelEl.textContent = t("syncError");
    return;
  }

  if (!navigator.onLine) {
    if (labelEl) labelEl.textContent = total === 0 ? t("offline") : t("queued", { n: total });
    return;
  }

  if (labelEl) labelEl.textContent = total === 0 ? t("synced") : t("queued", { n: total });
}

function updateNetIndicator() {
  const online = navigator.onLine;
  const dot = document.getElementById("netDot");
  const text = document.getElementById("netText");
  if (dot) dot.className = `status-dot ${online ? "online" : "offline"}`;
  if (text) text.textContent = online ? t("online") : t("offline");
}

function escapeHtml(str) {
  return String(str ?? "")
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

applyLanguage();
renderHeaderProfile();
updateNetIndicator();
updateQueueStatus();
applyRememberedAutofillOnLoad();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js");
}