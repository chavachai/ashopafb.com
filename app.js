// ================= CLOUD DATABASE CONFIGURATION =================
const RAW_SUPABASE_URL = "https://qwdnssjnvgyctuvmgwzs.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_E0s6i84THVhpYnyggTLvtg_a5aY2Tst";
const LAST_SYNC_STORAGE_KEY = "fitfolio_last_pulled_at";
const REMEMBERED_DEVICE_KEY = "fitfolio_remembered_user_v1";
const REMEMBER_MAX_AUTOFILLS = 5;
const REMEMBER_MAX_DAYS = 14;
const LANG_STORAGE_KEY = "fitfolio_lang_v1";
const AUTO_SYNC_INTERVAL_MS = 10000;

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
db.version(8).stores({
  customers: "id, firstName, lastName, preferredName, phone, updatedAt, deletedAt, syncStatus",
  measurements: "id, customerId, garmentType, recordKey, updatedAt, createdAt, syncStatus",
  customMeasurements: "id, customerId, title, updatedAt, createdAt, syncStatus",
  users: "id, email, displayName, updatedAt, deletedAt, syncStatus",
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
    navArchive: "Client Profiles",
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
    hubTitle: "Client Fitting & Measurement Folio",
    hubSubtitle: "",
    statClients: "Clients",
    statFittings: "Fittings",
    createEyebrow: "New / Edit Entry",
    newFittingCardTitle: "New Client Fitting",
    newFittingCardDesc: "Add a client, set an optional preferred name, and record garment measurements.",
    openSheetLink: "Open Measurement Sheet",
    archiveEyebrow: "Saved Records",
    archiveCardTitle: "Client Profiles",
    archiveCardDesc: "Search clients, review saved sheets, add custom records, and edit details.",
    browseBookLink: "Browse Client Profiles",
    recentClientsTitle: "Recent Client Fittings",
    btnViewAll: "View All →",
    noClientsYet: "No clients recorded yet. Click New Client Fitting to begin.",
    formSubheading: "Complete required client fields and measurements before saving.",
    btnBackHub: "← Back to Hub",
    stepClient: "01 • Client Details",
    clientPhotoTitle: "Profile Picture",
    clientPhotoSub: "Upload or take a photo to identify this client in profiles.",
    btnChooseClientPhoto: "+ Add / Change Photo",
    btnRemoveClientPhoto: "Remove",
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
    lblZipCode: "Pincode / Zip Code",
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
    lblCopyFamilyContact: "Copy Last Name, Phone, Address & Pincode from linked relative",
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
    descFrock: "19 measurements • 1 sheet per client",
    garmentBlouse: "Blouse",
    descBlouse: "18 measurements • 1 sheet per client",
    garmentDress: "Dress",
    descDress: "14 measurements • 1 sheet per client",
    garmentPant: "Pant",
    descPant: "5 measurements • 1 sheet per client",
    garmentLehanga: "Lehanga",
    descLehanga: "24 measurements • 1 sheet per client",
    garmentTops: "Tops",
    descTops: "5 measurements • 1 sheet per client",
    garmentCustom: "Custom Record",
    descCustom: "Custom fields like Full Length & Front Neck",
    badgeOnePerClient: "1 Per Client",
    badgeAlreadySaved: "Saved • Edit",
    badgeCustomSheet: "Custom Sheet",
    btnCancel: "Cancel",
    btnSaveRecord: "Save Fitting Record",
    archiveHeading: "Client Profiles",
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
    customSheetSub: "Add unique measurement fields and numeric values.",
    customFieldCount: "{n} custom fields",
    btnAddCustomField: "+ Add Field",
    phCustomFieldName: "Field Name (e.g., Full Length, Front Neck)",
    phCustomFieldValue: "Numeric value (e.g., 42 or 8.5)",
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
    btnViewArchive: "Go to Client Profiles",
    switchedToEdit: "A {garment} measurement sheet already exists for this client (Last edited: {stamp}). Multiple {garment} sheets are not allowed—switched to Edit Existing {garment}.",
    savedDialogTitle: "Record Saved",
    savedDialogBody: "Saved {garment} record for {client} (Last edited: {stamp}). Would you like to add more measurements for this client or view them in Client Profiles?",
    addMorePrompt: "Add more measurements ({available}):",
    btnGoToArchive: "Go to Client Profiles",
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
      "Short Sleeve": "Short Sleeve",
      "Elbow Sleeve": "Elbow Sleeve",
      "3/4 Sleeve": "3/4 Sleeve",
      "Long Sleeve": "Long Sleeve",
      "Full Sleeve": "Full Sleeve",
      "Sleeve Middle Round": "Sleeve Middle Round",
      "Round": "Round",
      "Armhole": "Armhole",
      "Armhole Round": "Armhole Round",
      "Front Neck": "Front Neck",
      "Back Neck": "Back Neck",
      "Front 1": "Front 1",
      "Front 2": "Front 2",
      "Front Shapes": "Front Shapes",
      "Collar": "Collar",
      "Half Collar": "Half Collar",
      "Full Collar": "Full Collar",
      "High Neck": "High Neck",
      "Back Deep": "Back Deep",
      "3/4th Frock": "3/4th Frock",
      "Short Frock": "Short Frock",
      "Ankle Length": "Ankle Length",
      "Thigh Round": "Thigh Round",
      "Ankle Round": "Ankle Round",
      "Pant Style": "Pant Style (Dress / Gore / Loose)",
      "3/4 Length": "3/4 Length",
      "Short Length": "Short Length",
      "Crop Top Length": "Crop Top Length",
      "Frock Lehanga Full Length": "Frock Lehanga Full Length",
      "Short Top Length": "Short Top Length",
      "Waist to Feet Length": "Waist to Feet Length",
      "Gore Loose": "Gore Loose",
      "Asymmetric Length": "Asymmetric Length",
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
    navArchive: "క్లయింట్ ప్రొఫైల్స్",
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
    hubTitle: "క్లయింట్ ఫిట్టింగ్ & కొలతల ఫోలియో",
    hubSubtitle: "",
    statClients: "క్లయింట్లు",
    statFittings: "ఫిట్టింగ్‌లు",
    createEyebrow: "కొత్త / సవరణ నమోదు",
    newFittingCardTitle: "కొత్త క్లయింట్ ఫిట్టింగ్",
    newFittingCardDesc: "కస్టమర్ వివరాలు, ప్రత్యేక పేరు, మరియు కొలతల రికార్డ్‌లను నమోదు చేయండి.",
    openSheetLink: "కొలతల షీట్ తెరవండి",
    archiveEyebrow: "సేవ్ చేసిన రికార్డ్‌లు",
    archiveCardTitle: "క్లయింట్ ప్రొఫైల్స్",
    archiveCardDesc: "పేరు లేదా ఫోన్ నంబర్‌తో వెతకండి, పాత కొలతలు సవరించండి, కస్టమ్ రికార్డ్‌లు చేర్చండి.",
    browseBookLink: "క్లయింట్ ప్రొఫైల్స్ చూడండి",
    recentClientsTitle: "ఇటీవలి కస్టమర్ ఫిట్టింగ్‌లు",
    btnViewAll: "అన్నీ చూడండి →",
    noClientsYet: "ఇంకా కస్టమర్ రికార్డ్‌లు లేవు. కొత్త క్లయింట్ ఫిట్టింగ్ క్లిక్ చేయండి.",
    formSubheading: "సేవ్ చేసే ముందు తప్పనిసరి ఫీల్డ్‌లు మరియు కొలతలు నింపాలి.",
    btnBackHub: "← హబ్‌కు వెళ్ళండి",
    stepClient: "01 • కస్టమర్ వివరాలు",
    clientPhotoTitle: "ప్రొఫైల్ ఫోటో",
    clientPhotoSub: "ప్రొఫైల్‌లో గుర్తించడానికి ఫోటో అప్‌లోడ్ చేయండి.",
    btnChooseClientPhoto: "+ ఫోటో చేర్చండి / మార్చండి",
    btnRemoveClientPhoto: "తొలగించు",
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
    lblZipCode: "పిన్‌కోడ్ / జిప్ కోడ్",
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
    descFrock: "19 కొలతలు • క్లయింట్‌కు 1 షీట్",
    garmentBlouse: "బ్లౌజ్",
    descBlouse: "18 కొలతలు • క్లయింట్‌కు 1 షీట్",
    garmentDress: "డ్రెస్",
    descDress: "14 కొలతలు • క్లయింట్‌కు 1 షీట్",
    garmentPant: "ప్యాంట్",
    descPant: "5 కొలతలు • క్లయింట్‌కు 1 షీట్",
    garmentLehanga: "లెహంగా",
    descLehanga: "24 కొలతలు • క్లయింట్‌కు 1 షీట్",
    garmentTops: "టాప్స్",
    descTops: "5 కొలతలు • క్లయింట్‌కు 1 షీట్",
    garmentCustom: "కస్టమ్ రికార్డ్",
    descCustom: "పూర్తి పొడవు, ముందు మెడ వంటి ఫీల్డ్‌లు",
    badgeOnePerClient: "క్లయింట్‌కు 1 షీట్",
    badgeAlreadySaved: "ఉంది • సవరించండి",
    badgeCustomSheet: "కస్టమ్ షీట్",
    btnCancel: "రద్దు చేయండి",
    btnSaveRecord: "రికార్డ్ సేవ్ చేయండి",
    archiveHeading: "క్లయింట్ ప్రొఫైల్స్",
    archiveSub: "మొదటి పేరు, ఇంటి పేరు, ప్రత్యేక పేరు లేదా ఫోన్ నంబర్ ద్వారా శోధించండి.",
    btnNewClient: "+ కొత్త క్లయింట్",
    phSearch: "మొదటి పేరు, ఇంటి పేరు, ప్రత్యేక పేరు లేదా ఫోన్‌తో వెతకండి...",
    archiveCountLabel: "{n} క్లయింట్లు",
    noMatchingClients: "సరిపోయే క్లయింట్‌లు లేరు.",
    noClientSelected: "క్లయింట్ ఎంచుకోబడలేదు.",
    selectClientPrompt: "వివరాలు మరియు కొలతలు చూడటానికి జాబితా నుండి క్లయింట్‌ను ఎంచుకోండి.",
    noFittingsForClient: "ఈ క్లయింట్‌కు ఇంకా కొలతల రికార్డ్‌లు లేవు.",
    noMeasurementValues: "కొలత విలువలు నమోదు కాలేదు",
    editRecord: "రికార్డ్ సవరించండి",
    editProfile: "ప్రొఫైల్ సవరించండి",
    deleteCustomer: "తొలగించండి",
    lastEditedLabel: "చివరిగా మార్చిన సమయం",
    profileLastEditedLabel: "ప్రొఫైల్ చివరిగా మార్చిన సమయం",
    preferredLabel: "ప్రత్యేక పేరు",
    sheetHeading: "{garment} కొలతల షీట్",
    sheetSub: "అన్ని ఫీల్డ్‌లు తప్పనిసరి • కనీస కొలత పరిమితులు తనిఖీ చేయబడతాయి",
    sheetMeasureCount: "{n} కొలతలు",
    customSheetHeading: "కస్టమ్ కొలతల రికార్డ్",
    customSheetSub: "పూర్తి పొడవు, ముందు మెడ వంటి కొలత ఫీల్డ్‌లు మరియు సంఖ్యా విలువలు చేర్చండి.",
    customFieldCount: "{n} కస్టమ్ ఫీల్డ్‌లు",
    btnAddCustomField: "+ ఫీల్డ్ చేర్చండి",
    phCustomFieldName: "ఫీల్డ్ పేరు (ఉదా: పూర్తి పొడవు, ముందు మెడ)",
    phCustomFieldValue: "సంఖ్య విలువ (ఉదా: 42 లేదా 8.5)",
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
    btnViewArchive: "క్లయింట్ ప్రొఫైల్స్‌కు వెళ్ళండి",
    switchedToEdit: "ఈ క్లయింట్‌కు {garment} షీట్ ఇప్పటికే ఉంది (చివరిగా మార్చినది: {stamp}). ఒకే రకం షీట్ మళ్ళీ చేర్చలేము—సవరణ మోడ్‌కు మార్చబడింది.",
    savedDialogTitle: "రికార్డ్ సేవ్ చేయబడింది",
    savedDialogBody: "{client} కోసం {garment} రికార్డ్ సేవ్ చేయబడింది (చివరిగా మార్చినది: {stamp}). మరిన్ని కొలతలు చేర్చాలా లేదా క్లయింట్ ప్రొఫైల్స్‌కు వెళ్ళాలా?",
    addMorePrompt: "మరిన్ని కొలతలు చేర్చండి ({available}):",
    btnGoToArchive: "క్లయింట్ ప్రొఫైల్స్‌కు వెళ్ళండి",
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
      "Short Sleeve": "షార్ట్ స్లీవ్",
      "Elbow Sleeve": "ఎల్బో స్లీవ్",
      "3/4 Sleeve": "3/4 స్లీవ్",
      "Long Sleeve": "లాంగ్ స్లీవ్",
      "Full Sleeve": "ఫుల్ స్లీవ్",
      "Sleeve Middle Round": "స్లీవ్ మిడిల్ రౌండ్",
      "Round": "చేయి చుట్టుకొలత",
      "Armhole": "చంక రంధ్రం",
      "Armhole Round": "చంక చుట్టుకొలత",
      "Front Neck": "ముందు మెడ",
      "Back Neck": "వెనుక మెడ",
      "Front 1": "ఫ్రంట్ 1",
      "Front 2": "ఫ్రంట్ 2",
      "Front Shapes": "ఫ్రంట్ షేప్స్",
      "Collar": "కాలర్",
      "Half Collar": "హాఫ్ కాలర్",
      "Full Collar": "ఫుల్ కాలర్",
      "High Neck": "హై నెక్",
      "Back Deep": "బ్యాక్ డీప్",
      "3/4th Frock": "3/4 ఫ్రాక్",
      "Short Frock": "షార్ట్ ఫ్రాక్",
      "Ankle Length": "యాంకిల్ పొడవు",
      "Thigh Round": "తొడ చుట్టుకొలత",
      "Ankle Round": "యాంకిల్ చుట్టుకొలత",
      "Pant Style": "ప్యాంట్ రకం (డ్రెస్ / గోర్ / లూజ్)",
      "3/4 Length": "3/4 పొడవు",
      "Short Length": "షార్ట్ పొడవు",
      "Crop Top Length": "క్రాప్ టాప్ పొడవు",
      "Frock Lehanga Full Length": "ఫ్రాక్ లెహంగా పూర్తి పొడవు",
      "Short Top Length": "షార్ట్ టాప్ పొడవు",
      "Waist to Feet Length": "నడుము నుండి పాదాల పొడవు",
      "Gore Loose": "గోర్ లూజ్",
      "Asymmetric Length": "అసిమెట్రిక్ పొడవు",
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
    "Waist", "Hip", "Short Sleeve", "Elbow Sleeve",
    "3/4 Sleeve", "Full Sleeve", "Armhole", "Front Neck",
    "Back Neck", "Half Collar", "Full Collar", "3/4th Frock",
    "Short Frock", "Sleeve", "Round"
  ],
  Blouse: [
    "Full Length", "Shoulder", "Chest", "Waist",
    "Sleeve", "Long Sleeve", "Sleeve Middle Round", "Armhole Round",
    "Front Neck", "Back Neck", "Front Shapes", "Collar",
    "High Neck", "Back Deep", "Front 1", "Front 2",
    "Round", "Armhole"
  ],
  Dress: [
    "Full Length", "Shoulder", "Chest", "Waist",
    "Hip", "Short Sleeve", "Elbow Sleeve", "3/4 Sleeve",
    "Full Sleeve", "Armhole", "Front Neck", "Back Neck",
    "Full Collar", "Half Collar"
  ],
  Pant: [
    "Full Length", "Ankle Length", "Thigh Round", "Ankle Round",
    "Pant Style"
  ],
  Lehanga: [
    "Full Length", "Waist", "3/4 Length", "Short Length",
    "Shoulder", "Chest", "Hip", "Short Sleeve",
    "Long Sleeve", "3/4 Sleeve", "Armhole", "Front Neck",
    "Back Neck", "Half Collar", "Full Collar", "Crop Top Length",
    "Frock Lehanga Full Length", "Skirt Length", "Skirt Waist", "Skirt Hip",
    "Blouse Length", "Blouse Chest", "Blouse Waist", "Dupatta Length"
  ],
  Tops: [
    "Short Top Length", "Crop Top Length", "Waist to Feet Length",
    "Gore Loose", "Asymmetric Length"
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
  "Short Sleeve": 2,
  "Elbow Sleeve": 4,
  "3/4 Sleeve": 6,
  "Long Sleeve": 8,
  "Full Sleeve": 10,
  "Sleeve Middle Round": 5,
  "Round": 5,
  "Armhole": 6,
  "Armhole Round": 6,
  "Front Neck": 3,
  "Back Neck": 3,
  "Front 1": 4,
  "Front 2": 4,
  "Front Shapes": 2,
  "Collar": 8,
  "Half Collar": 5,
  "Full Collar": 10,
  "High Neck": 2,
  "Back Deep": 3,
  "3/4th Frock": 12,
  "Short Frock": 8,
  "Ankle Length": 12,
  "Thigh Round": 10,
  "Ankle Round": 5,
  "Pant Style": 1,
  "3/4 Length": 12,
  "Short Length": 8,
  "Crop Top Length": 6,
  "Frock Lehanga Full Length": 14,
  "Short Top Length": 8,
  "Waist to Feet Length": 18,
  "Gore Loose": 8,
  "Asymmetric Length": 10,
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
  "Sleeve",
  "Short Top Length",
  "Crop Top Length",
  "Waist to Feet Length",
  "Gore Loose",
  "Asymmetric Length",
  "Ankle Length",
  "Thigh Round",
  "Ankle Round",
  "Pant Style"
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
let newClientPhotoDataUrl = "";
let modalClientPhotoDataUrl = "";
let modalEditUnit = "in";
let presetLinkParentCustomer = null;
let currentUnit = "in";
let currentLang = localStorage.getItem(LANG_STORAGE_KEY) === "te" ? "te" : "en";
let isSyncing = false;
let lastSyncError = "";
let pendingCautionBypassKey = "";
let dialogResolve = null;
let modalCloseTimer = null;
let currentViewId = "loginView";
let backgroundSyncTimer = null;
let debouncedSyncTimeout = null;

// ================= IPAD / TOUCH OUTSIDE-TAP DISMISS FOR PROFILE DROPDOWN =================
function closeProfileMenu() {
  const root = document.getElementById("profileMenuRoot");
  const btn = document.getElementById("profileTriggerBtn");
  if (root) root.classList.remove("open");
  if (btn) btn.setAttribute("aria-expanded", "false");
}

function toggleProfileMenu(event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  const root = document.getElementById("profileMenuRoot");
  const btn = document.getElementById("profileTriggerBtn");
  if (!root) return;
  const nextOpen = !root.classList.contains("open");
  root.classList.toggle("open", nextOpen);
  if (btn) btn.setAttribute("aria-expanded", String(nextOpen));
}

function setupProfileMenuListeners() {
  const triggerBtn = document.getElementById("profileTriggerBtn");
  if (triggerBtn) {
    triggerBtn.addEventListener("click", toggleProfileMenu);
  }

  const handleOutsideDismiss = (event) => {
    const root = document.getElementById("profileMenuRoot");
    if (!root || !root.classList.contains("open")) return;
    if (!root.contains(event.target)) {
      closeProfileMenu();
    }
  };

  document.addEventListener("pointerdown", handleOutsideDismiss, true);
  document.addEventListener("touchstart", handleOutsideDismiss, { capture: true, passive: true });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeProfileMenu();
  });
}

// ================= AUTOMATIC IMMEDIATE & BACKGROUND DB SYNC =================
function triggerImmediateSync() {
  if (navigator.onLine && supabaseClient) {
    syncNow(false);
  }
}

function scheduleBackgroundSync(delayMs = 150) {
  if (debouncedSyncTimeout) clearTimeout(debouncedSyncTimeout);
  debouncedSyncTimeout = setTimeout(() => {
    triggerImmediateSync();
  }, delayMs);
}

function startBackgroundSyncLoop() {
  if (backgroundSyncTimer) clearInterval(backgroundSyncTimer);
  backgroundSyncTimer = setInterval(() => {
    triggerImmediateSync();
  }, AUTO_SYNC_INTERVAL_MS);

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      triggerImmediateSync();
    }
  });

  window.addEventListener("focus", () => {
    triggerImmediateSync();
  });
}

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
    requestAnimationFrame(() => backdrop.classList.add("open"));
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
  if (garment === "Dress") return t("garmentDress");
  if (garment === "Pant") return t("garmentPant");
  if (garment === "Lehanga") return t("garmentLehanga");
  if (garment === "Tops") return t("garmentTops");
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
        const inp = cell.querySelector("input[data-input='true'], select[data-input='true']");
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

function getClientInitials(cust) {
  const f = (cust?.firstName || "").trim();
  const l = (cust?.lastName || "").trim();
  if (f && l) return (f[0] + l[0]).toUpperCase();
  if (f) return f.slice(0, 2).toUpperCase();
  return "CP";
}

function renderPhotoCardState(cardId, imgId, initialsId, removeBtnId, photoDataUrl, initials = "CP") {
  const cardEl = document.getElementById(cardId);
  const imgEl = document.getElementById(imgId);
  const initialsEl = document.getElementById(initialsId);
  const removeBtn = document.getElementById(removeBtnId);
  if (!cardEl || !imgEl || !initialsEl) return;

  if (photoDataUrl) {
    cardEl.classList.add("has-photo");
    imgEl.src = photoDataUrl;
    imgEl.style.display = "block";
    initialsEl.style.display = "none";
    if (removeBtn) removeBtn.style.display = "inline-block";
  } else {
    cardEl.classList.remove("has-photo");
    imgEl.removeAttribute("src");
    imgEl.style.display = "none";
    initialsEl.textContent = initials || "CP";
    initialsEl.style.display = "block";
    if (removeBtn) removeBtn.style.display = "none";
  }
}

function refreshClientCardInitials() {
  if (newClientPhotoDataUrl) return;
  const fn = document.getElementById("firstName")?.value || "";
  const ln = document.getElementById("lastName")?.value || "";
  renderPhotoCardState(
    "newClientPhotoCard",
    "newClientPhotoImg",
    "newClientPhotoInitials",
    "removeNewClientPhotoBtn",
    "",
    getClientInitials({ firstName: fn, lastName: ln })
  );
}

function refreshModalClientCardInitials() {
  if (modalClientPhotoDataUrl) return;
  const fn = document.getElementById("modalEditFirstName")?.value || "";
  const ln = document.getElementById("modalEditLastName")?.value || "";
  renderPhotoCardState(
    "modalClientPhotoCard",
    "modalClientPhotoImg",
    "modalClientPhotoInitials",
    "modalRemoveClientPhotoBtn",
    "",
    getClientInitials({ firstName: fn, lastName: ln })
  );
}

async function handleNewClientPhotoUpload(event) {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    await showDialog({
      title: "Invalid Photo",
      bodyHtml: "<p>Please choose a PNG, JPG, or WEBP image file.</p>",
      badgeType: "err"
    });
    return;
  }
  try {
    newClientPhotoDataUrl = await compressAvatarFile(file, 260, 0.8);
    const fn = document.getElementById("firstName")?.value || "";
    const ln = document.getElementById("lastName")?.value || "";
    renderPhotoCardState(
      "newClientPhotoCard",
      "newClientPhotoImg",
      "newClientPhotoInitials",
      "removeNewClientPhotoBtn",
      newClientPhotoDataUrl,
      getClientInitials({ firstName: fn, lastName: ln })
    );
  } catch (err) {
    await showDialog({
      title: "Photo Upload Failed",
      bodyHtml: `<p>${escapeHtml(err.message)}</p>`,
      badgeType: "err"
    });
  }
}

function clearNewClientPhoto() {
  newClientPhotoDataUrl = "";
  const fn = document.getElementById("firstName")?.value || "";
  const ln = document.getElementById("lastName")?.value || "";
  renderPhotoCardState(
    "newClientPhotoCard",
    "newClientPhotoImg",
    "newClientPhotoInitials",
    "removeNewClientPhotoBtn",
    "",
    getClientInitials({ firstName: fn, lastName: ln })
  );
}

function renderHeaderProfile() {
  const container = document.getElementById("profileMenuRoot");
  const avatarContent = document.getElementById("profileAvatarContent");
  const nameEl = document.getElementById("profileTriggerName");
  const emailEl = document.getElementById("profileMenuEmail");

  if (!container || !avatarContent || !nameEl) return;

  if (!activeUser) {
    closeProfileMenu();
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
      deletedAt: null,
      updatedAt: now,
      syncStatus: "pending"
    };
    await db.users.put(updatedUser);
    activeUser = { ...activeUser, avatarUrl: dataUrl };
    renderHeaderProfile();
    await updateQueueStatus();
    scheduleBackgroundSync(100);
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
  scheduleBackgroundSync(100);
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
    bodyHtml: `<p>Are you sure you want to permanently delete the account <strong>${escapeHtml(labelText)}</strong>? This removes your sign-in credentials across synced devices and clears any remembered device sign-in.</p>`,
    badgeType: "err",
    buttons: [
      { label: "Delete Account", value: true, primary: true },
      { label: "Cancel", value: false, primary: false }
    ]
  });
  if (!confirmed) return;

  const now = new Date().toISOString();
  const existing = await db.users.get(targetUser.id);
  if (existing) {
    await db.users.put({
      ...existing,
      deletedAt: now,
      updatedAt: now,
      syncStatus: "pending"
    });
  }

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
    await syncNow(false);
    await supabaseClient.from("boutique_users").delete().eq("id", targetUser.id);
  }

  await db.users.delete(targetUser.id);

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
  if (!localUser || localUser.deletedAt) {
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
    deletedAt: null,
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
  if (!existing || existing.deletedAt) {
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
    deletedAt: null,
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
  triggerImmediateSync();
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

  closeProfileMenu();
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  const target = document.getElementById(viewId);
  if (target) {
    void target.offsetWidth;
    target.classList.add("active");
  }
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
  triggerImmediateSync();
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

  recentWrap.innerHTML = customers.slice(0, 6).map(c => {
    const thumbHtml = c.photoUrl
      ? `<img src="${c.photoUrl}" alt="" />`
      : escapeHtml(getClientInitials(c));
    return `
      <div class="client-mini-card" onclick="jumpToCustomer('${c.id}')">
        <div style="display:flex; align-items:center; gap:14px;">
          <div class="client-avatar-thumb">${thumbHtml}</div>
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
        </div>
        <span style="color:var(--burgundy); font-weight:700; font-size:1.1rem;">→</span>
      </div>
    `;
  }).join("");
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
  if (zip && !zip.value.trim()) {
    zip.value = String(presetLinkParentCustomer.zipCode || "").replace(/\D+/g, "");
  }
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
  scheduleBackgroundSync(100);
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
  scheduleBackgroundSync(100);
}

// ================= NUMERIC & UNIT HELPERS =================
function sanitizeDigitsOnly(inputEl) {
  if (!inputEl) return;
  inputEl.value = inputEl.value.replace(/\D+/g, "");
  clearFieldHighlight(inputEl);
}

function sanitizeDecimalInput(inputEl) {
  let cleaned = inputEl.value.replace(/[^0-9.]/g, "");
  const parts = cleaned.split(".");
  if (parts.length > 2) cleaned = parts[0] + "." + parts.slice(1).join("");
  inputEl.value = cleaned;
  clearFieldHighlight(inputEl);
  pendingCautionBypassKey = "";
  updateSheetFilledCounter();
}

function sanitizeCustomNumericValueInput(inputEl, listContainerId = "customRowsList") {
  let cleaned = inputEl.value.replace(/[^0-9.]/g, "");
  const parts = cleaned.split(".");
  if (parts.length > 2) cleaned = parts[0] + "." + parts.slice(1).join("");
  inputEl.value = cleaned;
  clearFieldHighlight(inputEl);
  maybeAutoAppendBlankCustomRow(listContainerId);
}

function maybeAutoAppendBlankCustomRow(listContainerId = "customRowsList") {
  const list = document.getElementById(listContainerId);
  if (!list) return;
  const rows = Array.from(list.querySelectorAll(".custom-row"));
  if (rows.length === 0) return;

  const lastRow = rows[rows.length - 1];
  const lastNameVal = (lastRow.querySelector(".custom-field-name")?.value || "").trim();
  const lastValStr = (lastRow.querySelector(".custom-field-value")?.value || "").trim();

  if (lastNameVal.length > 0 || lastValStr.length > 0) {
    addCustomFieldRow("", "", listContainerId);
  }
}

function updateSheetFilledCounter() {
  const counterEl = document.getElementById("sheetFilledCounter");
  if (!counterEl) return;
  const cells = Array.from(document.querySelectorAll("#dynamicSheetWrap .measure-cell[data-field]"));
  if (cells.length === 0) return;
  const filled = cells.filter(cell => {
    const val = (cell.querySelector("input[data-input='true'], select[data-input='true']")?.value || "").trim();
    return val !== "" && (Number(val) > 0 || cell.dataset.field === "Pant Style");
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

function getCustomBuilderRows(listContainerId = "customRowsList") {
  const rows = Array.from(document.querySelectorAll(`#${listContainerId} .custom-row`));
  return rows.map(r => ({
    name: (r.querySelector(".custom-field-name")?.value || "").trim(),
    value: (r.querySelector(".custom-field-value")?.value || "").trim()
  }));
}

function updateCustomFieldCounter(listContainerId = "customRowsList", counterId = "customFieldCounter") {
  const badge = document.getElementById(counterId);
  if (!badge) return;
  const rows = getCustomBuilderRows(listContainerId);
  const nonEmptyCount = rows.filter(r => r.name || r.value).length;
  badge.textContent = t("customFieldCount", { n: nonEmptyCount });
}

async function handleCustomFieldNameBlurOrChange(inputEl, listContainerId = "customRowsList") {
  clearFieldHighlight(inputEl);
  const currentRow = inputEl.closest(".custom-row");
  const candidate = inputEl.value.trim();
  const normCandidate = normalizeCustomFieldKey(candidate);
  if (!normCandidate) return;

  const allRows = Array.from(document.querySelectorAll(`#${listContainerId} .custom-row`));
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

function addCustomFieldRow(presetName = "", presetValue = "", listContainerId = "customRowsList") {
  const list = document.getElementById(listContainerId);
  if (!list) return;
  const counterId = listContainerId === "modalCustomRowsList" ? "modalCustomFieldCounter" : "customFieldCounter";
  const sanitizedPresetVal = String(presetValue ?? "").replace(/[^0-9.]/g, "");

  const rowEl = document.createElement("div");
  rowEl.className = "custom-row";
  rowEl.innerHTML = `
    <input
      type="text"
      class="custom-field-name"
      value="${escapeHtml(presetName)}"
      placeholder="${escapeHtml(t("phCustomFieldName"))}"
      oninput="clearFieldHighlight(this); maybeAutoAppendBlankCustomRow('${listContainerId}'); updateCustomFieldCounter('${listContainerId}', '${counterId}');"
      onchange="handleCustomFieldNameBlurOrChange(this, '${listContainerId}')"
    />
    <input
      type="text"
      inputmode="decimal"
      class="custom-field-value tabular-nums"
      value="${escapeHtml(sanitizedPresetVal)}"
      placeholder="${escapeHtml(t("phCustomFieldValue"))}"
      oninput="sanitizeCustomNumericValueInput(this, '${listContainerId}'); updateCustomFieldCounter('${listContainerId}', '${counterId}');"
    />
    <button type="button" class="remove-row-btn" onclick="removeCustomFieldRow(this, '${listContainerId}')">
      ${escapeHtml(t("btnRemoveRow"))}
    </button>
  `;
  list.appendChild(rowEl);
  updateCustomFieldCounter(listContainerId, counterId);
}

function removeCustomFieldRow(btnEl, listContainerId = "customRowsList") {
  const list = document.getElementById(listContainerId);
  if (!list) return;
  const counterId = listContainerId === "modalCustomRowsList" ? "modalCustomFieldCounter" : "customFieldCounter";
  if (list.children.length <= 1) {
    const row = btnEl.closest(".custom-row");
    if (row) {
      row.querySelector(".custom-field-name").value = "";
      row.querySelector(".custom-field-value").value = "";
      clearFieldHighlight(row.querySelector(".custom-field-name"));
    }
    updateCustomFieldCounter(listContainerId, counterId);
    return;
  }
  btnEl.closest(".custom-row")?.remove();
  maybeAutoAppendBlankCustomRow(listContainerId);
  updateCustomFieldCounter(listContainerId, counterId);
}

async function addPresetCustomField(presetKey, listContainerId = "customRowsList") {
  const label = fieldLabel(presetKey);
  const normLabel = normalizeCustomFieldKey(label);
  const rows = getCustomBuilderRows(listContainerId);
  const counterId = listContainerId === "modalCustomRowsList" ? "modalCustomFieldCounter" : "customFieldCounter";

  if (rows.some(r => normalizeCustomFieldKey(r.name) === normLabel)) {
    await showDialog({
      title: t("duplicateFieldTitle"),
      bodyHtml: `<p>${escapeHtml(t("duplicateFieldBody", { field: label }))}</p>`,
      badgeType: "err"
    });
    return;
  }

  const emptyRow = Array.from(document.querySelectorAll(`#${listContainerId} .custom-row`)).find(r => {
    const n = (r.querySelector(".custom-field-name")?.value || "").trim();
    const v = (r.querySelector(".custom-field-value")?.value || "").trim();
    return !n && !v;
  });
  if (emptyRow) {
    emptyRow.querySelector(".custom-field-name").value = label;
    emptyRow.querySelector(".custom-field-value").focus();
    maybeAutoAppendBlankCustomRow(listContainerId);
    updateCustomFieldCounter(listContainerId, counterId);
    return;
  }

  addCustomFieldRow(label, "", listContainerId);
  maybeAutoAppendBlankCustomRow(listContainerId);
}

function renderCustomSheet(presetTitle = "", presetRows = []) {
  const wrap = document.getElementById("dynamicSheetWrap");
  const initialRows = presetRows.length > 0
    ? [...presetRows, { name: "", value: "" }]
    : [{ name: fieldLabel("Full Length"), value: "" }, { name: fieldLabel("Front Neck"), value: "" }, { name: "", value: "" }];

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

  initialRows.forEach(r => addCustomFieldRow(r.name, r.value, "customRowsList"));
  updateCustomFieldCounter("customRowsList", "customFieldCounter");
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
  newClientPhotoDataUrl = prefillCustomer?.photoUrl || "";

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
    document.getElementById("zipCode").value = String(prefillCustomer.zipCode || "").replace(/\D+/g, "");
    document.getElementById("formLastEditedDisplay").textContent = formatDateTime(prefillCustomer.updatedAt);
    renderPhotoCardState(
      "newClientPhotoCard",
      "newClientPhotoImg",
      "newClientPhotoInitials",
      "removeNewClientPhotoBtn",
      newClientPhotoDataUrl,
      getClientInitials(prefillCustomer)
    );
  } else {
    document.getElementById("formLastEditedDisplay").textContent = t("recordedOnSave");
    renderPhotoCardState(
      "newClientPhotoCard",
      "newClientPhotoImg",
      "newClientPhotoInitials",
      "removeNewClientPhotoBtn",
      "",
      "CP"
    );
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

  ["Frock", "Blouse", "Dress", "Pant", "Lehanga", "Tops", "Custom"].forEach(type => {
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

          if (f === "Pant Style") {
            return `
              <div class="measure-cell" data-field="${escapeHtml(f)}">
                <label for="mf_${i}">${escapeHtml(displayField)} *</label>
                <select
                  data-input="true"
                  id="mf_${i}"
                  class="lux-input"
                  style="padding:8px 10px; font-size:0.95rem;"
                  onchange="clearFieldHighlight(this); updateSheetFilledCounter();"
                >
                  <option value="" ${presetVal === "" ? "selected" : ""}>— Select —</option>
                  <option value="Dress" ${presetVal === "Dress" ? "selected" : ""}>Dress</option>
                  <option value="Gore" ${presetVal === "Gore" ? "selected" : ""}>Gore</option>
                  <option value="Loose" ${presetVal === "Loose" ? "selected" : ""}>Loose</option>
                </select>
                <div class="measure-min-hint">${escapeHtml(t("reqFieldHint"))}</div>
              </div>
            `;
          }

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
      <div style="margin-top:12px; padding:14px; background:var(--bg-blush); border:1px solid var(--border); border-radius:12px; box-shadow:var(--shadow-xs);">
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
    activeCustomerId = c.id;
    await switchView("archiveView");
    await startEditClientProfile(c.id);
  } else if (choice === "archive") {
    await jumpToCustomer(c.id);
  }
}

async function promptRemainingMeasurementsDialog(customerId, clientDisplayName, savedGarmentType, stampText) {
  const existingStandard = await db.measurements.where("customerId").equals(customerId).toArray();
  const savedTypes = new Set(existingStandard.map(m => m.garmentType));

  const standardOrder = ["Frock", "Blouse", "Dress", "Pant", "Lehanga", "Tops"];
  const remainingStandard = standardOrder.filter(g => !savedTypes.has(g));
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
  const zipCode = zipInput.value.replace(/\D+/g, "").trim();
  zipInput.value = zipCode;
  const garmentType = document.getElementById("selectedGarment").value;

  const linkedParentId = presetLinkParentCustomer?.id || (linkSelect?.value || "");
  const linkRelation = (relInput?.value || "").trim();

  const missingFields = [];
  const requiredCustomerInputs = [
    { el: fnInput, label: t("lblFirstName") },
    { el: lnInput, label: t("lblLastName") },
    { el: pnInput, label: t("lblPhone") }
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
    const nonEmptyRows = rowEls.filter(rowEl => {
      const n = (rowEl.querySelector(".custom-field-name")?.value || "").trim();
      const v = (rowEl.querySelector(".custom-field-value")?.value || "").trim();
      return n.length > 0 || v.length > 0;
    });

    if (nonEmptyRows.length === 0) {
      missingFields.push(`${t("garmentCustom")}: ${t("btnAddCustomField")}`);
    }

    const seenKeys = new Set();
    for (let idx = 0; idx < nonEmptyRows.length; idx++) {
      const rowEl = nonEmptyRows[idx];
      const nameInp = rowEl.querySelector(".custom-field-name");
      const valInp = rowEl.querySelector(".custom-field-value");
      const fName = (nameInp?.value || "").trim();
      const fVal = (valInp?.value || "").trim();

      if (!fName || !fVal || Number.isNaN(Number(fVal)) || Number(fVal) <= 0) {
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
      values[fName] = Number(fVal);
    }
  } else if (garmentType) {
    const cells = Array.from(document.querySelectorAll("#dynamicSheetWrap .measure-cell[data-field]"));
    for (const cell of cells) {
      const fieldName = cell.dataset.field;
      const inp = cell.querySelector("input[data-input='true'], select[data-input='true']");
      const rawStr = (inp ? inp.value : "").trim();

      if (!rawStr) {
        cell.classList.add("field-error");
        missingFields.push(`${garmentName(garmentType)}: ${fieldLabel(fieldName)}`);
        continue;
      }

      if (fieldName === "Pant Style") {
        values[fieldName] = rawStr;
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
      photoUrl: newClientPhotoDataUrl || "",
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
      await upsertCustomerLink(linkedParentId, customerId, linkRelation || "Relative");
    }
  });

  activeCustomerId = customerId;
  editingCustomerId = null;
  editingMeasurementId = null;
  editingIsCustomRecord = false;
  presetLinkParentCustomer = null;

  await updateQueueStatus();
  scheduleBackgroundSync(100);

  if (isBrandNewCustomer) {
    await promptRemainingMeasurementsDialog(
      customerId,
      `${firstName} ${lastName}`,
      garmentType,
      formatDateTime(now)
    );
  } else {
    await switchView("archiveView");
  }
}

// ================= ARCHIVE & FLOATING EDIT MODAL =================
async function openArchive() {
  await switchView("archiveView");
}

function handleSearchInput() {
  const q = document.getElementById("liveSearchInput").value.trim();
  document.getElementById("clearSearchBtn").classList.toggle("visible", q.length > 0);
  renderArchiveDirectory();
}

async function clearArchiveSearch() {
  document.getElementById("liveSearchInput").value = "";
  document.getElementById("clearSearchBtn").classList.remove("visible");
  await renderArchiveDirectory();
}

async function renderArchiveDirectory() {
  const query = (document.getElementById("liveSearchInput")?.value || "").trim().toLowerCase();
  const allActive = await getActiveCustomers();

  const filtered = allActive.filter(c => {
    if (!query) return true;
    const full = `${c.firstName || ""} ${c.lastName || ""}`.toLowerCase();
    const pref = (c.preferredName || "").toLowerCase();
    const phone = (c.phone || "").toLowerCase();
    const zip = (c.zipCode || "").toLowerCase();
    const addr = (c.address || "").toLowerCase();
    return (
      full.includes(query) ||
      pref.includes(query) ||
      phone.includes(query) ||
      zip.includes(query) ||
      addr.includes(query)
    );
  });

  const countBadge = document.getElementById("archiveCountBadge");
  if (countBadge) {
    countBadge.textContent = t("archiveCountLabel", { n: filtered.length });
  }

  const dirEl = document.getElementById("clientDirectory");
  const detailEl = document.getElementById("clientDetailPane");

  if (filtered.length === 0) {
    dirEl.innerHTML = `<p style="color:var(--muted); font-size:0.9rem;">${escapeHtml(t("noMatchingClients"))}</p>`;
    detailEl.innerHTML = `
      <h3 style="margin-bottom:8px;">${escapeHtml(t("noClientSelected"))}</h3>
      <p style="color:var(--muted);">${escapeHtml(t("selectClientPrompt"))}</p>
    `;
    return;
  }

  if (!activeCustomerId || !filtered.some(c => c.id === activeCustomerId)) {
    activeCustomerId = filtered[0].id;
  }

  dirEl.innerHTML = filtered.map(c => {
    const thumbHtml = c.photoUrl
      ? `<img src="${c.photoUrl}" alt="" />`
      : escapeHtml(getClientInitials(c));
    return `
      <div class="dir-item ${c.id === activeCustomerId ? "active" : ""}" onclick="selectClientInArchive('${c.id}')">
        <div class="client-avatar-thumb">${thumbHtml}</div>
        <div style="min-width:0; flex:1;">
          <h4>${escapeHtml(c.firstName)} ${escapeHtml(c.lastName)}</h4>
          ${c.preferredName ? `<span class="dir-item-pref">${escapeHtml(c.preferredName)}</span>` : ""}
          <span class="dir-item-phone tabular-nums">${escapeHtml(c.phone)}</span>
        </div>
      </div>
    `;
  }).join("");

  await renderClientDetail(activeCustomerId);
}

async function selectClientInArchive(customerId) {
  activeCustomerId = customerId;
  await renderArchiveDirectory();
}

async function renderClientDetail(customerId) {
  const pane = document.getElementById("clientDetailPane");
  const cust = await db.customers.get(customerId);
  if (!cust || cust.deletedAt) {
    pane.innerHTML = `<p style="color:var(--muted);">${escapeHtml(t("noClientSelected"))}</p>`;
    return;
  }

  const measurements = await getAllRecordsForCustomer(customerId);
  measurements.sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));

  const linkedRelatives = await getLinkedRelativesForCustomer(customerId);
  const clientFullName = `${cust.firstName} ${cust.lastName}`;
  const detailLgThumb = cust.photoUrl
    ? `<img src="${cust.photoUrl}" alt="" />`
    : escapeHtml(getClientInitials(cust));

  const linkedMembersHtml = `
    <div class="linked-members-section">
      <div class="linked-members-head">
        <h4>${escapeHtml(t("linkedMembersTitle"))}</h4>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="icon-btn" style="padding:7px 13px; font-size:0.8rem;" onclick="startAddFamilyMemberForClient('${cust.id}')">
            ${escapeHtml(t("btnAddRelative"))}
          </button>
          <button type="button" class="icon-btn" style="padding:7px 13px; font-size:0.8rem;" onclick="openLinkExistingCustomerDialog('${cust.id}')">
            ${escapeHtml(t("btnLinkExistingRelative"))}
          </button>
        </div>
      </div>
      ${linkedRelatives.length === 0
        ? `<p style="color:var(--muted); font-size:0.86rem;">${escapeHtml(t("noLinkedMembers"))}</p>`
        : `<div class="linked-member-grid">
            ${linkedRelatives.map(item => {
              const relCust = item.customer;
              const relFullName = `${relCust.firstName} ${relCust.lastName}`;
              return `
                <div class="linked-member-card">
                  <div>
                    <span class="linked-rel-pill">${escapeHtml(item.relation)}</span>
                    <div style="font-weight:700; font-size:0.94rem; cursor:pointer; color:var(--burgundy);" onclick="jumpToCustomer('${relCust.id}')">
                      ${escapeHtml(relFullName)}
                    </div>
                    ${relCust.preferredName ? `<div style="font-size:0.78rem; color:var(--muted);">${escapeHtml(relCust.preferredName)}</div>` : ""}
                    <div style="font-size:0.8rem; color:var(--muted); margin-top:2px;" class="tabular-nums">${escapeHtml(relCust.phone || "")}</div>
                  </div>
                  <button
                    type="button"
                    class="remove-row-btn"
                    style="padding:6px 10px; font-size:0.76rem;"
                    onclick="removeCustomerLink('${item.linkId}', '${cust.id}', '${escapeJsSingle(relFullName)}')"
                  >
                    ${escapeHtml(t("btnUnlink"))}
                  </button>
                </div>
              `;
            }).join("")}
          </div>`
      }
    </div>
  `;

  const measurementsHtml = measurements.length === 0
    ? `<p style="color:var(--muted); margin-top:16px;">${escapeHtml(t("noFittingsForClient"))}</p>`
    : measurements.map(m => {
        const entries = Object.entries(m.values || {});
        const unitLabel = m.unit || "in";
        const isCustom = Boolean(m.isCustomRecord || m.garmentType === "Custom");
        const headingText = isCustom
          ? `${garmentName("Custom")}${m.customTitle ? ` — ${m.customTitle}` : ""}`
          : garmentName(m.garmentType);

        return `
          <div class="record-card">
            <div class="record-card-head">
              <div>
                <h4>${escapeHtml(headingText)}</h4>
                <div class="timestamp-tag tabular-nums">${escapeHtml(t("lastEditedLabel"))}: ${escapeHtml(formatDateTime(m.updatedAt || m.createdAt))}</div>
              </div>
              <button
                type="button"
                class="icon-btn"
                style="padding:7px 14px; font-size:0.8rem;"
                onclick="startEditMeasurement('${m.id}', ${isCustom})"
              >
                ${escapeHtml(t("editRecord"))}
              </button>
            </div>
            <div class="spec-tags">
              ${entries.length === 0
                ? `<span style="color:var(--muted); font-size:0.85rem;">${escapeHtml(t("noMeasurementValues"))}</span>`
                : entries.map(([k, v]) => {
                    const displayVal = typeof v === "number" ? `${v} ${unitLabel}` : `${v}`;
                    return `<div class="spec-tag"><strong>${escapeHtml(fieldLabel(k))}</strong> <span class="tabular-nums">${escapeHtml(displayVal)}</span></div>`;
                  }).join("")
              }
            </div>
          </div>
        `;
      }).join("");

  pane.innerHTML = `
    <div class="detail-top-bar">
      <div style="display:flex; align-items:flex-start; gap:16px;">
        <div class="client-avatar-thumb lg">${detailLgThumb}</div>
        <div>
          <h3 style="font-size:1.5rem; font-weight:800;">${escapeHtml(clientFullName)}</h3>
          ${cust.preferredName ? `<div style="margin-top:4px;"><span class="client-mini-pref">${escapeHtml(t("preferredLabel"))}: ${escapeHtml(cust.preferredName)}</span></div>` : ""}
          <div class="detail-meta-line tabular-nums">
            ${escapeHtml(cust.phone)}
            ${cust.email ? ` • ${escapeHtml(cust.email)}` : ""}
            ${cust.address ? `<br>${escapeHtml(cust.address)}` : ""}
            ${cust.zipCode ? `${cust.address ? " — " : "<br>"}${escapeHtml(cust.zipCode)}` : ""}
          </div>
          <div class="timestamp-tag tabular-nums">${escapeHtml(t("profileLastEditedLabel"))}: ${escapeHtml(formatDateTime(cust.updatedAt))}</div>
        </div>
      </div>
      <div class="detail-actions-row">
        <button type="button" class="icon-btn" onclick="startEditClientProfile('${cust.id}')">${escapeHtml(t("editProfile"))}</button>
        <button type="button" class="remove-row-btn" onclick="deleteCustomer('${cust.id}')">${escapeHtml(t("deleteCustomer"))}</button>
      </div>
    </div>

    <div class="quick-add-row">
      <button type="button" class="icon-btn" onclick="startQuickAddGarment('${cust.id}', 'Frock')">+ ${escapeHtml(garmentName("Frock"))}</button>
      <button type="button" class="icon-btn" onclick="startQuickAddGarment('${cust.id}', 'Blouse')">+ ${escapeHtml(garmentName("Blouse"))}</button>
      <button type="button" class="icon-btn" onclick="startQuickAddGarment('${cust.id}', 'Dress')">+ ${escapeHtml(garmentName("Dress"))}</button>
      <button type="button" class="icon-btn" onclick="startQuickAddGarment('${cust.id}', 'Pant')">+ ${escapeHtml(garmentName("Pant"))}</button>
      <button type="button" class="icon-btn" onclick="startQuickAddGarment('${cust.id}', 'Lehanga')">+ ${escapeHtml(garmentName("Lehanga"))}</button>
      <button type="button" class="icon-btn" onclick="startQuickAddGarment('${cust.id}', 'Tops')">+ ${escapeHtml(garmentName("Tops"))}</button>
      <button type="button" class="icon-btn" onclick="startQuickAddGarment('${cust.id}', 'Custom')">+ ${escapeHtml(garmentName("Custom"))}</button>
    </div>

    ${linkedMembersHtml}
    ${measurementsHtml}
  `;
}

// ================= FLOATING MODAL EDITING FOR CLIENT PROFILE & MEASUREMENTS =================
function openEditEntityModal({ badgeText = "Edit", title = "", subtitle = "", bodyHtml = "" }) {
  if (modalCloseTimer) {
    clearTimeout(modalCloseTimer);
    modalCloseTimer = null;
  }
  const backdrop = document.getElementById("editEntityModalBackdrop");
  document.getElementById("editEntityModalBadge").textContent = badgeText;
  document.getElementById("editEntityModalTitle").textContent = title;
  document.getElementById("editEntityModalSub").textContent = subtitle;
  document.getElementById("editEntityModalBody").innerHTML = bodyHtml;
  backdrop.classList.add("open");
}

function closeEditEntityModal() {
  const backdrop = document.getElementById("editEntityModalBackdrop");
  backdrop.classList.remove("open");
  modalClientPhotoDataUrl = "";
  modalCloseTimer = setTimeout(() => {
    document.getElementById("editEntityModalBody").innerHTML = "";
  }, 240);
}

async function handleModalClientPhotoUpload(event) {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    await showDialog({
      title: "Invalid Photo",
      bodyHtml: "<p>Please choose a PNG, JPG, or WEBP image file.</p>",
      badgeType: "err"
    });
    return;
  }
  try {
    modalClientPhotoDataUrl = await compressAvatarFile(file, 260, 0.8);
    const fn = document.getElementById("modalEditFirstName")?.value || "";
    const ln = document.getElementById("modalEditLastName")?.value || "";
    renderPhotoCardState(
      "modalClientPhotoCard",
      "modalClientPhotoImg",
      "modalClientPhotoInitials",
      "modalRemoveClientPhotoBtn",
      modalClientPhotoDataUrl,
      getClientInitials({ firstName: fn, lastName: ln })
    );
  } catch (err) {
    await showDialog({
      title: "Photo Upload Failed",
      bodyHtml: `<p>${escapeHtml(err.message)}</p>`,
      badgeType: "err"
    });
  }
}

function clearModalClientPhoto() {
  modalClientPhotoDataUrl = "";
  const fn = document.getElementById("modalEditFirstName")?.value || "";
  const ln = document.getElementById("modalEditLastName")?.value || "";
  renderPhotoCardState(
    "modalClientPhotoCard",
    "modalClientPhotoImg",
    "modalClientPhotoInitials",
    "modalRemoveClientPhotoBtn",
    "",
    getClientInitials({ firstName: fn, lastName: ln })
  );
}

async function startEditClientProfile(customerId) {
  const cust = await db.customers.get(customerId);
  if (!cust) return;
  modalClientPhotoDataUrl = cust.photoUrl || "";
  const thumbHtml = modalClientPhotoDataUrl
    ? `<img src="${modalClientPhotoDataUrl}" alt="" />`
    : escapeHtml(getClientInitials(cust));

  openEditEntityModal({
    badgeText: t("editProfile"),
    title: `${cust.firstName} ${cust.lastName}`,
    subtitle: `${t("lastEditedLabel")}: ${formatDateTime(cust.updatedAt)}`,
    bodyHtml: `
      <form id="modalEditProfileForm" onsubmit="saveModalClientProfile(event, '${cust.id}')">
        <div style="display:flex; align-items:center; gap:14px; margin-bottom:18px; padding:12px 14px; background:var(--bg-blush); border:1px solid var(--border); border-radius:14px;">
          <div class="client-avatar-thumb lg" id="modalClientPhotoCard">${thumbHtml}</div>
          <div style="display:none;"><img id="modalClientPhotoImg" /><span id="modalClientPhotoInitials"></span></div>
          <div>
            <div style="font-weight:700; font-size:0.9rem; margin-bottom:6px;">${escapeHtml(t("clientPhotoTitle"))}</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="icon-btn" style="padding:6px 12px; font-size:0.78rem;" onclick="document.getElementById('modalClientPhotoInput').click()">
                ${escapeHtml(t("btnChooseClientPhoto"))}
              </button>
              <button type="button" class="remove-row-btn" id="modalRemoveClientPhotoBtn" style="padding:6px 12px; font-size:0.78rem; ${modalClientPhotoDataUrl ? "" : "display:none;"}" onclick="clearModalClientPhoto()">
                ${escapeHtml(t("btnRemoveClientPhoto"))}
              </button>
            </div>
            <input type="file" id="modalClientPhotoInput" accept="image/*" style="display:none;" onchange="handleModalClientPhotoUpload(event)" />
          </div>
        </div>

        <div class="form-grid-3" style="margin-bottom:14px;">
          <div class="floating-field">
            <label for="modalEditFirstName">${escapeHtml(t("lblFirstName"))}</label>
            <input type="text" id="modalEditFirstName" class="lux-input" value="${escapeHtml(cust.firstName || "")}" oninput="clearFieldHighlight(this)" />
          </div>
          <div class="floating-field">
            <label for="modalEditLastName">${escapeHtml(t("lblLastName"))}</label>
            <input type="text" id="modalEditLastName" class="lux-input" value="${escapeHtml(cust.lastName || "")}" oninput="clearFieldHighlight(this)" />
          </div>
          <div class="floating-field">
            <label for="modalEditPhone">${escapeHtml(t("lblPhone"))}</label>
            <input type="tel" id="modalEditPhone" class="lux-input" value="${escapeHtml(cust.phone || "")}" oninput="clearFieldHighlight(this)" />
          </div>
        </div>

        <div class="form-grid-3" style="margin-bottom:14px;">
          <div class="floating-field">
            <label for="modalEditPref">${escapeHtml(t("lblPreferredName"))}</label>
            <input type="text" id="modalEditPref" class="lux-input" value="${escapeHtml(cust.preferredName || "")}" />
          </div>
          <div class="floating-field">
            <label for="modalEditEmail">${escapeHtml(t("lblEmail"))}</label>
            <input type="email" id="modalEditEmail" class="lux-input" value="${escapeHtml(cust.email || "")}" />
          </div>
          <div class="floating-field">
            <label for="modalEditZip">${escapeHtml(t("lblZipCode"))}</label>
            <input type="text" id="modalEditZip" inputmode="numeric" pattern="[0-9]*" maxlength="10" class="lux-input tabular-nums" value="${escapeHtml(String(cust.zipCode || "").replace(/\D+/g, ""))}" oninput="sanitizeDigitsOnly(this)" />
          </div>
        </div>

        <div class="floating-field" style="margin-bottom:20px;">
          <label for="modalEditAddress">${escapeHtml(t("lblAddress"))}</label>
          <input type="text" id="modalEditAddress" class="lux-input" value="${escapeHtml(cust.address || "")}" />
        </div>

        <div class="modal-actions">
          <button type="button" class="icon-btn" onclick="closeEditEntityModal()">${escapeHtml(t("btnNoCancel"))}</button>
          <button type="submit" class="btn-couture" style="padding:11px 22px; font-size:0.86rem;">${escapeHtml(t("btnYesSaveChanges"))}</button>
        </div>
      </form>
    `
  });
}

async function saveModalClientProfile(e, customerId) {
  e.preventDefault();
  const fnEl = document.getElementById("modalEditFirstName");
  const lnEl = document.getElementById("modalEditLastName");
  const pnEl = document.getElementById("modalEditPhone");

  const firstName = fnEl.value.trim();
  const lastName = lnEl.value.trim();
  const phone = pnEl.value.trim();
  const preferredName = document.getElementById("modalEditPref").value.trim();
  const email = document.getElementById("modalEditEmail").value.trim();
  const zipCode = document.getElementById("modalEditZip").value.replace(/\D+/g, "").trim();
  const address = document.getElementById("modalEditAddress").value.trim();

  const missing = [];
  if (!firstName) { fnEl.classList.add("field-error"); missing.push(t("lblFirstName")); }
  if (!lastName) { lnEl.classList.add("field-error"); missing.push(t("lblLastName")); }
  if (!phone) { pnEl.classList.add("field-error"); missing.push(t("lblPhone")); }

  if (missing.length > 0) {
    await showDialog({
      title: t("missingFieldsTitle"),
      bodyHtml: `<ul>${missing.map(m => `<li>${escapeHtml(m)}</li>`).join("")}</ul>`,
      badgeType: "err"
    });
    return;
  }

  const dup = await findPotentialDuplicateCustomer(firstName, lastName, phone, customerId);
  if (dup) {
    await showDuplicateCustomerDialog(dup);
    return;
  }

  const confirmed = await showDialog({
    title: t("confirmSaveEditTitle"),
    bodyHtml: `<p>${escapeHtml(t("confirmSaveEditBody", {
      clientName: `${firstName} ${lastName}`,
      detail: t("editProfile")
    }))}</p>`,
    badgeType: "warn",
    buttons: [
      { label: t("btnYesSaveChanges"), value: true, primary: true },
      { label: t("btnNoCancel"), value: false, primary: false }
    ]
  });
  if (!confirmed) return;

  const existing = await db.customers.get(customerId);
  if (!existing) return;
  const now = new Date().toISOString();

  await db.customers.put({
    ...existing,
    firstName,
    lastName,
    preferredName,
    phone,
    email,
    zipCode,
    address,
    photoUrl: modalClientPhotoDataUrl || "",
    updatedAt: now,
    syncStatus: "pending"
  });

  activeCustomerId = customerId;
  closeEditEntityModal();
  await updateQueueStatus();
  await renderArchiveDirectory();
  scheduleBackgroundSync(100);
}

async function startEditMeasurement(measurementId, isCustom = false) {
  let rec = isCustom
    ? await db.customMeasurements.get(measurementId)
    : await db.measurements.get(measurementId);

  if (!rec && !isCustom) {
    rec = await db.customMeasurements.get(measurementId);
    isCustom = Boolean(rec);
  }
  if (!rec) return;

  const cust = await db.customers.get(rec.customerId);
  const clientLabel = cust ? `${cust.firstName} ${cust.lastName}` : "";
  modalEditUnit = rec.unit || "in";

  if (isCustom) {
    const rows = Object.entries(rec.fields || {}).map(([name, value]) => ({ name, value }));
    const initialRows = [...rows, { name: "", value: "" }];

    openEditEntityModal({
      badgeText: t("editRecord"),
      title: `${garmentName("Custom")} — ${clientLabel}`,
      subtitle: `${t("lastEditedLabel")}: ${formatDateTime(rec.updatedAt || rec.createdAt)}`,
      bodyHtml: `
        <form id="modalEditCustomForm" onsubmit="saveModalCustomMeasurement(event, '${rec.id}')">
          <div class="floating-field" style="margin-bottom:14px;">
            <label for="modalCustomTitle">${escapeHtml(fieldLabel("Custom Title"))} *</label>
            <input type="text" id="modalCustomTitle" class="lux-input" value="${escapeHtml(rec.title || "")}" oninput="clearFieldHighlight(this)" />
          </div>
          <div class="custom-builder-toolbar">
            <div class="preset-chips">
              ${CUSTOM_PRESET_FIELDS.map(pf => `
                <button type="button" class="preset-chip" onclick="addPresetCustomField('${escapeHtml(pf)}', 'modalCustomRowsList')">
                  + ${escapeHtml(fieldLabel(pf))}
                </button>
              `).join("")}
            </div>
            <span class="sheet-count-pill tabular-nums" id="modalCustomFieldCounter"></span>
          </div>
          <div class="custom-rows-list" id="modalCustomRowsList" style="margin-bottom:20px;"></div>
          <div class="modal-actions">
            <button type="button" class="icon-btn" onclick="closeEditEntityModal()">${escapeHtml(t("btnNoCancel"))}</button>
            <button type="submit" class="btn-couture" style="padding:11px 22px; font-size:0.86rem;">${escapeHtml(t("btnYesSaveChanges"))}</button>
          </div>
        </form>
      `
    });

    initialRows.forEach(r => addCustomFieldRow(r.name, r.value, "modalCustomRowsList"));
    updateCustomFieldCounter("modalCustomRowsList", "modalCustomFieldCounter");
    return;
  }

  const fields = GARMENT_TEMPLATES[rec.garmentType] || Object.keys(rec.values || {});
  openEditEntityModal({
    badgeText: t("editRecord"),
    title: `${garmentName(rec.garmentType)} — ${clientLabel}`,
    subtitle: `${t("lastEditedLabel")}: ${formatDateTime(rec.updatedAt || rec.createdAt)}`,
    bodyHtml: `
      <form id="modalEditStandardForm" onsubmit="saveModalStandardMeasurement(event, '${rec.id}')">
        <div class="measure-grid" style="margin-bottom:20px;">
          ${fields.map((f, idx) => {
            const presetVal = rec.values?.[f] !== undefined ? rec.values[f] : "";
            const minVal = getMinThresholdForField(f, modalEditUnit);
            const displayField = fieldLabel(f);
            if (f === "Pant Style") {
              return `
                <div class="measure-cell" data-field="${escapeHtml(f)}">
                  <label for="mmf_${idx}">${escapeHtml(displayField)} *</label>
                  <select data-input="true" id="mmf_${idx}" class="lux-input" style="padding:8px 10px;" onchange="clearFieldHighlight(this)">
                    <option value="" ${presetVal === "" ? "selected" : ""}>— Select —</option>
                    <option value="Dress" ${presetVal === "Dress" ? "selected" : ""}>Dress</option>
                    <option value="Gore" ${presetVal === "Gore" ? "selected" : ""}>Gore</option>
                    <option value="Loose" ${presetVal === "Loose" ? "selected" : ""}>Loose</option>
                  </select>
                </div>
              `;
            }
            return `
              <div class="measure-cell" data-field="${escapeHtml(f)}">
                <label for="mmf_${idx}">${escapeHtml(displayField)} *</label>
                <div class="measure-input-row">
                  <input type="text" data-input="true" inputmode="decimal" id="mmf_${idx}" class="tabular-nums" value="${escapeHtml(presetVal)}" oninput="sanitizeDecimalInput(this)" />
                  <span class="unit-suffix">${modalEditUnit}</span>
                </div>
                <div class="measure-min-hint tabular-nums">
                  ${escapeHtml(typeof minVal === "number" ? t("minHint", { min: minVal, unit: modalEditUnit }) : t("reqFieldHint"))}
                </div>
              </div>
            `;
          }).join("")}
        </div>
        <div class="modal-actions">
          <button type="button" class="icon-btn" onclick="closeEditEntityModal()">${escapeHtml(t("btnNoCancel"))}</button>
          <button type="submit" class="btn-couture" style="padding:11px 22px; font-size:0.86rem;">${escapeHtml(t("btnYesSaveChanges"))}</button>
        </div>
      </form>
    `
  });
}

async function saveModalStandardMeasurement(e, measurementId) {
  e.preventDefault();
  const existing = await db.measurements.get(measurementId);
  if (!existing) return;
  const cust = await db.customers.get(existing.customerId);
  const clientLabel = cust ? `${cust.firstName} ${cust.lastName}` : "";

  const cells = Array.from(document.querySelectorAll("#modalEditStandardForm .measure-cell[data-field]"));
  const values = {};
  const missing = [];
  const cautions = [];

  for (const cell of cells) {
    const fieldName = cell.dataset.field;
    const inp = cell.querySelector("input[data-input='true'], select[data-input='true']");
    const rawStr = (inp ? inp.value : "").trim();
    if (!rawStr) {
      cell.classList.add("field-error");
      missing.push(`${garmentName(existing.garmentType)}: ${fieldLabel(fieldName)}`);
      continue;
    }
    if (fieldName === "Pant Style") {
      values[fieldName] = rawStr;
      continue;
    }
    const numVal = Number(rawStr);
    if (!Number.isFinite(numVal) || numVal <= 0) {
      cell.classList.add("field-error");
      missing.push(`${garmentName(existing.garmentType)}: ${fieldLabel(fieldName)}`);
      continue;
    }
    values[fieldName] = numVal;
    const minLimit = getMinThresholdForField(fieldName, modalEditUnit);
    if (typeof minLimit === "number" && numVal < minLimit) {
      cell.classList.add("field-caution");
      cautions.push({
        fieldName: fieldLabel(fieldName),
        entered: `${numVal} ${modalEditUnit}`,
        minRecommended: `${minLimit} ${modalEditUnit}`
      });
    }
  }

  if (missing.length > 0) {
    await showDialog({
      title: t("missingFieldsTitle"),
      bodyHtml: `<ul>${missing.map(m => `<li>${escapeHtml(m)}</li>`).join("")}</ul>`,
      badgeType: "err"
    });
    return;
  }

  if (cautions.length > 0) {
    const okCaution = await showDialog({
      title: t("cautionTitle"),
      bodyHtml: `<p>${escapeHtml(t("cautionBody"))}</p><ul>${cautions.map(c => `<li>${escapeHtml(t("cautionItem", { field: c.fieldName, entered: c.entered, minVal: c.minRecommended }))}</li>`).join("")}</ul>`,
      badgeType: "warn",
      buttons: [
        { label: t("btnConfirmSave"), value: true, primary: true },
        { label: t("btnNoCancel"), value: false, primary: false }
      ]
    });
    if (!okCaution) return;
  }

  const confirmed = await showDialog({
    title: t("confirmSaveEditTitle"),
    bodyHtml: `<p>${escapeHtml(t("confirmSaveEditBody", {
      clientName: clientLabel,
      detail: garmentName(existing.garmentType)
    }))}</p>`,
    badgeType: "warn",
    buttons: [
      { label: t("btnYesSaveChanges"), value: true, primary: true },
      { label: t("btnNoCancel"), value: false, primary: false }
    ]
  });
  if (!confirmed) return;

  const now = new Date().toISOString();
  await db.transaction("rw", db.measurements, db.customers, async () => {
    await db.measurements.put({
      ...existing,
      unit: modalEditUnit,
      values,
      updatedAt: now,
      syncStatus: "pending"
    });
    if (cust) {
      await db.customers.put({ ...cust, updatedAt: now, syncStatus: "pending" });
    }
  });

  activeCustomerId = existing.customerId;
  closeEditEntityModal();
  await updateQueueStatus();
  await renderArchiveDirectory();
  scheduleBackgroundSync(100);
}

async function saveModalCustomMeasurement(e, customId) {
  e.preventDefault();
  const existing = await db.customMeasurements.get(customId);
  if (!existing) return;
  const cust = await db.customers.get(existing.customerId);
  const clientLabel = cust ? `${cust.firstName} ${cust.lastName}` : "";

  const titleEl = document.getElementById("modalCustomTitle");
  const title = (titleEl?.value || "").trim();
  const missing = [];
  if (!title) {
    titleEl?.classList.add("field-error");
    missing.push(`${t("garmentCustom")}: ${fieldLabel("Custom Title")}`);
  }

  const rowEls = Array.from(document.querySelectorAll("#modalCustomRowsList .custom-row"));
  const nonEmptyRows = rowEls.filter(r => {
    const n = (r.querySelector(".custom-field-name")?.value || "").trim();
    const v = (r.querySelector(".custom-field-value")?.value || "").trim();
    return n.length > 0 || v.length > 0;
  });

  if (nonEmptyRows.length === 0) {
    missing.push(`${t("garmentCustom")}: ${t("btnAddCustomField")}`);
  }

  const fields = {};
  const seenKeys = new Set();
  for (let i = 0; i < nonEmptyRows.length; i++) {
    const r = nonEmptyRows[i];
    const n = (r.querySelector(".custom-field-name")?.value || "").trim();
    const v = (r.querySelector(".custom-field-value")?.value || "").trim();
    if (!n || !v || Number.isNaN(Number(v)) || Number(v) <= 0) {
      r.classList.add("field-error");
      missing.push(`${t("garmentCustom")} #${i + 1}`);
      continue;
    }
    const normKey = normalizeCustomFieldKey(n);
    if (seenKeys.has(normKey)) {
      r.classList.add("field-error");
      await showDialog({
        title: t("duplicateFieldTitle"),
        bodyHtml: `<p>${escapeHtml(t("duplicateFieldBody", { field: n }))}</p>`,
        badgeType: "err"
      });
      return;
    }
    seenKeys.add(normKey);
    fields[n] = Number(v);
  }

  if (missing.length > 0) {
    await showDialog({
      title: t("missingFieldsTitle"),
      bodyHtml: `<ul>${missing.map(m => `<li>${escapeHtml(m)}</li>`).join("")}</ul>`,
      badgeType: "err"
    });
    return;
  }

  const confirmed = await showDialog({
    title: t("confirmSaveEditTitle"),
    bodyHtml: `<p>${escapeHtml(t("confirmSaveEditBody", {
      clientName: clientLabel,
      detail: title || garmentName("Custom")
    }))}</p>`,
    badgeType: "warn",
    buttons: [
      { label: t("btnYesSaveChanges"), value: true, primary: true },
      { label: t("btnNoCancel"), value: false, primary: false }
    ]
  });
  if (!confirmed) return;

  const now = new Date().toISOString();
  await db.transaction("rw", db.customMeasurements, db.customers, async () => {
    await db.customMeasurements.put({
      ...existing,
      title,
      fields,
      updatedAt: now,
      syncStatus: "pending"
    });
    if (cust) {
      await db.customers.put({ ...cust, updatedAt: now, syncStatus: "pending" });
    }
  });

  activeCustomerId = existing.customerId;
  closeEditEntityModal();
  await updateQueueStatus();
  await renderArchiveDirectory();
  scheduleBackgroundSync(100);
}

async function startQuickAddGarment(customerId, garmentType) {
  const cust = await db.customers.get(customerId);
  if (!cust) return;
  if (garmentType !== "Custom") {
    const existingForType = await db.measurements
      .where("customerId").equals(customerId)
      .filter(m => m.garmentType === garmentType)
      .first();
    if (existingForType) {
      await startEditMeasurement(existingForType.id, false);
      return;
    }
  }
  await openNewEntry({ prefillCustomer: cust, forcedGarment: garmentType });
}

async function deleteCustomer(customerId) {
  const cust = await db.customers.get(customerId);
  const labelText = cust ? `${cust.firstName} ${cust.lastName}` : "";

  const confirmed = await showDialog({
    title: t("deleteCustomer"),
    bodyHtml: `<p>${escapeHtml(labelText)}</p>`,
    badgeType: "warn",
    buttons: [
      { label: t("deleteCustomer"), value: true, primary: true },
      { label: t("btnNoCancel"), value: false, primary: false }
    ]
  });
  if (!confirmed) return;

  const now = new Date().toISOString();
  await db.transaction("rw", db.customers, db.measurements, db.customMeasurements, db.customerLinks, async () => {
    if (cust) {
      await db.customers.put({ ...cust, deletedAt: now, updatedAt: now, syncStatus: "pending" });
    }
    await db.measurements.where("customerId").equals(customerId).delete();
    await db.customMeasurements.where("customerId").equals(customerId).delete();

    const links = await db.customerLinks.toArray();
    for (const l of links) {
      if (l.customerAId === customerId || l.customerBId === customerId) {
        await db.customerLinks.put({ ...l, deletedAt: now, updatedAt: now, syncStatus: "pending" });
      }
    }
  });

  if (activeCustomerId === customerId) activeCustomerId = null;
  await updateQueueStatus();
  await renderArchiveDirectory();
  await refreshHubStats();
  scheduleBackgroundSync(100);
}

// ================= CLOUD SYNC (SUPABASE) =================
function updateNetIndicator() {
  const dot = document.getElementById("netDot");
  const text = document.getElementById("netText");
  if (!dot || !text) return;
  if (navigator.onLine) {
    dot.className = "status-dot online";
    text.textContent = t("online");
  } else {
    dot.className = "status-dot offline";
    text.textContent = t("offline");
  }
}

async function updateQueueStatus() {
  const qEl = document.getElementById("queueText");
  if (!qEl) return;

  const pendingCustomers = await db.customers.where("syncStatus").equals("pending").count();
  const pendingMeasurements = await db.measurements.where("syncStatus").equals("pending").count();
  const pendingCustom = await db.customMeasurements.where("syncStatus").equals("pending").count();
  const pendingUsers = await db.users.where("syncStatus").equals("pending").count();
  const pendingLinks = await db.customerLinks.where("syncStatus").equals("pending").count();
  const totalPending = pendingCustomers + pendingMeasurements + pendingCustom + pendingUsers + pendingLinks;

  if (!supabaseClient) {
    qEl.textContent = totalPending > 0 ? t("queued", { n: totalPending }) : t("localOnly");
    return;
  }
  if (isSyncing) {
    qEl.textContent = t("syncing");
  } else if (lastSyncError) {
    qEl.textContent = t("syncError");
  } else if (totalPending > 0) {
    qEl.textContent = t("queued", { n: totalPending });
  } else {
    qEl.textContent = t("synced");
  }
}

async function pullUsersFromCloud() {
  if (!supabaseClient || !navigator.onLine) return;
  const { data: cloudUsers, error } = await supabaseClient.from("boutique_users").select("*");
  if (error || !Array.isArray(cloudUsers)) return;

  for (const cu of cloudUsers) {
    const local = await db.users.get(cu.id);
    if (local && local.syncStatus === "pending") {
      if (new Date(local.updatedAt || 0) >= new Date(cu.updated_at || 0)) continue;
    }
    await db.users.put({
      id: cu.id,
      email: normalizeIdentifier(cu.email),
      displayName: cu.display_name || "",
      avatarUrl: cu.avatar_url || "",
      passwordHash: cu.password_hash || "",
      passwordSalt: cu.password_salt || "",
      deletedAt: cu.deleted_at || null,
      updatedAt: cu.updated_at || new Date().toISOString(),
      syncStatus: "synced"
    });
  }
}

async function syncNow(showAlertWhenDone = false) {
  updateNetIndicator();
  if (!supabaseClient || !navigator.onLine || isSyncing) {
    await updateQueueStatus();
    return;
  }

  isSyncing = true;
  lastSyncError = "";
  await updateQueueStatus();

  try {
    // 1. Push pending users
    const pendingUsers = await db.users.where("syncStatus").equals("pending").toArray();
    for (const u of pendingUsers) {
      const { error } = await supabaseClient.from("boutique_users").upsert({
        id: u.id,
        email: normalizeIdentifier(u.email),
        display_name: u.displayName || "",
        avatar_url: u.avatarUrl || "",
        password_hash: u.passwordHash,
        password_salt: u.passwordSalt,
        deleted_at: u.deletedAt || null,
        updated_at: u.updatedAt || new Date().toISOString()
      });
      if (error) throw error;
      if (u.deletedAt) {
        await db.users.delete(u.id);
      } else {
        await db.users.put({ ...u, syncStatus: "synced" });
      }
    }

    // 2. Push pending customers
    const pendingCusts = await db.customers.where("syncStatus").equals("pending").toArray();
    for (const c of pendingCusts) {
      const { error } = await supabaseClient.from("customers").upsert({
        id: c.id,
        first_name: c.firstName,
        last_name: c.lastName,
        preferred_name: c.preferredName || "",
        phone: c.phone,
        email: c.email || "",
        address: c.address || "",
        zip_code: c.zipCode || "",
        photo_url: c.photoUrl || "",
        created_at: c.createdAt,
        updated_at: c.updatedAt,
        deleted_at: c.deletedAt || null
      });
      if (error) throw error;
      await db.customers.put({ ...c, syncStatus: "synced" });
    }

    // 3. Push pending standard measurements
    const pendingMeas = await db.measurements.where("syncStatus").equals("pending").toArray();
    for (const m of pendingMeas) {
      const { error } = await supabaseClient.from("measurements").upsert({
        id: m.id,
        customer_id: m.customerId,
        garment_type: m.garmentType,
        record_key: m.recordKey || `${m.customerId}:${m.garmentType}`,
        unit: m.unit || "in",
        values: m.values || {},
        created_at: m.createdAt,
        updated_at: m.updatedAt || m.createdAt
      });
      if (error) throw error;
      await db.measurements.put({ ...m, syncStatus: "synced" });
    }

    // 4. Push pending custom measurements
    const pendingCustom = await db.customMeasurements.where("syncStatus").equals("pending").toArray();
    for (const cm of pendingCustom) {
      const { error } = await supabaseClient.from("custom_measurements").upsert({
        id: cm.id,
        customer_id: cm.customerId,
        title: cm.title || "",
        unit: cm.unit || "in",
        fields: cm.fields || {},
        created_at: cm.createdAt,
        updated_at: cm.updatedAt || cm.createdAt
      });
      if (error) throw error;
      await db.customMeasurements.put({ ...cm, syncStatus: "synced" });
    }

    // 5. Push pending customer family links
    const pendingLinks = await db.customerLinks.where("syncStatus").equals("pending").toArray();
    for (const lnk of pendingLinks) {
      const { error } = await supabaseClient.from("customer_links").upsert({
        id: lnk.id,
        customer_a_id: lnk.customerAId,
        relation_a_to_b: lnk.relationAToB || "Relative",
        customer_b_id: lnk.customerBId,
        relation_b_to_a: lnk.relationBToA || "Relative",
        updated_at: lnk.updatedAt || new Date().toISOString(),
        deleted_at: lnk.deletedAt || null
      });
      if (error) throw error;
      await db.customerLinks.put({ ...lnk, syncStatus: "synced" });
    }

    // 6. Pull latest cloud updates
    await pullUsersFromCloud();

    const { data: cloudCusts, error: cErr } = await supabaseClient.from("customers").select("*");
    if (cErr) throw cErr;
    for (const cc of (cloudCusts || [])) {
      const local = await db.customers.get(cc.id);
      if (local && local.syncStatus === "pending") {
        if (new Date(local.updatedAt || 0) >= new Date(cc.updated_at || 0)) continue;
      }
      await db.customers.put({
        id: cc.id,
        firstName: cc.first_name,
        lastName: cc.last_name,
        preferredName: cc.preferred_name || "",
        phone: cc.phone,
        email: cc.email || "",
        address: cc.address || "",
        zipCode: cc.zip_code || "",
        photoUrl: cc.photo_url || "",
        createdAt: cc.created_at,
        updatedAt: cc.updated_at,
        deletedAt: cc.deleted_at || null,
        syncStatus: "synced"
      });
    }

    const { data: cloudMeas, error: mErr } = await supabaseClient.from("measurements").select("*");
    if (mErr) throw mErr;
    for (const cm of (cloudMeas || [])) {
      const local = await db.measurements.get(cm.id);
      if (local && local.syncStatus === "pending") continue;
      await db.measurements.put({
        id: cm.id,
        customerId: cm.customer_id,
        garmentType: cm.garment_type,
        recordKey: cm.record_key || `${cm.customer_id}:${cm.garment_type}`,
        unit: cm.unit || "in",
        values: cm.values || {},
        createdAt: cm.created_at,
        updatedAt: cm.updated_at || cm.created_at,
        syncStatus: "synced"
      });
    }

    const { data: cloudCustom, error: cmErr } = await supabaseClient.from("custom_measurements").select("*");
    if (cmErr) throw cmErr;
    for (const ccm of (cloudCustom || [])) {
      const local = await db.customMeasurements.get(ccm.id);
      if (local && local.syncStatus === "pending") continue;
      await db.customMeasurements.put({
        id: ccm.id,
        customerId: ccm.customer_id,
        title: ccm.title || "",
        unit: ccm.unit || "in",
        fields: ccm.fields || {},
        createdAt: ccm.created_at,
        updatedAt: ccm.updated_at || ccm.created_at,
        syncStatus: "synced"
      });
    }

    const { data: cloudLinks, error: lErr } = await supabaseClient.from("customer_links").select("*");
    if (lErr) throw lErr;
    for (const cl of (cloudLinks || [])) {
      const local = await db.customerLinks.get(cl.id);
      if (local && local.syncStatus === "pending") {
        if (new Date(local.updatedAt || 0) >= new Date(cl.updated_at || 0)) continue;
      }
      await db.customerLinks.put({
        id: cl.id,
        customerAId: cl.customer_a_id,
        relationAToB: cl.relation_a_to_b || "Relative",
        customerBId: cl.customer_b_id,
        relationBToA: cl.relation_b_to_a || "Relative",
        updatedAt: cl.updated_at || new Date().toISOString(),
        deletedAt: cl.deleted_at || null,
        syncStatus: "synced"
      });
    }

    localStorage.setItem(LAST_SYNC_STORAGE_KEY, new Date().toISOString());

    if (activeUser) {
      const refreshedUser = await db.users.get(activeUser.id);
      if (refreshedUser && refreshedUser.deletedAt) {
        lockPortal();
      } else if (refreshedUser) {
        activeUser = {
          id: refreshedUser.id,
          email: refreshedUser.email,
          displayName: refreshedUser.displayName,
          avatarUrl: refreshedUser.avatarUrl || ""
        };
        renderHeaderProfile();
      }
    }

    if (document.getElementById("hubView")?.classList.contains("active")) {
      await refreshHubStats();
    }
    if (document.getElementById("archiveView")?.classList.contains("active")) {
      await renderArchiveDirectory();
    }
    if (showAlertWhenDone) {
      await showDialog({
        title: t("synced"),
        bodyHtml: `<p>${escapeHtml(t("synced"))} — ${escapeHtml(formatDateTime(new Date().toISOString()))}</p>`,
        badgeType: "ok"
      });
    }
  } catch (err) {
    lastSyncError = err.message || "Sync failed";
    if (showAlertWhenDone) {
      await showDialog({
        title: t("syncError"),
        bodyHtml: `<p>${escapeHtml(lastSyncError)}</p>`,
        badgeType: "err"
      });
    }
  } finally {
    isSyncing = false;
    await updateQueueStatus();
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeJsSingle(str) {
  return String(str ?? "").replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

window.addEventListener("online", () => {
  updateNetIndicator();
  syncNow(false);
});
window.addEventListener("offline", updateNetIndicator);

(async function initApp() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  setupProfileMenuListeners();
  applyLanguage();
  updateNetIndicator();
  await updateQueueStatus();
  applyRememberedAutofillOnLoad();
  setAuthMode("signin");
  if (window.history && window.history.replaceState) {
    window.history.replaceState({ viewId: "loginView" }, "", "#loginView");
  }
  await switchView("loginView", { fromPopstate: true });
  startBackgroundSyncLoop();
  triggerImmediateSync();
})();