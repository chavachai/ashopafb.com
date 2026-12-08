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
    // passkey: sign-in with Face ID / fingerprint (Supabase Auth beta, supabase-js 2.105+)
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY.trim(), { auth: { experimental: { passkey: true } } })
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

// ================= STRICTLY INDEPENDENT TRANSLATIONS =================
// tx("English") is defined by i18n-phrases.js (Telugu phrasebook); plain passthrough until it loads.
if (typeof window.tx !== "function") window.tx = (s) => s;

const I18N = {
  en: {
    brandName: "Aaswani Fashion Boutique",
    tagline: "Client measurements",
    navHub: "Home",
    navNew: "Add client",
    navArchive: "Client records",
    navBilling: "Billing",
    syncNow: "Sync Now",
    online: "Online",
    offline: "Offline",
    // The header badge is about this app's own data (clients, measurements) in the cloud database,
    // not Zoho: Zoho has its own status under My profile → Zoho status.
    synced: "Saved to cloud",
    syncing: "Saving to cloud…",
    syncError: "Cloud save problem",
    localOnly: "Saved on this device",
    queued: "{n} waiting to save",
    kickerTailoring: "Tailoring & fittings",
    quote: "“Every silhouette begins with an exact measure.”",
    hubTitle: "Client measurements",
    hubSubtitle: "",
    statClients: "Clients",
    statFittings: "Measurement sheets",
    filterAll: "All",
    filterMeasured: "Measured",
    sortLabel: "Sort",
    sortRecent: "Recently updated",
    sortNameAZ: "Name A–Z",
    sortNameZA: "Name Z–A",
    sortNewest: "Newest clients",
    sortOldest: "Oldest clients",
    filterUnmeasured: "Not measured yet",
    createEyebrow: "New entry",
    newFittingCardTitle: "Add client",
    newFittingCardDesc: "Add a client and record their measurements.",
    openSheetLink: "Start",
    archiveEyebrow: "Saved clients",
    archiveCardTitle: "Client records",
    archiveCardDesc: "Find a client, check their measurements and update details.",
    browseBookLink: "Open records",
    recentClientsTitle: "Recently updated",
    btnViewAll: "View all →",
    noClientsYet: "No clients yet. Tap Add client to add your first client.",
    formSubheading: "Save the client's details, then add their measurements.",
    btnBackHub: "← Back",
    btnBackToClient: "← Back",
    draftTitle: "Continue where you left off?",
    draftBody: "This fitting wasn't saved. You can pick up where you stopped, or start a new one.",
    draftLastChanged: "Last changed {when}",
    draftContinue: "Continue",
    draftStartFresh: "Start fresh",
    draftUnnamedClient: "New client (no name yet)",
    draftClientDetailsOnly: "Client details only — no measurements yet",
    phoneCountryLabel: "Country code",
    phoneSearchCountry: "Search country or code",
    phoneOtherCountries: "Other countries",
    phoneOtherCountry: "Other country",
    phoneNoCountry: "No match",
    phoneOtherShort: "Intl",
    phoneInvalidTitle: "Check the phone number",
    phoneInvalidLength: "{country} numbers have {n} digits after {code}. This one has {got}.",
    phoneInvalidStart: "{country} mobile numbers start with {starts}.",
    phoneInvalidOther: "International numbers have {n} digits including the country code.",
    emailInvalidTitle: "Check the email address",
    emailInvalidBody: "Enter a valid email address (for example, client@example.com), or leave it empty.",
    phoneOtherHint: "Full number with country code",
    pinLooking: "Looking up PIN…",
    pinNotFound: "PIN not found — please check it",
    suggestFromPin: "Areas in PIN {pin}",
    suggestSavedAddresses: "Saved addresses",
    suggestSavedClients: "{n} saved",
    addMeasurementTitle: "Add measurements",
    addMeasurementSub: "For {name}. Choose a garment and enter the measurements.",
    stepChooseGarment: "Choose a garment",
    btnSaveMeasurements: "Save measurements",
    stepClient: "1 · Client details",
    clientPhotoTitle: "Photo",
    btnChooseClientPhoto: "Add or change photo",
    btnRemoveClientPhoto: "Remove",
    lblFirstName: "First name *",
    phFirstName: "Ananya",
    lblLastName: "Last name *",
    phLastName: "Sharma",
    lblPhone: "Phone number *",
    lblPreferredName: "Nickname (optional)",
    phPreferredName: "e.g., Jyoti (Nirmala's daughter)",
    lblEmail: "Email",
    phEmail: "client@example.com",
    lblAddress: "Street address",
    phAddress: "House no., street — pick area from list",
    lblZipCode: "PIN code",
    phZipCode: "500001",
    lblCity: "City",
    phCity: "From the PIN code, or type to pick",
    lblState: "State",
    phState: "From the PIN code, or type to pick",
    lblLastEdited: "Last updated",
    recordedOnSave: "Added when saved",
    familyLinkTitle: "Family link (optional)",
    linkingToExistingLabel: "Adding a family member for",
    btnClearLink: "Remove link",
    lblLinkCustomer: "Link to an existing client",
    btnAddFamilyLink: "+ Add another family member",
    familyWillUnlink: "Will be unlinked when you save",
    btnRemoveFamilyLink: "Remove this family member",
    noneOption: "— None —",
    lblRelation: "This client is their…",
    phRelation: "e.g., Mother",
    lblCopyFamilyContact: "Copy last name, phone, address and PIN code from this relative",
    missingRelationError: "Relationship (how this client is related to the linked client)",
    linkedMembersTitle: "Family members",
    noLinkedMembers: "No family members linked yet.",
    btnAddRelative: "+ Add family member",
    btnLinkExistingRelative: "+ Link existing client",
    btnUnlink: "Unlink",
    confirmUnlinkTitle: "Remove family link?",
    confirmUnlinkBody: "Remove the link between {a} and {b}? Both client records stay as they are.",
    linkExistingDialogTitle: "Link an existing client",
    linkExistingDialogBody: "Choose a client and how they're related to {client}.",
    btnSaveLink: "Link clients",
    stepGarment: "2 · Measurements",
    garmentFrock: "Frock",
    descFrock: "19 measurements",
    garmentBlouse: "Blouse",
    descBlouse: "18 measurements",
    garmentDress: "Dress",
    descDress: "14 measurements",
    garmentPant: "Pant",
    descPant: "5 measurements",
    garmentLehanga: "Lehenga",
    descLehanga: "24 measurements",
    garmentTops: "Tops",
    descTops: "5 measurements",
    garmentCustom: "Custom",
    descCustom: "Your own fields, e.g., Full Length or Front Neck Depth",
    badgeOnePerClient: "Add",
    badgeAlreadySaved: "Saved · Edit",
    badgeCustomSheet: "Add",
    badgeReadyInSheet: "Added · Edit",
    btnCancel: "Cancel",
    btnSaveRecord: "Save client",
    btnSaveClientOnly: "Save client",
    measurementsLockedNote: "Save the client above to add measurements.",
    clientSavedTitle: "{name} is saved",
    clientSavedSub: "Add their measurements below — or tap Done for now at the bottom and add them later from Client records.",
    btnDoneForNow: "Done for now",
    btnDone: "Done",
    btnDownloadProfile: "Download profile",
    pdfMaking: "Making PDF…",
    pdfSaved: "Profile PDF saved to your downloads.",
    pdfFailed: "Couldn't make the PDF. Please try again.",
    pdfMade: "Made {when}",
    pdfPage: "Page {i} of {n}",
    garmentSavedToast: "{garment} saved.",
    garmentNotesLabel: "Notes for this garment",
    lblGender: "Gender",
    dupExactTitle: "This client already exists",
    dupExactBody: "A client with the same name and phone number is already saved:",
    dupNameTitle: "A client with this name already exists",
    dupNameBody: "Is this the same person? If so, open the saved client instead of creating a second record.",
    dupContactTitlePhone: "This phone number belongs to {name}",
    dupContactTitleEmail: "This email belongs to {name}",
    dupContactTitleBoth: "This phone number and email belong to {name}",
    dupContactBody: "Family members often share a phone or email. Is the new client related to {name}, or was it typed by mistake?",
    dupContactBodyEdit: "Another client, {name}, has the same phone number or email. Save anyway, or go back and check it?",
    btnDifferentPersonSave: "Different person — save",
    btnLinkFamily: "Link as family member",
    btnNotRelatedSave: "Not related — save anyway",
    btnGoBackFix: "Go back and check",
    relationAskTitle: "How are they related to {name}?",
    relationAskBody: "{newName} is {name}'s…",
    newClientLabel: "The new client",
    relMother: "Mother",
    relFather: "Father",
    relWife: "Wife",
    relHusband: "Husband",
    relDaughter: "Daughter",
    relSon: "Son",
    relSister: "Sister",
    relBrother: "Brother",
    relRelative: "Other relative",
    deleteAcctTitle: "Delete your account",
    deleteAcctBadge: "Delete account",
    deleteAcctOffline: "Deleting an account needs an internet connection. Connect and try again.",
    deleteAcctOwner: "The owner account can't be deleted — the boutique would have no one to approve staff. To hand the boutique over, ask your developer to change the owner email in Supabase first.",
    deleteAcctPending: "{n} change(s) on this device haven't uploaded yet. Wait until the sync status shows everything is synced, then try again — otherwise they would be lost.",
    deleteAcctWhat: "This permanently deletes your staff account:",
    deleteAcctPoint1: "Your email and password stop working, and you're signed out on every device.",
    deleteAcctPoint2: "Your staff access is removed. Signing up again would need the owner's approval.",
    deleteAcctPoint3: "Client records stay with the boutique. This device's copy is cleared; it's all safe in the cloud.",
    deleteAcctTypeEmail: "Type {email} to confirm",
    deleteAcctConfirmBtn: "Delete my account",
    deleteAcctWorking: "Deleting…",
    deleteAcctFailed: "Couldn't delete the account. Please check your connection and try again.",
    deleteAcctSetup: "Account deletion needs a one-off database update: run supabase/06-delete-my-account.sql in Supabase.",
    deleteAcctDoneTitle: "Account deleted",
    deleteAcctDoneBody: "Your account has been deleted and you've been signed out. Client records are safe with the boutique.",
    genderNone: "Not specified",
    genderFemale: "Female",
    genderMale: "Male",
    genderOther: "Other",
    lblAge: "Age",
    phAge: "e.g., 28",
    ageInvalid: "Age should be a number between 1 and 120",
    ageYears: "{n} yrs",
    measuredCount: "{n} of {total} measured",
    measuredCountCustom: "{n} measurements",
    statGarmentsLabel: "garment records",
    statGarmentOne: "Garment",
    statGarmentMany: "Garments",
    statUpdated: "Details updated",
    noGarmentsYet: "No garments yet",
    clientProfileBadge: "Client profile",
    viewFullProfile: "View full profile",
    viewProfileAria: "View full profile of {name}",
    viewingGarmentTitle: "Viewing {garment} measurements for {name}",
    clientSinceLabel: "Client since",
    btnClose: "Close",
    btnBackToProfile: "Back to profile",
    btnOpenClient: "Open client",
    statLastFitting: "Last measured",
    garmentsHeading: "Garments",
    addGarmentLabel: "Add garment",
    backToClients: "Clients",
    lblClientNotes: "Client notes",
    phClientNotes: "Overall requirements and reminders, e.g. prefers a loose fit, always wants lining, deliver before the 15th.",
    clientNotesHint: "Reminders that apply to all of this client's garments. Notes for one garment stay with that garment.",
    btnAddClientNotes: "+ Add client notes",
    btnEditNotes: "Edit notes",
    clientNotesEditorTitle: "Client notes — {name}",
    btnShareCard: "Share card",
    placardTitle: "Measurement card",
    placardSub: "Send measurement cards to your tailors. Each card shows one garment's measurements and when they were taken.",
    placardShowName: "Show client name on the card",
    btnShareImage: "Share…",
    btnCopyImage: "Copy image",
    btnDownloadImage: "Download",
    btnWhatsAppText: "Send the measurements as text instead",
    btnSendWhatsApp: "Send on WhatsApp",
    placardStyle: "Card style",
    placardStyleList: "List",
    placardStyleDiagram: "Diagram",
    diagramFront: "FRONT",
    diagramSleeve: "SLEEVE",
    btnViewDiagram: "View diagram",
    diagramViewTitle: "{garment} diagram",
    diagramBack: "BACK",
    btnSendCards: "Send…",
    btnShareCards: "Share cards",
    secBody: "Body",
    secSleeves: "Sleeves",
    secOther: "Other measurements",
    secPantLengths: "Pant lengths",
    secPantRounds: "Waist & rounds",
    secLehenga: "Lehenga",
    secTopLengths: "Other top lengths",
    garmentAll: "All measurements",
    garmentKurta: "Kurta (M)",
    garmentPancha: "Pancha / Pant (M)",
    garmentCropTop: "Crop Top",
    secFrontDot: "Front Dot Shape",
    descAll: "Every measurement in one sheet",
    descCount: "{n} measurements",
    btnTrashGarment: "Delete",
    phPickClient: "Search name, nickname or phone",
    pickClientPrompt: "Choose a client…",
    pickNoMatch: "No client matches that search.",
    pickClientRequired: "Choose the client to link first.",
    trashGarmentTitle: "Delete {garment} measurements?",
    trashGarmentBody: "They'll be removed from {name}'s profile on every device. You can undo right after deleting.",
    trashedToast: "{garment} measurements deleted.",
    btnUndo: "Undo",
    restoredToast: "{garment} measurements restored.",
    btnShareOther: "Share to another app",
    placardTitleMulti: "Measurement cards",
    placardChooseGarments: "Garments to send",
    placardCountLabel: "· {n} cards",
    placardNeedOne: "Choose at least one garment above.",
    placardCopyOneOnly: "Copy works for one card at a time. Use Send or Download for several.",
    placardHintShareMulti: "Sends {n} cards: choose WhatsApp in the menu, then the worker or group.",
    placardHintDownloadMulti: "Saves {n} cards and opens WhatsApp Web: attach them in the chat (📎).",
    placardSharedMulti: "{n} cards shared.",
    placardDownloadedMulti: "{n} cards saved. If only one appears, click the download icon in the address bar and choose “Always allow” for multiple downloads.",
    placardHintShare: "Choose WhatsApp in the menu, then the worker or group.",
    placardHintCopy: "Copies this card and opens WhatsApp Web: open the chat and paste (Ctrl+V).",
    placardHintDownload: "Saves this card as a picture: attach it in WhatsApp from your downloads.",
    placardCopiedWeb: "Card copied. In WhatsApp Web, open the chat and paste it (Ctrl+V).",
    placardHintCopyApp: "Copies this card and opens WhatsApp: open the chat, tap the message box and choose Paste.",
    placardHintCopyAppMulti: "Copies the {n} cards one at a time and opens WhatsApp: paste each one into the chat.",
    placardCopiedApp: "Card copied. In WhatsApp, open the chat, tap the message box and choose Paste.",
    placardCopiedAppStep: "Card {i} of {n} copied. In WhatsApp, open the chat and paste it, then come back here for the next card.",
    btnCopyNextCard: "Copy next card ({i} of {n})",
    placardCopied: "Card copied — paste it into a WhatsApp chat.",
    placardCopyFailed: "Copying images isn't available here. Use Download, then attach it in WhatsApp.",
    placardDownloaded: "Card saved. Attach it in WhatsApp from your downloads.",
    placardShared: "Card shared.",
    placardUpdated: "Measured / updated",
    placardCreated: "Card made",
    placardClient: "Client",
    btnAddFamilyShort: "+ Add",
    familyChooserTitle: "Add a family member for {name}",
    familyChoiceNewTitle: "New person",
    familyChoiceNewDesc: "Not saved yet. Add their details and link them.",
    familyChoiceLinkTitle: "Existing client",
    familyChoiceLinkDesc: "Already saved in your records. Pick them and set the relation.",
    chipAddNew: "Add measurements",
    garmentNotesPh: "e.g., padded, princess cut, keep 1 inch margin",
    recordNotesLabel: "Notes",
    emailUpdateTitle: "Update the client's email?",
    emailUpdateBody: "With these measurements the client gave {newEmail}. Their profile has {oldEmail}.",
    btnUseNewEmail: "Use {newEmail}",
    btnKeepOldEmail: "Keep {oldEmail}",
    btnSavePopupRecord: "Save",
    archiveHeading: "Client records",
    archiveSub: "Search by name, nickname or phone number.",
    btnNewClient: "+ New client",
    phSearch: "Search by name, nickname or phone",
    archiveCountLabel: "{n} clients",
    noMatchingClients: "No clients match your search.",
    noClientSelected: "No client selected.",
    selectClientPrompt: "Choose a client to see their details and measurements.",
    noFittingsForClient: "No measurements recorded for this client yet.",
    noMeasurementValues: "No values entered",
    editRecord: "Edit",
    editProfile: "Edit details",
    deleteCustomer: "Delete client",
    lastEditedLabel: "Last updated",
    profileLastEditedLabel: "Details updated",
    preferredLabel: "Nickname",
    sheetSub: "Fill in what you have measured. Unusually small values will be flagged.",
    sheetMeasureCount: "{n} measurements",
    sheetFilledOf: "{filled} of {total} filled",
    customSheetSub: "Add your own measurement names and values.",
    customFieldCount: "{n} custom fields",
    phCustomFieldName: "Name (e.g., Full Length)",
    phCustomFieldValue: "Value (e.g., 42 or 8.5)",
    btnRemoveRow: "Remove",
    duplicateFieldTitle: "Field already added",
    duplicateFieldBody: "\"{field}\" is already in this record. Please use a different name.",
    exitCustomTitle: "Leave without saving?",
    exitCustomBody: "You have unsaved changes to this custom record. Leave anyway?",
    btnYesExit: "Leave",
    btnNoStay: "Keep editing",
    confirmSaveEditTitle: "Save changes?",
    confirmSaveEditBody: "Save your changes to {clientName} ({detail})?",
    btnYesSaveChanges: "Save Changes",
    btnNoCancel: "Cancel",
    minHint: "Min: {min} {unit}",
    reqFieldHint: "Optional",
    missingFieldsTitle: "Can't save yet. Please fix these fields:",
    cautionTitle: "Please double-check these values:",
    cautionBody: "They look smaller than usual. Check them, or choose Save anyway.",
    cautionItem: "{field}: {entered} (usually at least {minVal})",
    btnConfirmSave: "Save anyway",
    savedSmallValues: "Saved. Please double-check, these look small: {list}",
    emptyMeasurementsTitle: "Some fields are empty",
    emptyMeasurementsBody: "{summary}. You can fill them in later. Save now?",
    emptyNoGarmentStaged: "No measurements added yet",
    emptyFieldsCountLabel: "{n} measurement field(s) left empty",
    btnConfirmEmptySave: "Save anyway",
    btnOpenExisting: "Open existing client",
    switchedToEdit: "{garment} measurements already exist for this client (last updated {stamp}), so we've opened them for editing.",
    savedDialogTitle: "Saved",
    savedDialogBody: "{garment} measurements saved for {client}. Add another garment, or view their profile?",
    addMorePrompt: "Add another ({available}):",
    btnGoToArchive: "View client profile",
    btnOk: "OK",
    dialogInfoBadge: "Info",
    dialogErrorBadge: "Something went wrong",
    dialogWarnBadge: "Please check",
    dialogOkBadge: "Saved",
    fields: {
      "Full Length": "Full Length",
      "Waist Belt Width": "Waist Belt Width",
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
      "Pant Style": "Pant Style (Dress / Gare / Loose)",
      "3/4 Length": "3/4 Length",
      "Short Length": "Short Length",
      "Crop Top Length": "Crop Top Length",
      "Frock Lehanga Full Length": "Frock Lehanga Full Length",
      "Short Top Length": "Short Top Length",
      "Waist to Feet Length": "Waist to Feet Length",
      "Gare Loose": "Gare Loose",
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
    tagline: "కస్టమర్ కొలతలు",
    navHub: "హోమ్",
    navNew: "కస్టమర్‌ను చేర్చండి",
    navArchive: "కస్టమర్ రికార్డులు",
    navBilling: "బిల్లింగ్",
    syncNow: "ఇప్పుడే సింక్ చేయండి",
    online: "ఆన్‌లైన్",
    offline: "ఆఫ్‌లైన్",
    synced: "క్లౌడ్‌లో సేవ్ అయింది",
    syncing: "క్లౌడ్‌లో సేవ్ అవుతోంది...",
    syncError: "క్లౌడ్ సేవ్ లోపం",
    localOnly: "ఈ పరికరంలో సేవ్ అయ్యింది",
    queued: "{n} సేవ్ కోసం వేచి ఉన్నాయి",
    kickerTailoring: "టైలరింగ్ & ఫిట్టింగ్‌లు",
    quote: "“ప్రతి ఆకృతి కచ్చితమైన కొలతతో మొదలవుతుంది.”",
    hubTitle: "కస్టమర్ కొలతలు",
    hubSubtitle: "",
    statClients: "కస్టమర్లు",
    statFittings: "కొలతల షీట్లు",
    filterAll: "అందరూ",
    filterMeasured: "కొలతలు ఉన్నవారు",
    sortLabel: "క్రమం",
    sortRecent: "ఇటీవల మార్చినవి",
    sortNameAZ: "పేరు (A–Z)",
    sortNameZA: "పేరు (Z–A)",
    sortNewest: "కొత్త కస్టమర్లు ముందు",
    sortOldest: "పాత కస్టమర్లు ముందు",
    filterUnmeasured: "ఇంకా కొలవనివారు",
    createEyebrow: "కొత్త నమోదు",
    newFittingCardTitle: "కస్టమర్‌ను చేర్చండి",
    newFittingCardDesc: "కస్టమర్‌ను చేర్చి, వారి కొలతలు నమోదు చేయండి.",
    openSheetLink: "మొదలుపెట్టండి",
    archiveEyebrow: "సేవ్ చేసిన కస్టమర్లు",
    archiveCardTitle: "కస్టమర్ రికార్డులు",
    archiveCardDesc: "కస్టమర్‌ను వెతకండి, వారి కొలతలు చూడండి, వివరాలు అప్‌డేట్ చేయండి.",
    browseBookLink: "రికార్డులు చూడండి",
    recentClientsTitle: "ఇటీవల మార్చినవి",
    btnViewAll: "అన్నీ చూడండి →",
    noClientsYet: "ఇంకా కస్టమర్లు లేరు. మీ మొదటి కస్టమర్‌ను చేర్చడానికి “కస్టమర్‌ను చేర్చండి” నొక్కండి.",
    formSubheading: "కస్టమర్ వివరాలు సేవ్ చేసి, తర్వాత కొలతలు చేర్చండి.",
    btnBackHub: "← వెనక్కి",
    btnBackToClient: "← వెనక్కి",
    draftTitle: "ఆపిన చోట నుండి కొనసాగించాలా?",
    draftBody: "ఈ ఫిట్టింగ్ సేవ్ కాలేదు. ఆపిన చోట నుండి కొనసాగించవచ్చు లేదా కొత్తది మొదలుపెట్టవచ్చు.",
    draftLastChanged: "చివరి మార్పు {when}",
    draftContinue: "కొనసాగించండి",
    draftStartFresh: "కొత్తగా మొదలుపెట్టండి",
    draftUnnamedClient: "కొత్త కస్టమర్ (పేరు ఇంకా లేదు)",
    draftClientDetailsOnly: "కస్టమర్ వివరాలు మాత్రమే — కొలతలు ఇంకా లేవు",
    phoneCountryLabel: "దేశ కోడ్",
    phoneSearchCountry: "దేశం లేదా కోడ్ వెతకండి",
    phoneOtherCountries: "ఇతర దేశాలు",
    phoneOtherCountry: "ఇతర దేశం",
    phoneNoCountry: "ఏదీ సరిపోలలేదు",
    phoneOtherShort: "ఇతర",
    phoneInvalidTitle: "ఫోన్ నంబర్ తనిఖీ చేయండి",
    phoneInvalidLength: "{country} నంబర్లలో {code} తర్వాత {n} అంకెలు ఉంటాయి. ఇందులో {got} ఉన్నాయి.",
    phoneInvalidStart: "{country} మొబైల్ నంబర్లు {starts}తో మొదలవుతాయి.",
    phoneInvalidOther: "అంతర్జాతీయ నంబర్లలో దేశ కోడ్‌తో కలిపి {n} అంకెలు ఉంటాయి.",
    emailInvalidTitle: "ఈమెయిల్ చిరునామా తనిఖీ చేయండి",
    emailInvalidBody: "సరైన ఈమెయిల్ చిరునామా నమోదు చేయండి (ఉదా: client@example.com), లేదా ఖాళీగా వదిలేయండి.",
    phoneOtherHint: "దేశ కోడ్‌తో పూర్తి నంబర్",
    pinLooking: "PIN వెతుకుతోంది…",
    pinNotFound: "PIN కనబడలేదు — దయచేసి తనిఖీ చేయండి",
    suggestFromPin: "PIN {pin} లోని ప్రాంతాలు",
    suggestSavedAddresses: "సేవ్ చేసిన చిరునామాలు",
    suggestSavedClients: "{n} సేవ్ అయ్యాయి",
    addMeasurementTitle: "కొలతలు చేర్చండి",
    addMeasurementSub: "{name} కోసం. దుస్తువు రకం ఎంచుకుని కొలతలు నమోదు చేయండి.",
    stepChooseGarment: "దుస్తువు రకం ఎంచుకోండి",
    btnSaveMeasurements: "కొలతలు సేవ్ చేయండి",
    stepClient: "1 · కస్టమర్ వివరాలు",
    clientPhotoTitle: "ఫోటో",
    btnChooseClientPhoto: "ఫోటో చేర్చండి లేదా మార్చండి",
    btnRemoveClientPhoto: "తొలగించు",
    lblFirstName: "మొదటి పేరు *",
    phFirstName: "అనన్య",
    lblLastName: "ఇంటి పేరు *",
    phLastName: "శర్మ",
    lblPhone: "ఫోన్ నంబర్ *",
    lblPreferredName: "ముద్దు పేరు (ఐచ్ఛికం)",
    phPreferredName: "ఉదా: జ్యోతి (నిర్మల కూతురు)",
    lblEmail: "ఈమెయిల్",
    phEmail: "client@example.com",
    lblAddress: "వీధి చిరునామా",
    phAddress: "ఇంటి నం., వీధి — జాబితా నుండి ప్రాంతం ఎంచుకోండి",
    lblZipCode: "పిన్ కోడ్",
    phZipCode: "500001",
    lblCity: "నగరం",
    phCity: "పిన్ కోడ్ నుండి, లేదా టైప్ చేసి ఎంచుకోండి",
    lblState: "రాష్ట్రం",
    phState: "పిన్ కోడ్ నుండి, లేదా టైప్ చేసి ఎంచుకోండి",
    lblLastEdited: "చివరిగా అప్‌డేట్ చేసినది",
    recordedOnSave: "సేవ్ చేసినప్పుడు నమోదు అవుతుంది",
    familyLinkTitle: "కుటుంబ లింక్ (ఐచ్ఛికం)",
    linkingToExistingLabel: "ఈ కస్టమర్‌కు కుటుంబ సభ్యుడిని చేర్చుతున్నారు",
    btnClearLink: "లింక్ తొలగించు",
    lblLinkCustomer: "ఇప్పటికే ఉన్న కస్టమర్‌తో లింక్ చేయండి",
    btnAddFamilyLink: "+ మరో కుటుంబ సభ్యుడిని జోడించండి",
    familyWillUnlink: "సేవ్ చేసినప్పుడు లింక్ తీసివేయబడుతుంది",
    btnRemoveFamilyLink: "ఈ కుటుంబ సభ్యుడిని తీసివేయండి",
    noneOption: "— ఏదీ లేదు —",
    lblRelation: "ఈ కస్టమర్ వారికి…",
    phRelation: "ఉదా., తల్లి",
    lblCopyFamilyContact: "బంధువు ఇంటి పేరు, ఫోన్, చిరునామా & పిన్ కాపీ చేయండి",
    missingRelationError: "బంధుత్వం (లింక్ చేసిన కస్టమర్‌తో సంబంధం నమోదు చేయండి)",
    linkedMembersTitle: "కుటుంబ సభ్యులు",
    noLinkedMembers: "ఇంకా కుటుంబ సభ్యులు ఎవరూ లింక్ కాలేదు.",
    btnAddRelative: "+ కుటుంబ సభ్యుడిని చేర్చండి",
    btnLinkExistingRelative: "+ ఉన్న కస్టమర్‌ను లింక్ చేయండి",
    btnUnlink: "లింక్ తీసివేయి",
    confirmUnlinkTitle: "కుటుంబ లింక్ తొలగించాలా?",
    confirmUnlinkBody: "{a} మరియు {b} మధ్య లింక్ తొలగించాలా? ఇద్దరి రికార్డులు అలాగే ఉంటాయి.",
    linkExistingDialogTitle: "ఇప్పటికే ఉన్న కస్టమర్‌ను లింక్ చేయండి",
    linkExistingDialogBody: "కస్టమర్‌ను ఎంచుకుని {client} తో వారి బంధుత్వాన్ని నమోదు చేయండి.",
    btnSaveLink: "కస్టమర్లను లింక్ చేయండి",
    stepGarment: "2 · కొలతలు",
    garmentFrock: "ఫ్రాక్",
    descFrock: "19 కొలతలు",
    garmentBlouse: "బ్లౌజ్",
    descBlouse: "18 కొలతలు",
    garmentDress: "డ్రెస్",
    descDress: "14 కొలతలు",
    garmentPant: "ప్యాంట్",
    descPant: "5 కొలతలు",
    garmentLehanga: "లెహంగా",
    descLehanga: "24 కొలతలు",
    garmentTops: "టాప్స్",
    descTops: "5 కొలతలు",
    garmentCustom: "కస్టమ్",
    descCustom: "మీ సొంత ఫీల్డ్‌లు, ఉదా: పూర్తి పొడవు లేదా ముందు మెడ లోతు",
    badgeOnePerClient: "చేర్చండి",
    badgeAlreadySaved: "సేవ్ అయింది · సవరించండి",
    badgeCustomSheet: "చేర్చండి",
    badgeReadyInSheet: "చేర్చబడింది · సవరించండి",
    btnCancel: "రద్దు చేయండి",
    btnSaveRecord: "కస్టమర్‌ను సేవ్ చేయండి",
    btnSaveClientOnly: "కస్టమర్‌ను సేవ్ చేయండి",
    measurementsLockedNote: "కొలతలు చేర్చడానికి ముందుగా పైన కస్టమర్‌ను సేవ్ చేయండి.",
    clientSavedTitle: "{name} సేవ్ అయ్యారు",
    clientSavedSub: "క్రింద కొలతలు చేర్చండి — లేదా కింద ఉన్న “ఇప్పటికి చాలు” నొక్కి తర్వాత కస్టమర్ రికార్డుల నుండి చేర్చండి.",
    btnDoneForNow: "ఇప్పటికి చాలు",
    btnDone: "పూర్తయింది",
    btnDownloadProfile: "ప్రొఫైల్ డౌన్‌లోడ్ చేయండి",
    pdfMaking: "PDF తయారవుతోంది…",
    pdfSaved: "ప్రొఫైల్ PDF మీ డౌన్‌లోడ్స్‌లో సేవ్ అయ్యింది.",
    pdfFailed: "PDF తయారు చేయలేకపోయాం. దయచేసి మళ్ళీ ప్రయత్నించండి.",
    pdfMade: "తయారైనది {when}",
    pdfPage: "{n}లో {i}వ పేజీ",
    garmentSavedToast: "{garment} సేవ్ అయ్యింది.",
    garmentNotesLabel: "ఈ దుస్తువు కోసం గమనికలు",
    lblGender: "లింగం",
    dupExactTitle: "ఈ కస్టమర్ ఇప్పటికే ఉన్నారు",
    dupExactBody: "ఇదే పేరు మరియు ఫోన్ నంబర్‌తో ఒక కస్టమర్ ఇప్పటికే సేవ్ అయి ఉన్నారు:",
    dupNameTitle: "ఈ పేరుతో ఒక కస్టమర్ ఇప్పటికే ఉన్నారు",
    dupNameBody: "ఇదే వ్యక్తా? అయితే, రెండవ రికార్డ్ చేయకుండా సేవ్ చేసిన కస్టమర్‌ను తెరవండి.",
    dupContactTitlePhone: "ఈ ఫోన్ నంబర్ {name}ది",
    dupContactTitleEmail: "ఈ ఈమెయిల్ {name}ది",
    dupContactTitleBoth: "ఈ ఫోన్ నంబర్ మరియు ఈమెయిల్ {name}వి",
    dupContactBody: "కుటుంబ సభ్యులు తరచుగా ఒకే ఫోన్ లేదా ఈమెయిల్ వాడతారు. కొత్త కస్టమర్ {name}కి బంధువా, లేక పొరపాటున టైప్ అయిందా?",
    dupContactBodyEdit: "మరో కస్టమర్ {name}కి ఇదే ఫోన్ నంబర్ లేదా ఈమెయిల్ ఉంది. అలాగే సేవ్ చేయాలా, లేక వెనక్కి వెళ్ళి తనిఖీ చేయాలా?",
    btnDifferentPersonSave: "వేరే వ్యక్తి — సేవ్ చేయండి",
    btnLinkFamily: "కుటుంబ సభ్యులుగా లింక్ చేయండి",
    btnNotRelatedSave: "బంధువు కాదు — అలాగే సేవ్ చేయండి",
    btnGoBackFix: "వెనక్కి వెళ్ళి తనిఖీ చేయండి",
    relationAskTitle: "{name}తో వీరి సంబంధం ఏమిటి?",
    relationAskBody: "{newName}, {name}కి…",
    newClientLabel: "కొత్త కస్టమర్",
    relMother: "తల్లి",
    relFather: "తండ్రి",
    relWife: "భార్య",
    relHusband: "భర్త",
    relDaughter: "కూతురు",
    relSon: "కొడుకు",
    relSister: "సోదరి",
    relBrother: "సోదరుడు",
    relRelative: "ఇతర బంధువు",
    deleteAcctTitle: "మీ ఖాతాను తొలగించండి",
    deleteAcctBadge: "ఖాతా తొలగింపు",
    deleteAcctOffline: "ఖాతా తొలగించడానికి ఇంటర్నెట్ కనెక్షన్ అవసరం. కనెక్ట్ అయి మళ్ళీ ప్రయత్నించండి.",
    deleteAcctOwner: "యజమాని ఖాతాను తొలగించలేరు — అప్పుడు సిబ్బందిని ఆమోదించడానికి ఎవరూ ఉండరు. బొటిక్‌ను వేరొకరికి అప్పగించాలంటే, ముందుగా Supabaseలో యజమాని ఈమెయిల్ మార్చమని మీ డెవలపర్‌ను అడగండి.",
    deleteAcctPending: "ఈ పరికరంలో {n} మార్పులు ఇంకా అప్‌లోడ్ కాలేదు. అన్నీ సింక్ అయ్యే వరకు వేచి ఉండి మళ్ళీ ప్రయత్నించండి — లేకపోతే అవి పోతాయి.",
    deleteAcctWhat: "ఇది మీ సిబ్బంది ఖాతాను శాశ్వతంగా తొలగిస్తుంది:",
    deleteAcctPoint1: "మీ ఈమెయిల్ మరియు పాస్‌వర్డ్ పనిచేయవు, అన్ని పరికరాల్లో మీరు సైన్ అవుట్ అవుతారు.",
    deleteAcctPoint2: "మీ సిబ్బంది యాక్సెస్ తొలగించబడుతుంది. మళ్ళీ సైన్ అప్ చేస్తే యజమాని ఆమోదం అవసరం.",
    deleteAcctPoint3: "కస్టమర్ రికార్డులు బొటిక్ వద్దే ఉంటాయి. ఈ పరికరంలోని కాపీ తొలగించబడుతుంది; అంతా క్లౌడ్‌లో సురక్షితంగా ఉంది.",
    deleteAcctTypeEmail: "నిర్ధారించడానికి {email} టైప్ చేయండి",
    deleteAcctConfirmBtn: "నా ఖాతాను తొలగించండి",
    deleteAcctWorking: "తొలగిస్తోంది…",
    deleteAcctFailed: "ఖాతాను తొలగించలేకపోయాం. కనెక్షన్ తనిఖీ చేసి మళ్ళీ ప్రయత్నించండి.",
    deleteAcctSetup: "ఖాతా తొలగింపుకు ఒకసారి డేటాబేస్ అప్‌డేట్ అవసరం: Supabaseలో supabase/06-delete-my-account.sql రన్ చేయండి.",
    deleteAcctDoneTitle: "ఖాతా తొలగించబడింది",
    deleteAcctDoneBody: "మీ ఖాతా తొలగించబడింది, మీరు సైన్ అవుట్ అయ్యారు. కస్టమర్ రికార్డులు బొటిక్ వద్ద సురక్షితంగా ఉన్నాయి.",
    genderNone: "పేర్కొనలేదు",
    genderFemale: "స్త్రీ",
    genderMale: "పురుషుడు",
    genderOther: "ఇతర",
    lblAge: "వయస్సు",
    phAge: "ఉదా: 28",
    ageInvalid: "వయస్సు 1 నుండి 120 మధ్య సంఖ్య అయి ఉండాలి",
    ageYears: "{n} సంవత్సరాలు",
    measuredCount: "{total}లో {n} కొలతలు",
    measuredCountCustom: "{n} కొలతలు",
    statGarmentsLabel: "దుస్తుల రికార్డులు",
    statGarmentOne: "దుస్తు",
    statGarmentMany: "దుస్తులు",
    statUpdated: "వివరాలు మార్చినది",
    noGarmentsYet: "ఇంకా దుస్తులు లేవు",
    clientProfileBadge: "కస్టమర్ ప్రొఫైల్",
    viewFullProfile: "పూర్తి ప్రొఫైల్ చూడండి",
    viewProfileAria: "{name} పూర్తి ప్రొఫైల్ చూడండి",
    viewingGarmentTitle: "{name} యొక్క {garment} కొలతలు",
    clientSinceLabel: "కస్టమర్ అయినప్పటి నుండి",
    btnClose: "మూసివేయండి",
    btnBackToProfile: "ప్రొఫైల్‌కు తిరిగి",
    btnOpenClient: "కస్టమర్‌ను తెరవండి",
    statLastFitting: "చివరి కొలత",
    garmentsHeading: "దుస్తులు",
    addGarmentLabel: "దుస్తు చేర్చండి",
    backToClients: "కస్టమర్లు",
    lblClientNotes: "కస్టమర్ నోట్స్",
    phClientNotes: "మొత్తం అవసరాలు, గుర్తుంచుకోవాల్సినవి — ఉదా., లూజ్ ఫిట్ ఇష్టం, ఎప్పుడూ లైనింగ్ కావాలి, 15వ తేదీలోపు ఇవ్వాలి.",
    clientNotesHint: "ఈ కస్టమర్ అన్ని దుస్తులకూ వర్తించే గుర్తులు. ఒక దుస్తుకు సంబంధించిన నోట్స్ ఆ దుస్తుతోనే ఉంటాయి.",
    btnAddClientNotes: "+ కస్టమర్ నోట్స్ చేర్చండి",
    btnEditNotes: "నోట్స్ సవరించండి",
    clientNotesEditorTitle: "కస్టమర్ నోట్స్ — {name}",
    btnShareCard: "కార్డ్ షేర్ చేయండి",
    placardTitle: "కొలతల కార్డ్",
    placardSub: "కొలతల కార్డ్‌లను మీ టైలర్లకు పంపండి. ప్రతి కార్డ్‌లో ఒక దుస్తు కొలతలు, అవి తీసుకున్న సమయం ఉంటాయి.",
    placardShowName: "కార్డ్‌పై కస్టమర్ పేరు చూపించు",
    btnShareImage: "షేర్ చేయండి…",
    btnCopyImage: "చిత్రం కాపీ చేయండి",
    btnDownloadImage: "డౌన్‌లోడ్",
    btnWhatsAppText: "బదులుగా కొలతలను టెక్స్ట్‌గా పంపండి",
    btnSendWhatsApp: "WhatsAppలో పంపండి",
    placardStyle: "కార్డ్ రకం",
    placardStyleList: "జాబితా",
    placardStyleDiagram: "చిత్రం",
    diagramFront: "ముందు",
    diagramSleeve: "స్లీవ్",
    btnViewDiagram: "చిత్రం చూడండి",
    diagramViewTitle: "{garment} చిత్రం",
    diagramBack: "వెనుక",
    btnSendCards: "పంపండి…",
    btnShareCards: "కార్డ్‌లు షేర్ చేయండి",
    secBody: "శరీరం",
    secSleeves: "స్లీవ్స్",
    secOther: "ఇతర కొలతలు",
    secPantLengths: "ప్యాంట్ పొడవులు",
    secPantRounds: "నడుము & చుట్టు కొలతలు",
    secLehenga: "లెహంగా",
    secTopLengths: "ఇతర టాప్ పొడవులు",
    garmentAll: "అన్ని కొలతలు",
    garmentKurta: "కుర్తా (M)",
    garmentPancha: "పంచె / ప్యాంట్ (M)",
    garmentCropTop: "క్రాప్ టాప్",
    secFrontDot: "ముందు డాట్ ఆకారం",
    descAll: "అన్ని కొలతలు ఒకే షీట్‌లో",
    descCount: "{n} కొలతలు",
    btnTrashGarment: "తొలగించండి",
    phPickClient: "పేరు, ముద్దుపేరు లేదా ఫోన్ వెతకండి",
    pickClientPrompt: "కస్టమర్‌ను ఎంచుకోండి…",
    pickNoMatch: "ఆ వెతుకుకు ఏ కస్టమర్ సరిపోలలేదు.",
    pickClientRequired: "ముందుగా లింక్ చేయాల్సిన కస్టమర్‌ను ఎంచుకోండి.",
    trashGarmentTitle: "{garment} కొలతలు తొలగించాలా?",
    trashGarmentBody: "{name} ప్రొఫైల్ నుండి అన్ని పరికరాల్లో తొలగించబడతాయి. తొలగించిన వెంటనే రద్దు చేయవచ్చు.",
    trashedToast: "{garment} కొలతలు తొలగించబడ్డాయి.",
    btnUndo: "రద్దు చేయండి",
    restoredToast: "{garment} కొలతలు తిరిగి వచ్చాయి.",
    btnShareOther: "వేరే యాప్‌కు షేర్ చేయండి",
    placardTitleMulti: "కొలతల కార్డ్‌లు",
    placardChooseGarments: "పంపాల్సిన దుస్తులు",
    placardCountLabel: "· {n} కార్డ్‌లు",
    placardNeedOne: "పైన కనీసం ఒక దుస్తు ఎంచుకోండి.",
    placardCopyOneOnly: "కాపీ ఒకసారి ఒక కార్డ్‌కే పనిచేస్తుంది. ఎక్కువ కార్డ్‌లకు పంపండి లేదా డౌన్‌లోడ్ ఉపయోగించండి.",
    placardHintShareMulti: "{n} కార్డ్‌లు పంపుతుంది: మెనూలో WhatsApp ఎంచుకుని, ఆపై వర్కర్ లేదా గ్రూప్‌ను ఎంచుకోండి.",
    placardHintDownloadMulti: "{n} కార్డ్‌లను సేవ్ చేసి WhatsApp Web తెరుస్తుంది: చాట్‌లో జత చేయండి (📎).",
    placardSharedMulti: "{n} కార్డ్‌లు షేర్ అయ్యాయి.",
    placardDownloadedMulti: "{n} కార్డ్‌లు సేవ్ అయ్యాయి. ఒక్కటే వస్తే, అడ్రస్ బార్‌లోని డౌన్‌లోడ్ గుర్తును నొక్కి, ఎక్కువ డౌన్‌లోడ్‌లకు “ఎల్లప్పుడూ అనుమతించు” ఎంచుకోండి.",
    placardHintShare: "మెనూలో WhatsApp ఎంచుకుని, ఆపై వర్కర్ లేదా గ్రూప్‌ను ఎంచుకోండి.",
    placardHintCopy: "ఈ కార్డ్‌ను కాపీ చేసి WhatsApp Web తెరుస్తుంది: చాట్ తెరిచి పేస్ట్ చేయండి (Ctrl+V).",
    placardHintDownload: "ఈ కార్డ్‌ను చిత్రంగా సేవ్ చేస్తుంది: డౌన్‌లోడ్స్ నుండి WhatsAppలో జత చేయండి.",
    placardCopiedWeb: "కార్డ్ కాపీ అయ్యింది. WhatsApp Webలో చాట్ తెరిచి పేస్ట్ చేయండి (Ctrl+V).",
    placardHintCopyApp: "ఈ కార్డ్‌ను కాపీ చేసి WhatsApp తెరుస్తుంది: చాట్ తెరిచి, మెసేజ్ బాక్స్‌ను నొక్కి పేస్ట్ ఎంచుకోండి.",
    placardHintCopyAppMulti: "{n} కార్డ్‌లను ఒక్కొక్కటిగా కాపీ చేసి WhatsApp తెరుస్తుంది: ప్రతిదాన్ని చాట్‌లో పేస్ట్ చేయండి.",
    placardCopiedApp: "కార్డ్ కాపీ అయ్యింది. WhatsAppలో చాట్ తెరిచి, మెసేజ్ బాక్స్‌ను నొక్కి పేస్ట్ ఎంచుకోండి.",
    placardCopiedAppStep: "{n}లో {i}వ కార్డ్ కాపీ అయ్యింది. WhatsAppలో చాట్ తెరిచి పేస్ట్ చేయండి, తర్వాత తదుపరి కార్డ్ కోసం ఇక్కడికి తిరిగి రండి.",
    btnCopyNextCard: "తదుపరి కార్డ్ కాపీ చేయండి ({n}లో {i})",
    placardCopied: "కార్డ్ కాపీ అయ్యింది — WhatsApp చాట్‌లో పేస్ట్ చేయండి.",
    placardCopyFailed: "ఇక్కడ చిత్రం కాపీ చేయలేము. డౌన్‌లోడ్ చేసి WhatsAppలో జత చేయండి.",
    placardDownloaded: "కార్డ్ సేవ్ అయ్యింది. డౌన్‌లోడ్స్ నుండి WhatsAppలో జత చేయండి.",
    placardShared: "కార్డ్ షేర్ అయ్యింది.",
    placardUpdated: "కొలిచిన / మార్చిన సమయం",
    placardCreated: "కార్డ్ తయారైన సమయం",
    placardClient: "కస్టమర్",
    btnAddFamilyShort: "+ చేర్చండి",
    familyChooserTitle: "{name} కోసం కుటుంబ సభ్యుడిని చేర్చండి",
    familyChoiceNewTitle: "కొత్త వ్యక్తి",
    familyChoiceNewDesc: "ఇంకా సేవ్ చేయలేదు. వారి వివరాలు చేర్చి లింక్ చేయండి.",
    familyChoiceLinkTitle: "ఉన్న కస్టమర్",
    familyChoiceLinkDesc: "ఇప్పటికే మీ రికార్డుల్లో ఉన్నారు. ఎంచుకుని సంబంధం తెలపండి.",
    chipAddNew: "కొలతలు చేర్చండి",
    garmentNotesPh: "ఉదా: ప్యాడెడ్, ప్రిన్సెస్ కట్, 1 అంగుళం మార్జిన్ ఉంచండి",
    recordNotesLabel: "గమనికలు",
    emailUpdateTitle: "కస్టమర్ ఈమెయిల్ మార్చాలా?",
    emailUpdateBody: "ఈ కొలతలతో కస్టమర్ {newEmail} ఇచ్చారు. ప్రొఫైల్‌లో {oldEmail} ఉంది.",
    btnUseNewEmail: "{newEmail} ఉపయోగించండి",
    btnKeepOldEmail: "{oldEmail} ఉంచండి",
    btnSavePopupRecord: "సేవ్ చేయండి",
    archiveHeading: "కస్టమర్ రికార్డులు",
    archiveSub: "పేరు, ముద్దు పేరు లేదా ఫోన్ నంబర్‌తో వెతకండి.",
    btnNewClient: "+ కొత్త కస్టమర్",
    phSearch: "పేరు, ముద్దు పేరు లేదా ఫోన్‌తో వెతకండి",
    archiveCountLabel: "{n} కస్టమర్లు",
    noMatchingClients: "మీ వెతుకుకు సరిపోయే కస్టమర్లు లేరు.",
    noClientSelected: "కస్టమర్ ఎంచుకోబడలేదు.",
    selectClientPrompt: "వివరాలు మరియు కొలతలు చూడటానికి కస్టమర్‌ను ఎంచుకోండి.",
    noFittingsForClient: "ఈ కస్టమర్‌కు ఇంకా కొలతలు నమోదు కాలేదు.",
    noMeasurementValues: "కొలత విలువలు నమోదు కాలేదు",
    editRecord: "సవరించండి",
    editProfile: "వివరాలు సవరించండి",
    deleteCustomer: "కస్టమర్‌ను తొలగించండి",
    lastEditedLabel: "చివరిగా అప్‌డేట్ చేసినది",
    profileLastEditedLabel: "వివరాలు అప్‌డేట్ చేసినది",
    preferredLabel: "ముద్దు పేరు",
    sheetSub: "కొలిచిన విలువలు నమోదు చేయండి. చాలా చిన్న విలువలు గుర్తించబడతాయి.",
    sheetMeasureCount: "{n} కొలతలు",
    sheetFilledOf: "{total}లో {filled} నింపారు",
    customSheetSub: "మీ సొంత కొలత పేర్లు, విలువలు చేర్చండి.",
    customFieldCount: "{n} కస్టమ్ ఫీల్డ్‌లు",
    phCustomFieldName: "పేరు (ఉదా: పూర్తి పొడవు)",
    phCustomFieldValue: "విలువ (ఉదా: 42 లేదా 8.5)",
    btnRemoveRow: "తొలగించండి",
    duplicateFieldTitle: "ఈ ఫీల్డ్ ఇప్పటికే చేర్చబడింది",
    duplicateFieldBody: "\"{field}\" ఇప్పటికే ఈ రికార్డ్‌లో ఉంది. దయచేసి వేరే పేరు వాడండి.",
    exitCustomTitle: "సేవ్ చేయకుండా వెళ్ళిపోవాలా?",
    exitCustomBody: "ఈ కస్టమ్ రికార్డ్‌లో సేవ్ చేయని మార్పులు ఉన్నాయి. అయినా వెళ్ళిపోవాలా?",
    btnYesExit: "వెళ్ళిపోండి",
    btnNoStay: "సవరణ కొనసాగించండి",
    confirmSaveEditTitle: "మార్పులు సేవ్ చేయాలా?",
    confirmSaveEditBody: "{clientName} ({detail}) కు చేసిన మార్పులు సేవ్ చేయాలా?",
    btnYesSaveChanges: "మార్పులు సేవ్ చేయండి",
    btnNoCancel: "రద్దు చేయండి",
    minHint: "కనీసం: {min} {unit}",
    reqFieldHint: "ఐచ్ఛికం",
    missingFieldsTitle: "ఇంకా సేవ్ చేయలేము. దయచేసి ఈ ఫీల్డ్‌లను సరిచేయండి:",
    cautionTitle: "దయచేసి ఈ విలువలను మళ్ళీ తనిఖీ చేయండి:",
    savedSmallValues: "సేవ్ అయ్యింది. దయచేసి మళ్ళీ చూడండి, ఇవి చిన్నగా ఉన్నాయి: {list}",
    cautionBody: "ఇవి సాధారణం కంటే చిన్నగా ఉన్నాయి. తనిఖీ చేయండి, లేదా “అయినా సేవ్ చేయండి” ఎంచుకోండి.",
    cautionItem: "{field}: {entered} (సాధారణంగా కనీసం {minVal})",
    btnConfirmSave: "అయినా సేవ్ చేయండి",
    emptyMeasurementsTitle: "కొన్ని ఫీల్డ్‌లు ఖాళీగా ఉన్నాయి",
    emptyMeasurementsBody: "{summary}. వీటిని తర్వాత నింపవచ్చు. ఇప్పుడు సేవ్ చేయాలా?",
    emptyNoGarmentStaged: "ఇంకా కొలతలు చేర్చలేదు",
    emptyFieldsCountLabel: "{n} కొలత ఫీల్డ్(లు) ఖాళీగా ఉన్నాయి",
    btnConfirmEmptySave: "అయినా సేవ్ చేయండి",
    btnOpenExisting: "ఉన్న కస్టమర్‌ను తెరవండి",
    switchedToEdit: "ఈ కస్టమర్‌కు {garment} కొలతలు ఇప్పటికే ఉన్నాయి (చివరిగా అప్‌డేట్: {stamp}), కాబట్టి వాటిని సవరించడానికి తెరిచాం.",
    savedDialogTitle: "సేవ్ అయింది",
    savedDialogBody: "{client} కోసం {garment} కొలతలు సేవ్ అయ్యాయి. మరో దుస్తు చేర్చాలా, లేక వారి ప్రొఫైల్ చూడాలా?",
    addMorePrompt: "మరొకటి చేర్చండి ({available}):",
    btnGoToArchive: "కస్టమర్ ప్రొఫైల్ చూడండి",
    btnOk: "సరే",
    dialogInfoBadge: "సమాచారం",
    dialogErrorBadge: "ఏదో తప్పు జరిగింది",
    dialogWarnBadge: "దయచేసి తనిఖీ చేయండి",
    dialogOkBadge: "సేవ్ అయింది",
    fields: {
      "Full Length": "పూర్తి పొడవు",
      "Front Dot Shape – 1": "ముందు డాట్ ఆకారం – 1",
      "Front Dot Shape – 2": "ముందు డాట్ ఆకారం – 2",
      "Short Sleeve – Length": "పొట్టి స్లీవ్ – పొడవు",
      "Elbow Sleeve – Length": "మోచేతి స్లీవ్ – పొడవు",
      "3/4 Sleeve – Length": "3/4 స్లీవ్ – పొడవు",
      "Full Sleeve – Length": "పూర్తి స్లీవ్ – పొడవు",
      "Upper Chest": "పై ఛాతీ",
      "Lower Chest Round": "కింది ఛాతీ చుట్టు",
      "Gear Loose": "గేర్ లూజ్",
      "Asymmetric Length (Frock)": "అసిమెట్రిక్ పొడవు (ఫ్రాక్)",
      "Asymmetric Length (Lehenga)": "అసిమెట్రిక్ పొడవు (లెహంగా)",
      "Umbrella Top Length": "అంబ్రెల్లా టాప్ పొడవు",
      "Anarkali Length": "అనార్కలి పొడవు",
      "Bicep Round": "బైసెప్ చుట్టు",
      "Pant Full Length": "ప్యాంట్ పూర్తి పొడవు",
      "Short Sleeve – Round": "పొట్టి స్లీవ్ – చుట్టు",
      "Elbow Sleeve – Round": "మోచేతి స్లీవ్ – చుట్టు",
      "3/4 Sleeve – Round": "3/4 స్లీవ్ – చుట్టు",
      "Full Sleeve – Round": "పూర్తి స్లీవ్ – చుట్టు",
      "Front Neck Depth": "ముందు మెడ లోతు",
      "Back Neck Depth": "వెనుక మెడ లోతు",
      "Collar Neck": "కాలర్ మెడ",
      "Slit Length": "స్లిట్ పొడవు",
      "Garment Looseness": "దుస్తు వదులు",
      "Salwar Pant Length": "సల్వార్ ప్యాంట్ పొడవు",
      "Ankle Pant Length": "యాంకిల్ ప్యాంట్ పొడవు",
      "Churidar Pant Length": "చూడీదార్ ప్యాంట్ పొడవు",
      "Knee Round": "మోకాలి చుట్టు",
      "Feet Round": "పాదం చుట్టు",
      "Full Frock Length": "పూర్తి ఫ్రాక్ పొడవు",
      "3/4 Frock Length": "3/4 ఫ్రాక్ పొడవు",
      "Short Frock Length": "పొట్టి ఫ్రాక్ పొడవు",
      "Yoke Length": "యోక్ పొడవు",
      "Shrug Length": "ష్రగ్ పొడవు",
      "Lehenga Full Length": "లెహంగా పూర్తి పొడవు",
      "Lehenga 3/4 Length": "లెహంగా 3/4 పొడవు",
      "Lehenga Short Length": "లెహంగా పొట్టి పొడవు",
      "Waist Round": "నడుము చుట్టు",
      "Waist Belt Width": "నడుము బెల్ట్ వెడల్పు",
      "Short Kurti Length": "పొట్టి కుర్తీ పొడవు",
      "Jeans Top Length": "జీన్స్ టాప్ పొడవు",
      "Long Shrug Length": "పొడవైన ష్రగ్ పొడవు",
      "Short Shrug Length": "పొట్టి ష్రగ్ పొడవు",
      "3/4 Shrug Length": "3/4 ష్రగ్ పొడవు",
      "Asymmetric Length (Top)": "అసిమెట్రిక్ పొడవు (టాప్)",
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
      "Gare Loose": "గోర్ లూజ్",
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

// Each garment's measurement sheet, in sections (section titles come from t(key)).
// The boutique's own order and names. The flat GARMENT_TEMPLATES list is derived from this.
// Every sleeve has a length and a round.
const SLEEVES = [
  "Short Sleeve – Length", "Short Sleeve – Round",
  "Elbow Sleeve – Length", "Elbow Sleeve – Round",
  "3/4 Sleeve – Length", "3/4 Sleeve – Round",
  "Full Sleeve – Length", "Full Sleeve – Round"
];
const GARMENT_SECTIONS = {
  // ----- Women -----
  Blouse: [
    ["secBody", ["Full Length", "Shoulder", "Chest", "Upper Chest", "Lower Chest Round", "Waist"]],
    ["secFrontDot", ["Front Dot Shape – 1", "Front Dot Shape – 2"]],
    ["secSleeves", SLEEVES],
    ["secOther", ["Armhole", "Front Neck Depth", "Back Neck Depth", "Collar Neck", "Half Collar", "Full Collar"]]
  ],
  Dress: [
    ["secBody", ["Full Length", "Shoulder", "Chest", "Waist", "Hip"]],
    ["secSleeves", SLEEVES],
    ["secOther", ["Armhole", "Front Neck Depth", "Back Neck Depth", "Collar Neck", "Full Collar", "Half Collar", "Slit Length", "Gear Loose"]]
  ],
  Pant: [
    ["secPantLengths", ["Salwar Pant Length", "Ankle Pant Length", "Churidar Pant Length"]],
    ["secPantRounds", ["Waist", "Hip", "Thigh Round", "Knee Round", "Ankle Round", "Feet Round"]]
  ],
  Frock: [
    ["secBody", ["Full Frock Length", "3/4 Frock Length", "Short Frock Length", "Asymmetric Length (Frock)", "Yoke Length", "Chest", "Waist", "Hip"]],
    ["secSleeves", SLEEVES],
    ["secOther", ["Armhole", "Front Neck Depth", "Back Neck Depth", "Collar Neck", "Half Collar", "Full Collar", "Shrug Length"]]
  ],
  Tops: [
    ["secBody", ["Full Length", "Shoulder", "Chest", "Upper Chest", "Lower Chest Round", "Waist", "Hip"]],
    ["secFrontDot", ["Front Dot Shape – 1", "Front Dot Shape – 2"]],
    ["secSleeves", SLEEVES],
    ["secOther", ["Armhole Round", "Front Neck Depth", "Back Neck Depth", "Collar Neck"]],
    ["secTopLengths", ["Short Kurti Length", "Jeans Top Length", "Umbrella Top Length", "Anarkali Length", "Long Shrug Length", "Short Shrug Length", "3/4 Shrug Length", "Asymmetric Length (Top)"]]
  ],
  CropTop: [
    ["secBody", ["Full Length", "Shoulder", "Chest", "Upper Chest", "Lower Chest Round", "Waist", "Hip"]],
    ["secSleeves", SLEEVES],
    ["secOther", ["Armhole Round", "Front Neck Depth", "Back Neck Depth"]]
  ],
  Lehanga: [
    ["secLehenga", ["Lehenga Full Length", "Lehenga 3/4 Length", "Lehenga Short Length", "Asymmetric Length (Lehenga)", "Waist Round", "Waist Belt Width"]]
  ],
  // ----- Men -----
  Kurta: [
    ["secBody", ["Full Length", "Shoulder", "Chest", "Waist", "Hip"]],
    ["secSleeves", ["Full Sleeve – Length", "Full Sleeve – Round", "Bicep Round"]],
    ["secOther", ["Armhole"]]
  ],
  Pancha: [
    ["secPantLengths", ["Pant Full Length"]],
    ["secPantRounds", ["Waist", "Hip", "Thigh Round", "Knee Round", "Ankle Round", "Feet Round"]]
  ]
};
// Women's and men's garments (used for the client page's "Add garment" chips)
const WOMEN_GARMENTS = ["Frock", "Blouse", "Dress", "Pant", "Lehanga", "Tops", "CropTop"];
const MEN_GARMENTS = ["Kurta", "Pancha"];
// "All": every measurement from every sheet once (no duplicates), grouped by section.
GARMENT_SECTIONS.All = (() => {
  const order = ["secBody", "secFrontDot", "secSleeves", "secOther", "secTopLengths", "secPantLengths", "secPantRounds", "secLehenga"];
  const bySection = new Map(order.map(k => [k, []]));
  const seen = new Set();
  ["Blouse", "Dress", "Frock", "Tops", "CropTop", "Kurta", "Pant", "Pancha", "Lehanga"].forEach(g => GARMENT_SECTIONS[g].forEach(([sec, fields]) => {
    fields.forEach(f => { if (!seen.has(f)) { seen.add(f); bySection.get(sec).push(f); } });
  }));
  return order.filter(k => bySection.get(k).length).map(k => [k, bySection.get(k)]);
})();
const GARMENT_TEMPLATES = Object.fromEntries(
  Object.entries(GARMENT_SECTIONS).map(([g, secs]) => [g, secs.flatMap(([, fields]) => fields)])
);
GARMENT_TEMPLATES.Custom = [];

// Old field names that mean exactly the same thing, per garment (older records keep showing
// their values under the new names). Different meanings are NOT merged (e.g. an old
// "Short Sleeve" length is not a "Short Sleeve – Round"): those stay as extra saved values.
const GARMENT_FIELD_ALIASES = {
  Pant: {
    "Ankle Pant Length": ["Ankle Length", "ankleLength"]
  },
  Tops: {
    "Asymmetric Length (Top)": ["Asymmetric Length", "asymmetricLength"]
  },
  Pancha: {
    "Pant Full Length": ["Full Length", "fullLength", "pantFullLength"]
  },
  Dress: {
    "Slit Length": ["slitOpen", "Side Slit Open"]
  },
  Frock: {
    "Full Frock Length": ["Full Length", "fullLength"],
    "3/4 Frock Length": ["3/4th Frock", "threeFourthFrock"],
    "Short Frock Length": ["Short Frock", "shortFrock"]
  },
  Lehanga: {
    "Lehenga Full Length": ["Full Length", "lehangaFullLength", "fullLength"],
    "Lehenga 3/4 Length": ["3/4 Length", "threeFourthLength"],
    "Lehenga Short Length": ["Short Length", "shortLength"],
    "Waist Round": ["Waist", "lehangaWaist"]
  }
};

const MIN_LIMITS_IN = {
  "Short Sleeve – Length": 3,
  "Elbow Sleeve – Length": 6,
  "3/4 Sleeve – Length": 9,
  "Full Sleeve – Length": 14,
  "Upper Chest": 16,
  "Lower Chest Round": 14,
  "Asymmetric Length (Frock)": 10,
  "Asymmetric Length (Lehenga)": 20,
  "Umbrella Top Length": 14,
  "Anarkali Length": 30,
  "Bicep Round": 6,
  "Pant Full Length": 24,
  "Short Sleeve – Round": 6,
  "Elbow Sleeve – Round": 5,
  "3/4 Sleeve – Round": 4,
  "Full Sleeve – Round": 3,
  "Front Neck Depth": 3,
  "Back Neck Depth": 3,
  "Collar Neck": 8,
  "Slit Length": 2,
  "Salwar Pant Length": 20,
  "Ankle Pant Length": 20,
  "Churidar Pant Length": 24,
  "Knee Round": 8,
  "Feet Round": 6,
  "Full Frock Length": 12,
  "3/4 Frock Length": 10,
  "Short Frock Length": 8,
  "Yoke Length": 4,
  "Shrug Length": 6,
  "Lehenga Full Length": 20,
  "Lehenga 3/4 Length": 14,
  "Lehenga Short Length": 10,
  "Waist Round": 14,
  "Waist Belt Width": 0.5,
  "Short Kurti Length": 14,
  "Jeans Top Length": 12,
  "Long Shrug Length": 20,
  "Short Shrug Length": 8,
  "3/4 Shrug Length": 14,
  "Asymmetric Length (Top)": 10,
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
  "Gare Loose": 8,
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

const MEASUREMENT_FIELD_ALIASES = {
  "Short Sleeve – Length": ["Short Sleeve", "shortSleeve"],
  "Elbow Sleeve – Length": ["Elbow Sleeve", "elbowSleeve"],
  "3/4 Sleeve – Length": ["3/4 Sleeve", "threeFourthSleeve"],
  "Full Sleeve – Length": ["Full Sleeve", "Long Sleeve", "fullSleeve", "longSleeve"],
  "Front Dot Shape – 1": ["Front Dot Shape", "Front Dart Shape", "Front 1", "apexPoint", "front1"],
  "Front Dot Shape – 2": ["Front 2", "front2"],
  "Gear Loose": ["Garment Looseness", "Gare Loose", "gareLoose"],
  "Front Neck Depth": ["Front Neck", "frontNeck", "frontNeckDeep"],
  "Back Neck Depth": ["Back Neck", "backNeck", "backNeckDeep"],
  "Yoke Length": ["Yoke", "yokeLength", "yoke"],
  "Armhole Round": ["armholeRound"],
  "Thigh Round": ["thighRound"],
  "Ankle Round": ["ankleRound"],
  "Knee Round": ["kneeRound"],
  "Full Length": ["fullLength", "blouseLength", "topLength", "kurtiLength", "lehangaFullLength", "pantFullLength"],
  "Yoke": ["yokeLength", "yoke"],
  "Shoulder": ["shoulder"],
  "Chest": ["chest", "upperChest", "bust", "blouseChest"],
  "Waist": ["waist", "pantWaist", "lehangaWaist", "blouseWaist"],
  "Hip": ["hip", "hipRound"],
  "Sleeve": ["sleeveLength", "sleeve"],
  "Short Sleeve": ["shortSleeve", "sleeveLength"],
  "Elbow Sleeve": ["elbowSleeve", "sleeveLength"],
  "3/4 Sleeve": ["threeFourthSleeve", "sleeveLength"],
  "Long Sleeve": ["longSleeve", "sleeveLength"],
  "Full Sleeve": ["fullSleeve", "sleeveLength"],
  "Sleeve Middle Round": ["sleeveRound", "sleeveMiddleRound"],
  "Round": ["sleeveRound", "round"],
  "Armhole": ["armhole"],
  "Armhole Round": ["armhole", "armholeRound"],
  "Front Neck": ["frontNeck", "frontNeckDeep"],
  "Back Neck": ["backNeck", "backNeckDeep"],
  "Front 1": ["apexPoint", "front1"],
  "Front 2": ["front2"],
  "Front Shapes": ["frontShapes"],
  "Collar": ["collar"],
  "Half Collar": ["halfCollar"],
  "Full Collar": ["fullCollar"],
  "High Neck": ["highNeck"],
  "Back Deep": ["backDeep", "backNeckDeep"],
  "3/4th Frock": ["threeFourthFrock"],
  "Short Frock": ["shortFrock"],
  "Ankle Length": ["ankleLength"],
  "Thigh Round": ["thighRound"],
  "Ankle Round": ["ankleRound"],
  "Pant Style": ["pantStyle"],
  "3/4 Length": ["threeFourthLength"],
  "Short Length": ["shortLength"],
  "Crop Top Length": ["cropTopLength"],
  "Frock Lehanga Full Length": ["frockLehangaFullLength", "fullLength"],
  "Short Top Length": ["shortTopLength"],
  "Waist to Feet Length": ["waistToFeetLength"],
  "Gare Loose": ["gareLoose"],
  "Asymmetric Length": ["asymmetricLength"],
  "Skirt Length": ["skirtLength"],
  "Skirt Waist": ["skirtWaist"],
  "Skirt Hip": ["skirtHip"],
  "Blouse Length": ["blouseLength", "fullLength"],
  "Blouse Chest": ["blouseChest", "chest", "bust"],
  "Blouse Waist": ["blouseWaist", "waist"],
  "Sleeve Length": ["sleeveLength", "sleeve"],
  "Dupatta Length": ["dupattaLength"],
  "Dupatta Width": ["dupattaWidth"]
};

const CUSTOM_PRESET_FIELDS = [
  "Full Length",
  "Shoulder",
  "Chest",
  "Waist",
  "Hip",
  "Armhole",
  "Front Neck Depth",
  "Back Neck Depth",
  "Collar Neck",
  "Short Sleeve – Round",
  "Full Sleeve – Round",
  "Shrug Length",
  "Salwar Pant Length",
  "Thigh Round",
  "Ankle Round"
]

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
let pendingEmptyBypassKey = "";
let dialogResolve = null;
let modalCloseTimer = null;
let currentViewId = "loginView";
let backgroundSyncTimer = null;
let debouncedSyncTimeout = null;

// Staged fitting records inside the New Fitting form before clicking "Save Fitting Record"
let stagedFittingRecords = {};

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
    if (event.key === "Escape") {
      closeProfileMenu();
      if (isAppDialogOpen()) closeDialog(false);
      else if (isEditModalOpen()) dismissEditModal();
    }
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

// ---- In use, or idle? Timed refreshes run only while someone is using the app: it is on screen and
// was touched (tap, typing, scrolling) in the last 5 minutes. On coming back after a pause the app
// syncs once straight away and the timers carry on from there. Changes made on this device that
// haven't reached the cloud yet are still sent while idle, so nothing is left waiting.
const IDLE_AFTER_MS = 5 * 60 * 1000;
let lastActivityAt = Date.now();
window.appIsActive = () => document.visibilityState === "visible" && Date.now() - lastActivityAt < IDLE_AFTER_MS;
function resumeAfterIdle() {
  triggerImmediateSync();
  if (typeof window.refreshNotifications === "function") window.refreshNotifications();
  if (currentViewId === "hubView") refreshHomeBilling();                    // only if its figures are old
  if (currentViewId === "billingView") mountBillingBook();                  // reloads only data older than a minute
}
function noteActivity() {
  const wasIdle = Date.now() - lastActivityAt >= IDLE_AFTER_MS;
  lastActivityAt = Date.now();
  if (wasIdle && document.visibilityState === "visible") resumeAfterIdle();
}
["pointerdown", "keydown", "wheel", "touchstart", "scroll"].forEach(ev => window.addEventListener(ev, noteActivity, { passive: true, capture: true }));
async function hasUnsentChanges() {
  try {
    const counts = await Promise.all([db.customers, db.measurements, db.customMeasurements, db.customerLinks, db.users]
      .map(t => t.where("syncStatus").equals("pending").count()));
    return counts.some(n => n > 0);
  } catch (_) { return false; }
}

function startBackgroundSyncLoop() {
  if (backgroundSyncTimer) clearInterval(backgroundSyncTimer);
  backgroundSyncTimer = setInterval(async () => {
    if (window.appIsActive()) { triggerImmediateSync(); return; }
    if (await hasUnsentChanges()) triggerImmediateSync();      // idle: only send what's waiting
  }, AUTO_SYNC_INTERVAL_MS);

  // Back on screen (or the window focused again): counts as activity, so everything resumes
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") { lastActivityAt = Date.now(); resumeAfterIdle(); }
  });
  window.addEventListener("focus", () => {
    lastActivityAt = Date.now();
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
    requestAnimationFrame(() => { backdrop.classList.add("open"); syncPopupScrollLock(); });
  });
}

function closeDialog(resultValue = false) {
  const backdrop = document.getElementById("appDialogBackdrop");
  backdrop.classList.remove("open");
  syncPopupScrollLock();
  if (dialogResolve) {
    const fn = dialogResolve;
    dialogResolve = null;
    fn(resultValue);
  }
}

// iPad (iPadOS reports itself as a Mac, so also check for a touch screen). On iPad the system
// share menu opens as a pop-over pinned near the top of the window, often cut off in home-screen
// apps, and a web page can't move it, so iPad uses the app's own centred buttons instead.
function isIPadDevice() {
  return /iPad/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

// Opens a WhatsApp link (https://wa.me/…) from a tap. On iPad/iPhone this opens the WhatsApp
// app directly (no "Open in WhatsApp?" question, unlike whatsapp:// links), but leaves a blank
// browser window behind; that window is closed again once WhatsApp has taken over.
// Must be called straight from the tap (browsers block windows opened later).
function openWhatsAppLink(url) {
  // Computers: a normal new tab (it becomes WhatsApp Web, so it must stay open)
  const appleTouch = isIPadDevice() || /iPhone|iPod/.test(navigator.userAgent);
  if (!appleTouch) return Boolean(window.open(url, "_blank", "noopener"));
  const w = window.open(url, "_blank");
  if (!w) return false;
  try { w.opener = null; } catch { /* cross-origin already */ }
  const closeLeftover = () => { try { if (!w.closed) w.close(); } catch { /* not ours to close */ } };
  const onReturn = () => {
    if (document.visibilityState !== "visible") return;
    document.removeEventListener("visibilitychange", onReturn);
    closeLeftover();
  };
  document.addEventListener("visibilitychange", onReturn);
  setTimeout(closeLeftover, 4000); // WhatsApp has opened by then
  return true;
}

// ---- Share panel for computers. On a computer, the browser's share function opens the Windows
// share window, which Windows places itself (near the top or side of the browser) and a web page
// can't move. So computers get this centred panel in the app instead, with the usual choices one
// tap away; "More apps" still opens the Windows share window for anything else.
// Phones keep their own share sheet (it slides up from the bottom, which is where it belongs).
const usesPhoneShareSheet = () => window.matchMedia("(pointer: coarse)").matches && !isIPadDevice();
const SHARE_ICONS = {
  whatsapp: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>',
  email: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  copy: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
  download: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/></svg>',
  more: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
};
// options: [{ value, label, hint, icon }] → resolves to the chosen value, or false if closed.
// The choice is acted on straight away, inside the browser's time limit for using the tap.
function chooseShareTarget({ title, note = "", options }) {
  return showDialog({
    title,
    badgeText: tx("Share"),
    bodyHtml: `${note ? `<p class="share-chooser-note">${escapeHtml(note)}</p>` : ""}
      <div class="share-chooser">
        ${options.map(o => `
          <button type="button" class="share-chooser-btn" onclick="closeDialog('${o.value}')">
            <span class="share-chooser-icon is-${o.icon}">${SHARE_ICONS[o.icon] || ""}</span>
            <span class="share-chooser-text">
              <span class="share-chooser-label">${escapeHtml(o.label)}</span>
              ${o.hint ? `<span class="share-chooser-hint">${escapeHtml(o.hint)}</span>` : ""}
            </span>
          </button>`).join("")}
      </div>`,
    buttons: [{ label: tx("Cancel"), value: false, primary: false }],
  });
}
// A phone number as WhatsApp wants it: digits with the country code (10-digit Indian numbers get 91)
function whatsAppNumber(phone) {
  let d = String(phone || "").replace(/\D+/g, "");
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  if (d.length === 10) d = `91${d}`;
  return d.length >= 11 ? d : "";
}

// Small notice at the bottom of the screen that goes away by itself (never blocks anything).
function showAppToast(text, kind = "info", ms = 6000) {
  let el = document.getElementById("appToast");
  if (!el) {
    el = document.createElement("div");
    el.id = "appToast";
    el.className = "app-toast";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    el.addEventListener("click", () => el.classList.remove("show"));
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.dataset.kind = kind;
  el.classList.add("show");
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove("show"), ms);
}
// After a save: point out values that look unusually small (a possible typo), without asking first.
function noteSmallValues(cautions) {
  if (!cautions || !cautions.length) return;
  const list = cautions.map(c => `${c.fieldName} ${c.entered}`).join(", ");
  showAppToast(t("savedSmallValues", { list }), "warn", 9000);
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
  if (garment === "All") return t("garmentAll");
  if (garment === "Kurta") return t("garmentKurta");
  if (garment === "CropTop") return t("garmentCropTop");
  if (garment === "Pancha") return t("garmentPancha");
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

  if (document.getElementById("newView")?.classList.contains("active")) {
    refreshGarmentCardBadges(editingCustomerId, null);
    renderStagedFittingsSummary();
    renderFittingHeader();
  }

  // Garment cards on Add client: "{n} measurements" from the actual sheets
  document.querySelectorAll(".garment-option[data-garment]").forEach(card => {
    const g = card.dataset.garment;
    const desc = card.querySelector("span[data-i18n]");
    if (!desc || g === "Custom") return;
    desc.textContent = g === "All" ? `${t("descAll")} · ${t("descCount", { n: GARMENT_TEMPLATES.All.length })}` : t("descCount", { n: (GARMENT_TEMPLATES[g] || []).length });
  });

  // Text written directly in the code (dialogs, sign-in, staff, backups...): i18n-phrases.js
  if (typeof window.applyPhraseTranslations === "function") window.applyPhraseTranslations();
}

function setLanguage(lang) {
  currentLang = lang === "te" ? "te" : "en";
  localStorage.setItem(LANG_STORAGE_KEY, currentLang);
  applyLanguage();
  // The sign-in screen writes its English title in code; redraw it so it can be translated
  // (not during password recovery, which sets its own title).
  if (currentViewId === "loginView" && typeof setAuthMode === "function" && !passwordRecoveryActive) {
    try { setAuthMode(sessionStorage.getItem("fitfolio_auth_mode") || "signin"); } catch { /* storage blocked */ }
  }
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
    hour: "numeric",
    minute: "2-digit"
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
    const emailOk = isValidEmail(val);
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
  if (emailEl) emailEl.textContent = activeUser.displayName || activeUser.email; // the menu shows who you are by name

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
    refreshAccountPhoto();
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
  refreshAccountPhoto();
  await updateQueueStatus();
  scheduleBackgroundSync(100);
}

// The photo in the open "My profile" window (after a change or removal it updates right away)
function refreshAccountPhoto() {
  const el = document.getElementById("acctPhoto");
  if (!el || !activeUser) return;
  el.innerHTML = activeUser.avatarUrl
    ? `<img src="${activeUser.avatarUrl}" alt="${escapeHtml(tx("Profile photo"))}" />`
    : escapeHtml(getUserInitials(activeUser));
  const removeBtn = document.getElementById("acctRemovePhotoBtn");
  if (removeBtn) removeBtn.hidden = !activeUser.avatarUrl;
}

// My profile (profile menu): the signed-in person's own photo, name, email and password, in one
// pop-up over the app, like the account page of other apps. (Photo and password used to be
// separate menu items, and the password one opened the sign-up screen.)
function openAccountSettingsFromMenu() {
  if (!activeUser) return;
  openEditEntityModal({
    badgeText: tx("My profile"),
    title: activeUser.displayName || activeUser.email || "",
    subtitle: "",
    bodyHtml: `
      <div class="acct-view" id="accountSettingsForm">
        <div class="acct-photo-row">
          <span class="acct-photo" id="acctPhoto"></span>
          <div class="acct-photo-actions">
            <button type="button" class="icon-btn" onclick="document.getElementById('avatarFileInput').click()">${escapeHtml(tx("Change photo"))}</button>
            <button type="button" class="icon-btn" id="acctRemovePhotoBtn" onclick="removeProfilePhoto()">${escapeHtml(tx("Remove photo"))}</button>
          </div>
        </div>
        <div class="acct-rows">
          <div class="acct-row" data-field="name"></div>
          <div class="acct-row" data-field="phone"></div>
          <div class="acct-row" data-field="email"></div>
          <div class="acct-row" data-field="password"></div>
        </div>
        <div class="acct-rows" id="acctPasskey" hidden></div>
        <h4 class="acct-section-heading">${escapeHtml(tx("Notifications"))}</h4>
        <div class="acct-rows" id="acctNotify">
          <div class="acct-row"><div class="acct-row-main"><span class="acct-row-value is-empty">${escapeHtml(tx("Loading…"))}</span></div></div>
        </div>
        <div class="field-hint is-error" id="acctNotifyError" hidden></div>
        <div class="modal-actions" style="margin-top:16px;">
          <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(t("btnClose"))}</button>
        </div>
      </div>`
  });
  refreshAccountPhoto();
  ["name", "phone", "email", "password"].forEach(f => renderAccountRow(f));
  renderPasskeyRow();
  loadNotifySettings();
}

// ---------------- Zoho status (profile menu): is the link to Zoho healthy, with Sync now ----------------
// Status of the customers → Zoho Invoice sync (supabase/17–19) with a "Sync now" button and a
// plain explanation of how it works. Any approved staff member can open it.
function openZohoSync() {
  if (!activeUser) return;
  if (!cloudCanBill) return openBillingBook();
  const li = (text) => `<li>${escapeHtml(tx(text))}</li>`;
  clearTimeout(zohoStatusTimer);
  zohoSyncBoostUntil = 0;
  openEditEntityModal({
    badgeText: tx("Zoho status"),
    title: tx("Zoho Invoice status"),
    subtitle: tx("Clients and invoices from this app go to Zoho Invoice automatically."),
    bodyHtml: `
      <div class="acct-view">
        <div class="acct-rows" id="acctZoho">
          <div class="acct-row"><div class="acct-row-main"><span class="acct-row-value is-empty">${escapeHtml(tx("Loading…"))}</span></div></div>
        </div>
        <div class="field-hint is-error" id="zohoSyncError" hidden></div>
        <p class="zoho-live-note" id="zohoLiveNote" aria-live="polite"></p>
        <h4 class="acct-section-heading">${escapeHtml(tx("How it works"))}</h4>
        <ul class="zoho-howto">
          ${li("Clients you add or edit here are sent to Zoho within seconds.")}
          ${li("Name, phone, email, address, PIN code and notes always come from this app.")}
          ${li("Extra emails or phone numbers belong in Zoho as contact persons. The app never changes them.")}
          ${li("An empty field here never clears anything in Zoho.")}
          ${li("Deleting a client here marks them inactive in Zoho. Their invoices are kept.")}
          ${li("Invoices made here are created in Zoho and emailed to the client's current email.")}
          ${li("Sync now sends everything waiting and tries again anything that failed (clients and invoices).")}
          ${li("Changes made in Zoho don't come back to this app, so edit main details here.")}
        </ul>
        <div class="modal-actions" style="margin-top:16px;">
          <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(t("btnClose"))}</button>
        </div>
      </div>`
  });
  editModalOnClose = () => clearTimeout(zohoStatusTimer);
  loadZohoStatus();
}

// The status refreshes by itself while the pop-up is open: every 3 seconds while something is being
// sent (and for a minute after Sync now), otherwise every 20 seconds. It used to load once (and once
// more 8 seconds after Sync now), so it could show an old state until it was opened again.
let zohoStatusTimer = null;
let zohoSyncBoostUntil = 0;
async function loadZohoStatus() {
  clearTimeout(zohoStatusTimer);
  const box = document.getElementById("acctZoho");
  if (!box) return;
  const message = (text) => {
    box.innerHTML = `<div class="acct-row"><div class="acct-row-main"><span class="acct-row-value is-empty">${escapeHtml(text)}</span></div></div>`;
  };
  const again = (ms) => { zohoStatusTimer = setTimeout(() => { if (document.getElementById("acctZoho") === box) loadZohoStatus(); }, ms); };
  if (!supabaseClient || !navigator.onLine) { message(tx("Zoho status needs an internet connection.")); return again(10000); }
  const { data, error } = await supabaseClient.rpc("fitfolio_zoho_status");
  if (document.getElementById("acctZoho") !== box) return;   // closed while loading
  if (error || !data) return message(tx("Zoho status isn't available yet (database update 19-zoho-status.sql)."));
  if (!data.ok) return message(data.reason === "no_billing" ? tx("Zoho status is part of billing: it needs the owner's approval.") : tx("Only approved staff can see the Zoho status."));
  if (!data.configured) return message(tx("Zoho isn't connected yet."));

  const lastRun = data.last_run_at ? new Date(data.last_run_at) : null;
  const stale = !lastRun || Date.now() - lastRun.getTime() > 30 * 60 * 1000;   // runs every 10 minutes
  const failing = Array.isArray(data.failing) ? data.failing : [];
  const invFailing = Array.isArray(data.invoices_failing) ? data.invoices_failing : [];
  const invPending = Number(data.invoices_pending) || 0;
  const busy = data.running || data.pending > 0 || invPending > 0;
  let tone, headline, advice = "";
  if (data.last_problem && /^Zoho sign-in failed/i.test(data.last_problem)) {
    tone = "bad"; headline = tx("Not working: Zoho refused the connection");
    advice = tx("The owner needs to reconnect Zoho. Nothing is lost: all changes are sent once it's fixed.");
  } else if (data.last_problem) {
    tone = "bad"; headline = tx("Not working: the sync stopped with an error");
    advice = tx("Press Sync now. If it stays red, tell the owner. Nothing is lost: all changes are sent once it's fixed.");
  } else if (stale) {
    tone = "bad"; headline = tx("Not working: the sync hasn't run recently");
    advice = tx("Press Sync now. If it stays red, tell the owner.");
  } else if (failing.length || invFailing.length) {
    tone = "warn"; headline = tx("Working, but some things couldn't be sent");
    advice = tx("Fix what Zoho says below (often the client's email address) and save, then press Sync now.");
  } else if (busy) {
    tone = "warn"; headline = tx("Sending to Zoho…");
    advice = tx("This usually takes a few seconds.");
  } else {
    tone = "ok"; headline = tx("Working: everything is in Zoho");
  }

  const row = (label, value, note = "", noteClass = "acct-row-note-muted") => `
    <div class="acct-row">
      <div class="acct-row-main">
        <span class="acct-row-label">${escapeHtml(label)}</span>
        <span class="acct-row-value">${value}</span>
        ${note ? `<span class="acct-row-note ${noteClass}">${escapeHtml(note)}</span>` : ""}
      </div>
    </div>`;
  const running = Boolean(data.running);
  box.innerHTML = `
    <div class="acct-row">
      <div class="acct-row-main">
        <span class="acct-row-label">${escapeHtml(tx("Status"))}</span>
        <span class="acct-row-value"><span class="zoho-dot is-${tone}" aria-hidden="true"></span>${escapeHtml(headline)}</span>
        ${advice ? `<span class="acct-row-note acct-row-note-muted">${escapeHtml(advice)}</span>` : ""}
        ${data.last_problem ? `<span class="acct-row-note">${escapeHtml(tx("Details:"))} ${escapeHtml(data.last_problem)}</span>` : ""}
      </div>
      <div class="acct-row-btns">
        <button type="button" class="bill-refresh zoho-recheck" id="zohoRecheckBtn" title="${escapeHtml(tx("Check again now"))}" aria-label="${escapeHtml(tx("Check again now"))}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg></button>
        <button type="button" class="icon-btn acct-row-btn" id="zohoSyncNowBtn"${running ? " disabled" : ""}>${escapeHtml(running ? tx("Sync running…") : tx("Sync now"))}</button>
      </div>
    </div>
    ${row(tx("Clients in Zoho"), `${escapeHtml(String(data.synced))} / ${escapeHtml(String(data.active_customers))}`,
          data.pending > 0 ? `${data.pending} ${tx("waiting to be sent")}` : "")}
    ${row(tx("Invoices"), escapeHtml(invPending > 0 ? `${invPending} ${tx("waiting to be sent")}` : invFailing.length ? tx("Some couldn't be sent") : tx("All sent")))}
    ${row(tx("Last sync"), escapeHtml(lastRun ? formatDateTime(data.last_run_at) : tx("Never")),
          tx("Runs every 10 minutes and right after every change."))}
    ${(() => {
      // Zoho's daily allowance (database update 31); after the reset time the full allowance is back
      const q = data.quota;
      if (!q || q.remaining == null) return "";
      const limit = Number(q.limit) || 1000;
      const reset = q.resets_at ? new Date(q.resets_at) : null;
      const left = reset && reset < new Date() ? limit : Number(q.remaining);
      const low = left <= 100;
      return row(tx("Zoho requests left today"),
        `<span class="tabular-nums${low ? " is-bad" : ""}">${escapeHtml(`${left.toLocaleString("en-IN")} / ${limit.toLocaleString("en-IN")}`)}</span>`,
        low ? tx("Running low: Billing pauses when they run out. Resets at midnight (India time).")
            : tx("Zoho's daily allowance for the app. Resets at midnight (India time)."),
        low ? "" : "acct-row-note-muted");
    })()}
    ${failing.map(f => row(tx("Client couldn't be sent"), escapeHtml(f.name), f.error || "", "")).join("")}
    ${invFailing.map(f => row(tx("Invoice couldn't be sent"),
          `${escapeHtml(f.name)}${f.invoice_number ? ` · ${escapeHtml(f.invoice_number)}` : ""} · <span class="tabular-nums">${escapeHtml(inr(f.total))}</span>`,
          `${f.error || ""}${f.updated_at ? ` · ${tx("last try")} ${formatDateTime(f.updated_at)}` : ""}`, "")).join("")}`;

  const live = document.getElementById("zohoLiveNote");
  if (live) live.textContent = `${tx("Updates by itself")} · ${tx("checked")} ${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" })}`;

  document.getElementById("zohoRecheckBtn").addEventListener("click", (e) => {
    e.currentTarget.classList.add("is-spinning");
    loadZohoStatus();
  });
  document.getElementById("zohoSyncNowBtn").addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    const err = document.getElementById("zohoSyncError");
    if (err) err.hidden = true;
    btn.disabled = true;
    btn.textContent = tx("Syncing…");
    const { data: res, error: syncErr } = await supabaseClient.rpc("fitfolio_zoho_sync_now");
    if (syncErr || !res || !res.ok) {
      btn.disabled = false;
      btn.textContent = tx("Sync now");
      if (err) { err.textContent = tx("Couldn't start the sync. Please try again."); err.hidden = false; }
      return;
    }
    zohoSyncBoostUntil = Date.now() + 60000;   // watch closely for the next minute
    again(1500);
  });

  again(!window.appIsActive?.() ? 60000 : busy || Date.now() < zohoSyncBoostUntil ? 3000 : 20000);
}

// ---------------- Invoices (client details → Invoice) ----------------
// Staff list what is being billed. The database checks it and queues it (supabase/23); the
// zoho-sync function creates the invoice in Zoho Invoice and emails it to the client with the
// organisation's Zoho template. Corrections, payments and voiding are done in Zoho.
const INVOICE_MAX_LINES = 30;
const inr = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 }).format(Number(n) || 0);
let invoicePollTimer = null;
let invoiceDraft = null;   // see newInvoiceDraft()

function invoiceReasonText(reason) {
  return ({
    not_staff: tx("Only approved staff can create invoices."),
    not_configured: tx("Zoho isn't connected yet, so invoices can't be created."),
    client_not_online: tx("This client hasn't been saved online yet. Wait for the sync to finish, then try again."),
    client_deleted: tx("This client was deleted."),
    no_email: tx("Add the client's email address first. The invoice is emailed to it."),
    bad_items: tx("Check the lines: each needs a name, a quantity above 0 and a price."),
    bad_total: tx("The invoice total must be more than ₹0."),
    bad_discount: tx("A discount can't be more than 100% or more than the line's price."),
    bad_date: tx("Check the invoice date, terms and due date."),
    too_long: tx("The notes or terms are too long."),
    bad_request: tx("Something went wrong. Please start a new invoice."),
    too_many: tx("Too many invoices in a few minutes. Please wait a little and try again."),
    busy: tx("Zoho is busy with this invoice right now. Try again in a minute."),
    in_zoho: tx("This invoice is already in Zoho. Change or void it in Zoho."),
    not_found: tx("This invoice can't be retried."),
  })[reason] || tx("Something went wrong. Please try again.");
}

// ---- Billing screen (client details → Billing): live from Zoho via the zoho-billing function
// (supabase/26). Account totals, the client's invoices and payments (including ones made in
// Zoho), an invoice card with Zoho's PDF, and recording a payment received. Invoices made in the
// app that haven't reached Zoho yet are listed above, with Try again / Cancel when they get stuck.
const BILLING_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/zoho-billing`;
const PAYMENT_MODES = ["Cash", "UPI", "Bank Transfer", "Card", "Cheque"];
let billing = null;          // { customerId, name, summary, appList, tab }
let billingPdfUrl = null;    // object URL of the PDF being shown (freed when it closes)

function billingReasonText(reason, message) {
  if (reason === "no_billing" && cloudCanBill) setTimeout(() => setBillingAccess(false, "off"), 0);
  return ({
    no_billing: tx("Billing needs the owner's approval. Ask for access on the Billing page."),
    bad_range: tx("Pick a From date on or before the To date."),
    range_too_long: tx("Pick a period of at most 2 years."),
    offline: tx("Billing needs an internet connection."),
    signed_out: tx("Please sign in again."),
    session_ended: tx("Your sign-in ended on another device. Please sign in again."),
    not_staff: tx("Only approved staff can see billing."),
    not_configured: tx("Zoho isn't connected yet."),
    zoho_keys: tx("Zoho refused the connection. The owner needs to renew the Zoho keys."),
    zoho_busy: tx("Zoho is busy. Please try again in a minute."),
    zoho_daily_limit: tx("Zoho's daily limit for the app (1,000 requests a day) is used up. It resets at midnight; figures can be seen in Zoho meanwhile."),
    not_in_zoho: tx("This client isn't in Zoho yet. They're added automatically within a few minutes of being saved."),
    not_found: tx("This invoice isn't in Zoho any more."),
    bad_amount: tx("Enter an amount above ₹0, e.g. 1500."),
    bad_date: tx("Pick a payment date within the last year."),
    bad_mode: tx("Choose how the payment was made."),
    invoice_not_open: tx("One of those invoices is already paid. Refresh and try again."),
    over_balance: tx("That's more than is due on the invoice. Refresh if it was paid in Zoho."),
    over_applied: tx("The amounts on invoices add up to more than the amount received."),
    not_draft: tx("This invoice isn't a draft any more (it was sent or changed in Zoho). Refresh to see it."),
    void: tx("This invoice was voided in Zoho, so it can't be emailed."),
    no_email: tx("Add a valid email for the client first (Edit profile). The invoice is emailed to it."),
    in_progress: tx("This payment is being recorded. Wait a moment, then refresh."),
    too_many: tx("Too many payments in a few minutes. Please wait a little and try again."),
    zoho_error: message ? `${tx("Zoho said:")} ${message}` : tx("Zoho couldn't do that. Please try again."),
  })[reason] || tx("Something went wrong. Please try again.");
}

// Zoho's requests left today (sent with every billing answer). At 100 or fewer, a warning once a day
// on this device; the owner also gets a phone/email alert from the database (update 31).
let zohoLeft = null;
const ZOHO_LOW_KEY = "fitfolio_zoho_low_warned";
function noteZohoLeft(value) {
  if (value === null || value === "" || Number.isNaN(Number(value))) return;
  zohoLeft = Number(value);
  if (zohoLeft > 100) return;
  const today = indiaToday();
  try { if (localStorage.getItem(ZOHO_LOW_KEY) === today) return; localStorage.setItem(ZOHO_LOW_KEY, today); } catch (_) { /* private mode */ }
  showAppToast(`${tx("Only")} ${zohoLeft} ${tx("Zoho requests left today. Billing pauses when they run out; it resets at midnight.")}`, "warn", 9000);
}
// One call to the zoho-billing function, as the signed-in user. Never throws.
async function billingCall(action, body = {}, { raw = false } = {}) {
  if (!supabaseClient || !navigator.onLine) return { ok: false, reason: "offline" };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30000);
  const send = async (jwt) => {
    const res = await fetch(BILLING_FUNCTION_URL, {
      method: "POST", signal: ctrl.signal,
      headers: { Authorization: `Bearer ${jwt}`, apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...body }),
    });
    noteZohoLeft(res.headers.get("x-zoho-left"));
    if (raw && res.ok) return { ok: true, blob: await res.blob() };
    const out = await res.json().catch(() => null);
    return out && typeof out === "object" ? out : { ok: false, reason: "server_error" };
  };
  try {
    const { data } = await supabaseClient.auth.getSession();
    const jwt = data?.session?.access_token;
    if (!jwt) return { ok: false, reason: "signed_out" };
    const out = await send(jwt);
    if (out.reason !== "signed_out") return out;
    // The server no longer knows this session (e.g. ended from another device). A fresh token may
    // fix it; if the refresh is refused too, the session is really over.
    const { data: fresh, error: refreshErr } = await supabaseClient.auth.refreshSession();
    const jwt2 = fresh?.session?.access_token;
    if (refreshErr?.name === "AuthRetryableFetchError") return { ok: false, reason: "offline" };
    if (refreshErr || !jwt2) {
      setTimeout(signOutEndedSession, 0);   // the server refused the refresh too: really over
      return { ok: false, reason: "session_ended" };
    }
    return await send(jwt2);
  } catch (_) {
    return { ok: false, reason: "offline" };
  } finally {
    clearTimeout(timer);
  }
}

const ZOHO_STATUS = {
  paid: ["Paid", "ok"], partially_paid: ["Partially paid", "warn"], overdue: ["Overdue", "bad"],
  sent: ["Unpaid", "warn"], viewed: ["Unpaid", "warn"], unpaid: ["Unpaid", "warn"],
  draft: ["Draft", "muted"], void: ["Void", "muted"],
};
const zohoStatusChip = (status) => {
  const [label, tone] = ZOHO_STATUS[status] || [status ? status.replace(/_/g, " ") : "—", "muted"];
  return `<span class="bill-chip is-${tone}">${escapeHtml(tx(label))}</span>`;
};
const isOpenInvoice = (x) => Number(x.balance) > 0 && !["draft", "void"].includes(x.status);

async function openClientInvoices(customerId, tab = null) {
  if (!cloudCanBill) return openBillingBook();
  const cust = await db.customers.get(customerId);
  if (!cust) return;
  clearTimeout(invoicePollTimer);
  const name = `${cust.firstName || ""} ${cust.lastName || ""}`.trim();
  const keep = billing && billing.customerId === customerId ? billing : null;
  billing = { customerId, name, summary: keep?.summary || null, appList: keep?.appList || [], tab: tab || keep?.tab || "invoices" };
  openEditEntityModal({
    badgeText: tx("Billing"),
    title: name,
    subtitle: tx("Live from Zoho Invoice."),
    bodyHtml: `
      <div class="bill-view" id="billView" data-customer-id="${escapeHtml(cust.id)}">
        <div class="bill-totals" id="billTotals"></div>
        <div class="bill-actions">
          <button type="button" class="icon-btn" id="billPayBtn" onclick="openRecordPayment('${cust.id}')">${escapeHtml(tx("Record payment"))}</button>
          <button type="button" class="btn-couture" onclick="openNewInvoice('${cust.id}')">${escapeHtml(tx("New invoice"))}</button>
        </div>
        <div class="acct-rows bill-pending" id="invList" data-customer-id="${escapeHtml(cust.id)}" hidden></div>
        <div class="field-hint is-error" id="invListError" role="alert" hidden></div>
        <div class="bill-tabs" role="tablist" aria-label="${escapeHtml(tx("Billing"))}">
          <button type="button" role="tab" id="billTabInvoices" data-tab="invoices">${escapeHtml(tx("Invoices"))}</button>
          <button type="button" role="tab" id="billTabPayments" data-tab="payments">${escapeHtml(tx("Payments"))}</button>
          <button type="button" class="bill-refresh" id="billRefresh" title="${escapeHtml(tx("Refresh"))}" aria-label="${escapeHtml(tx("Refresh"))}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>
          </button>
        </div>
        <div class="bill-list" id="billList" role="tabpanel"></div>
        <div class="modal-actions" style="margin-top:16px;">
          <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(t("btnClose"))}</button>
        </div>
      </div>`
  });
  editModalOnClose = () => clearTimeout(invoicePollTimer);
  document.querySelectorAll("#billView [data-tab]").forEach(b => b.addEventListener("click", () => {
    billing.tab = b.dataset.tab;
    renderBilling();
  }));
  document.getElementById("billRefresh").addEventListener("click", async () => { await billingFresh(); loadBilling(); });
  renderBilling();
  loadBilling();
}

// Fresh data: Zoho's account (via the function) and the app's own invoices still on their way
async function loadBilling() {
  const b = billing;
  if (!b) return;
  const refresh = document.getElementById("billRefresh");
  refresh?.classList.add("is-spinning");
  const [summary] = await Promise.all([billingCall("summary", { customer_id: b.customerId }), loadClientInvoices(b.customerId, 0)]);
  if (billing !== b) return;
  refresh?.classList.remove("is-spinning");
  b.summary = summary;
  renderBilling();
}

function renderBilling() {
  const b = billing;
  const totalsBox = document.getElementById("billTotals");
  const listBox = document.getElementById("billList");
  if (!b || !totalsBox || !listBox || document.getElementById("billView")?.dataset.customerId !== b.customerId) return;
  document.querySelectorAll("#billView [role=tab]").forEach(t => {
    const on = t.dataset.tab === b.tab;
    t.setAttribute("aria-selected", String(on));
    t.classList.toggle("is-on", on);
  });
  const s = b.summary;
  const muted = (text) => `<p class="bill-empty">${escapeHtml(text)}</p>`;
  if (!s) {
    totalsBox.innerHTML = `<div class="bill-total is-loading"></div><div class="bill-total is-loading"></div><div class="bill-total is-loading"></div>`;
    listBox.innerHTML = muted(tx("Loading from Zoho…"));
    return;
  }
  const payBtn = document.getElementById("billPayBtn");
  if (payBtn) payBtn.disabled = !s.ok;
  if (!s.ok) {
    totalsBox.innerHTML = "";
    listBox.innerHTML = `<div class="bill-problem">${escapeHtml(billingReasonText(s.reason, s.message))}</div>`;
    return;
  }
  const tt = s.totals || {};
  totalsBox.innerHTML = `
    <div class="bill-total${tt.outstanding > 0 ? " is-due" : ""}">
      <span class="bill-total-label">${escapeHtml(tx("Outstanding"))}</span>
      <span class="bill-total-value tabular-nums">${escapeHtml(inr(tt.outstanding))}</span>
      ${tt.overdue > 0 ? `<span class="bill-total-note">${escapeHtml(inr(tt.overdue))} ${escapeHtml(tx("overdue"))}</span>` : ""}
    </div>
    <div class="bill-total">
      <span class="bill-total-label">${escapeHtml(tx("Received"))}</span>
      <span class="bill-total-value tabular-nums">${escapeHtml(inr(tt.received))}</span>
      ${tt.credits > 0 ? `<span class="bill-total-note">${escapeHtml(inr(tt.credits))} ${escapeHtml(tx("unused credit"))}</span>` : ""}
    </div>
    <div class="bill-total">
      <span class="bill-total-label">${escapeHtml(tx("Invoiced"))}</span>
      <span class="bill-total-value tabular-nums">${escapeHtml(inr(tt.invoiced))}</span>
    </div>`;

  if (b.tab === "payments") {
    const pays = s.payments || [];
    listBox.innerHTML = pays.length ? pays.map(p => `
      <div class="bill-row">
        <div class="bill-row-main">
          <span class="bill-row-title">${escapeHtml(tx("Payment"))} #${escapeHtml(p.payment_number)} <span class="bill-row-sub">· ${escapeHtml(formatInvoiceDay(p.date))}</span> ${paymentStatusChip(p)}</span>
          <span class="bill-row-sub">${escapeHtml(tx(p.mode || "—"))} · ${paymentInvoicesHtml(paymentInvoicesOf(p, s.invoices || []), b.customerId)}${p.reference ? ` · ${escapeHtml(tx("Ref"))} ${escapeHtml(p.reference)}` : ""}</span>
          ${p.unused > 0 ? `<span class="bill-row-sub is-note">${escapeHtml(inr(p.unused))} ${escapeHtml(tx("unused credit"))}</span>` : ""}
          ${p.created ? `<span class="bill-row-time">${escapeHtml(tx("Recorded"))} ${escapeHtml(formatZohoTime(p.created))}</span>` : ""}
        </div>
        <div class="bill-row-end"><span class="bill-row-amount tabular-nums">${escapeHtml(inr(p.amount))}</span></div>
      </div>`).join("") : muted(tx("No payments recorded yet."));
  } else {
    const invs = s.invoices || [];
    listBox.innerHTML = invs.length ? invs.map(x => `
      <button type="button" class="bill-row is-link" onclick="openBillingInvoice('${b.customerId}', '${escapeHtml(x.invoice_id)}')">
        <div class="bill-row-main">
          <span class="bill-row-title">${escapeHtml(x.invoice_number)} ${zohoStatusChip(x.status)}</span>
          <span class="bill-row-sub">${escapeHtml(formatInvoiceDay(x.date))}${x.due_date && isOpenInvoice(x) ? ` · ${escapeHtml(tx("due"))} ${escapeHtml(formatInvoiceDay(x.due_date))}` : ""}</span>
          ${x.created ? `<span class="bill-row-time">${escapeHtml(tx("Created"))} ${escapeHtml(formatZohoTime(x.created))}</span>` : ""}
        </div>
        <div class="bill-row-end">
          <span class="bill-row-amount tabular-nums">${escapeHtml(inr(x.total))}</span>
          ${isOpenInvoice(x) ? `<span class="bill-row-due tabular-nums">${escapeHtml(tx("Due"))} ${escapeHtml(inr(x.balance))}</span>` : ""}
        </div>
        <svg class="bill-row-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
      </button>`).join("") : muted(tx("No invoices in Zoho yet."));
  }
  if (s.more) listBox.insertAdjacentHTML("beforeend", muted(tx("Showing the latest 200. Older ones are in Zoho.")));
}

// ---- One invoice as a card
// customerId "" = someone in Zoho who isn't a client in the app: the invoice and its PDF can be
// viewed; changes (payments, drafts) are made in Zoho, where that contact lives.
async function openBillingInvoice(customerId, invoiceId, backTo = null, opts = {}) {
  const inApp = Boolean(customerId);
  const back = typeof backTo === "function" ? backTo : inApp ? () => openClientInvoices(customerId) : openAllInvoices;
  openEditEntityModal({
    badgeText: tx("Invoice"), title: tx("Loading…"), subtitle: "",
    bodyHtml: `<div class="bill-view" id="billInvoice"><p class="bill-empty">${escapeHtml(tx("Loading from Zoho…"))}</p></div>`,
  });
  setEditModalBack(back);
  const res = await billingCall("invoice", { customer_id: customerId, invoice_id: invoiceId });
  const box = document.getElementById("billInvoice");
  if (!box) return;
  if (!res.ok) {
    box.innerHTML = `<div class="bill-problem">${escapeHtml(billingReasonText(res.reason, res.message))}</div>
      <div class="modal-actions" style="margin-top:16px;"><button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(tx("Back"))}</button></div>`;
    return;
  }
  const v = res.invoice;
  invoiceOnCard = v;
  document.getElementById("editEntityModalTitle").textContent = v.invoice_number;
  document.getElementById("editEntityModalSub").textContent = inApp && billing?.customerId === customerId ? billing.name : (v.customer_name || "");
  const row = (label, value, cls = "") => `<div class="bill-kv${cls}"><span>${escapeHtml(label)}</span><span class="tabular-nums">${escapeHtml(value)}</span></div>`;
  const discountText = (l) => {
    if (!(Number(l.discount_amount) > 0) && !(parseFloat(String(l.discount || "").replace("%", "")) > 0)) return "";
    const d = String(l.discount || "");
    return ` · ${tx("discount")} ${d.endsWith("%") ? d : inr(l.discount_amount || d)}`;
  };
  const open = isOpenInvoice(v);
  box.innerHTML = `
    <div class="bill-card">
      <div class="bill-card-head">
        ${zohoStatusChip(v.status)}
        <span class="bill-card-total tabular-nums">${escapeHtml(inr(v.total))}</span>
      </div>
      <div class="bill-kvs">
        ${row(tx("Invoice date"), formatInvoiceDay(v.date))}
        ${v.due_date ? row(tx("Due date"), formatInvoiceDay(v.due_date)) : ""}
        ${v.payment_terms_label ? row(tx("Terms"), v.payment_terms_label) : ""}
        ${v.created ? row(tx("Created"), formatZohoTime(v.created)) : ""}
        ${v.updated && v.updated !== v.created ? row(tx("Last updated"), formatZohoTime(v.updated)) : ""}
      </div>
      <div class="bill-lines">
        ${(v.lines || []).map(l => `
          <div class="bill-line">
            <div class="bill-line-main">
              <span class="bill-line-name">${escapeHtml(l.name)}</span>
              ${l.description ? `<span class="bill-row-sub">${escapeHtml(l.description)}</span>` : ""}
              <span class="bill-row-sub tabular-nums">${escapeHtml(String(l.quantity))}${l.unit ? ` ${escapeHtml(l.unit)}` : ""} × ${escapeHtml(inr(l.rate))}${escapeHtml(discountText(l))}</span>
            </div>
            <span class="bill-line-amount tabular-nums">${escapeHtml(inr(l.amount))}</span>
          </div>`).join("")}
      </div>
      <div class="bill-kvs is-totals">
        ${row(tx("Sub total"), inr(v.sub_total))}
        ${v.discount_total > 0 ? row(tx("Discount"), `− ${inr(v.discount_total)}`) : ""}
        ${v.tax_total > 0 ? row(tx("Tax"), inr(v.tax_total)) : ""}
        ${v.adjustment ? row(tx("Adjustment"), inr(v.adjustment)) : ""}
        ${row(tx("Total"), inr(v.total), " is-strong")}
        ${v.paid > 0 ? row(tx("Paid"), `− ${inr(v.paid)}`) : ""}
        ${v.credits_applied > 0 ? row(tx("Credits applied"), `− ${inr(v.credits_applied)}`) : ""}
        ${v.write_off > 0 ? row(tx("Written off"), `− ${inr(v.write_off)}`) : ""}
        ${row(tx("Balance due"), inr(v.balance), ` is-strong${v.balance > 0 ? " is-due" : ""}`)}
      </div>
    </div>
    ${(v.payments || []).length ? `
      <h4 class="acct-section-heading">${escapeHtml(tx("Payments received"))}</h4>
      <div class="bill-list">${v.payments.map(p => `
        <div class="bill-row">
          <div class="bill-row-main">
            <span class="bill-row-title">${escapeHtml(formatInvoiceDay(p.date))} <span class="bill-row-sub">· ${escapeHtml(p.mode || "—")}</span></span>
            <span class="bill-row-sub">${escapeHtml(tx("Payment"))} ${escapeHtml(p.payment_number)}${p.reference ? ` · ${escapeHtml(tx("Ref"))} ${escapeHtml(p.reference)}` : ""}</span>
          </div>
          <div class="bill-row-end"><span class="bill-row-amount tabular-nums">${escapeHtml(inr(p.amount))}</span></div>
        </div>`).join("")}</div>` : ""}
    ${v.notes ? `<p class="acct-row-help" style="margin-top:12px;"><b>${escapeHtml(tx("Customer notes"))}:</b> ${escapeHtml(v.notes)}</p>` : ""}
    ${v.terms ? `<p class="acct-row-help"><b>${escapeHtml(tx("Terms and conditions"))}:</b> ${escapeHtml(v.terms)}</p>` : ""}
    ${!inApp ? `<p class="acct-row-help" style="margin-top:12px;">${escapeHtml(tx("Not a client in this app: to record a payment or change this invoice, open it in Zoho."))}</p>`
      : v.status === "draft" ? `<p class="acct-row-help${opts.justCreated ? " inv-ready" : ""}" style="margin-top:12px;">${escapeHtml(opts.justCreated
          ? tx("Invoice created. Send it by email, or share it on WhatsApp or any app.")
          : tx("Not sent yet. Send it by email or share it, or delete it if it isn't needed."))}</p>` : ""}
    <div class="field-hint is-error" id="billInvError" role="alert" hidden></div>
    <div class="modal-actions" style="margin-top:16px;">
      <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(tx("Back"))}</button>
      ${inApp && v.status === "draft" ? `<button type="button" class="icon-btn bill-danger-btn" id="billDeleteDraftBtn"
                onclick="deleteDraftInvoice('${customerId}', '${escapeHtml(v.invoice_id)}', '${escapeJsSingle(v.invoice_number)}')">${escapeHtml(tx("Delete draft"))}</button>` : ""}
      <button type="button" class="icon-btn" id="billPdfBtn" onclick="openInvoicePdf('${customerId}', '${escapeHtml(v.invoice_id)}', '${escapeJsSingle(v.invoice_number)}')">${escapeHtml(tx("View PDF"))}</button>
      <button type="button" class="icon-btn" id="billShareBtn" onclick="shareInvoice('${customerId}', '${escapeHtml(v.invoice_id)}', '${escapeJsSingle(v.invoice_number)}', ${v.status === "draft" && inApp ? "true" : "false"})">${escapeHtml(tx("Share"))}</button>
      ${!inApp || v.status === "void" ? "" : v.status === "draft" ? `<button type="button" class="btn-couture" id="billSendDraftBtn" style="padding:11px 22px; font-size:0.86rem;"
                onclick="sendDraftInvoice('${customerId}', '${escapeHtml(v.invoice_id)}', '${escapeJsSingle(v.invoice_number)}')">${escapeHtml(tx("Send by email"))}</button>`
        : `<button type="button" class="icon-btn" id="billSendDraftBtn"
                onclick="sendDraftInvoice('${customerId}', '${escapeHtml(v.invoice_id)}', '${escapeJsSingle(v.invoice_number)}')">${escapeHtml(tx("Send by email"))}</button>${open ? `<button type="button" class="btn-couture" style="padding:11px 22px; font-size:0.86rem;"
                onclick="openRecordPayment('${customerId}', '${escapeHtml(v.invoice_id)}')">${escapeHtml(tx("Record payment"))}</button>` : ""}`}
    </div>`;
  setEditModalBack(back);
  billingInvoiceBack = back;
}

// Zoho's timestamps ("2026-12-06T15:15:57+0530") as "Dec 06, 2026, 3:15 PM". The offset gets its colon
// added first: some browsers (Safari) can't read "+0530".
function formatZohoTime(z) {
  if (!z) return "—";
  return formatDateTime(String(z).replace(/([+-]\d{2})(\d{2})$/, "$1:$2"));
}
const zohoTimeValue = (z) => Date.parse(String(z || "").replace(/([+-]\d{2})(\d{2})$/, "$1:$2")) || 0;

// ---- Email an invoice (a draft, or again after it was shared), or delete a draft (asked first;
// sent invoices are never deleted)
let billingInvoiceBack = null;
async function sendDraftInvoice(customerId, invoiceId, number) {
  const cust = await db.customers.get(customerId);
  const email = (cust?.email || "").trim();
  if (!email) return showDialog({ title: tx("Add the client's email first"), bodyHtml: `<p>${escapeHtml(tx("The invoice is emailed to the client. Add their email in Edit profile, then send it."))}</p>`, badgeType: "warn" });
  const ok = await showDialog({
    title: `${tx("Send")} ${number}?`,
    bodyHtml: `<p>${escapeHtml(tx("Zoho will email this invoice to"))} <b>${escapeHtml(email)}</b>.</p>${invoiceOnCard?.invoice_id === invoiceId && invoiceOnCard.status !== "draft" ? `<p class="acct-row-help">${escapeHtml(tx("It was sent before: this emails the same invoice again."))}</p>` : ""}`,
    badgeType: "info",
    buttons: [{ label: tx("Cancel"), value: false }, { label: tx("Send by email"), value: true, primary: true }],
  });
  if (!ok) return;
  await draftAction("send_draft", customerId, invoiceId, "billSendDraftBtn", tx("Sending…"),
    (r) => `${number} ${tx("sent to")} ${r.sent_to}`);
}
async function deleteDraftInvoice(customerId, invoiceId, number) {
  const ok = await showDialog({
    title: `${tx("Delete draft")} ${number}?`,
    bodyHtml: `<p>${escapeHtml(tx("The draft is deleted in Zoho. It was never sent to the client. This can't be undone."))}</p>`,
    badgeType: "warn",
    buttons: [{ label: tx("Keep it"), value: false }, { label: tx("Delete draft"), value: true, primary: true }],
  });
  if (!ok) return;
  await draftAction("delete_draft", customerId, invoiceId, "billDeleteDraftBtn", tx("Deleting…"),
    () => `${number} ${tx("deleted")}`);
}
async function draftAction(action, customerId, invoiceId, btnId, busyText, doneText) {
  const btn = document.getElementById(btnId);
  const err = document.getElementById("billInvError");
  const buttons = document.querySelectorAll("#billInvoice .modal-actions button");
  buttons.forEach(b => { b.disabled = true; });
  const label = btn?.textContent;
  if (btn) btn.textContent = busyText;
  const res = await billingCall(action, { customer_id: customerId, invoice_id: invoiceId });
  if (!res.ok) {
    buttons.forEach(b => { b.disabled = false; });
    if (btn) btn.textContent = label;
    if (err) { err.textContent = billingReasonText(res.reason, res.message); err.hidden = false; }
    return;
  }
  showAppToast(doneText(res), "info", 5000);
  // Back where it was opened from (a client's Billing or All invoices), with fresh figures
  if (billing && billing.customerId === customerId) billing.summary = null;
  billingChanged();
  const back = billingInvoiceBack;
  billingInvoiceBack = null;
  if (typeof back === "function") back(); else openClientInvoices(customerId);
}

// ---- Share an invoice: the PDF and a message, through the device's own share sheet (the same as the
// measurement link): WhatsApp and every app that can share. A draft is marked sent in Zoho first, so
// the PDF shared is the sent invoice (nothing is emailed). Where the browser can't share files, the
// PDF is downloaded and the message copied.
let invoiceOnCard = null;   // the invoice shown on the card (for the message)
function invoiceShareText(v, clientName) {
  const shop = t("brandName");
  const day = (d) => (d ? formatInvoiceDay(d) : "—");
  return [
    `Hello ${clientName || v.customer_name || ""},`.replace(/ ,$/, ","),
    "",
    `Here are the details of your invoice from ${shop}.`,
    "------------------------------",
    `Invoice Number: ${v.invoice_number}`,
    `Invoice Date: ${day(v.date)}`,
    `Due Date: ${day(v.due_date)}`,
    `Invoice Total: ${inr(v.total)}`,
    `Amount Due: ${inr(v.balance)}`,
    "------------------------------",
    "Scan the qr code in the attached pdf to pay the bill",
    "",
    "If you have any questions, feel free to reply to this message.",
    "",
    "Best regards,",
    shop,
  ].join("\n");
}
async function shareInvoice(customerId, invoiceId, number, isDraft) {
  const btn = document.getElementById("billShareBtn");
  const err = document.getElementById("billInvError");
  const fail = (text) => { if (btn) { btn.disabled = false; btn.textContent = tx("Share"); } if (err) { err.textContent = text; err.hidden = false; } };
  if (err) err.hidden = true;
  if (btn) { btn.disabled = true; btn.textContent = tx("Preparing…"); }
  // 1) A draft becomes a sent invoice in Zoho (so the PDF is the sent one)
  let markedNow = false;
  if (isDraft && customerId) {
    const r = await billingCall("mark_sent", { customer_id: customerId, invoice_id: invoiceId });
    if (!r.ok) return fail(billingReasonText(r.reason, r.message));
    markedNow = !r.already;
    billingChanged();
    if (billing && billing.customerId === customerId) billing.summary = null;
  }
  // 2) The PDF, and the invoice's figures for the message
  const [res, detail] = await Promise.all([
    billingCall("pdf", { customer_id: customerId, invoice_id: invoiceId }, { raw: true }),
    invoiceOnCard && invoiceOnCard.invoice_id === invoiceId ? Promise.resolve({ ok: true, invoice: invoiceOnCard })
      : billingCall("invoice", { customer_id: customerId, invoice_id: invoiceId }),
  ]);
  if (!res.ok) return fail(billingReasonText(res.reason, res.message));
  const v = detail?.ok ? detail.invoice : { invoice_number: number, total: 0, balance: 0 };
  const cust = customerId ? await db.customers.get(customerId) : null;
  const clientName = cust ? `${cust.firstName || ""} ${cust.lastName || ""}`.trim() : (v.customer_name || "");
  const text = invoiceShareText(v, clientName);
  const name = `${String(number || "invoice").replace(/[^A-Za-z0-9_-]/g, "")}.pdf`;
  const file = new File([res.blob], name, { type: "application/pdf" });
  if (btn) { btn.disabled = false; btn.textContent = tx("Share"); }
  if (markedNow) showAppToast(`${number} ${tx("marked as sent")}`, "info", 3500);

  // 3) The device's share sheet with the PDF and the message
  const canShareFile = typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });
  const afterShare = () => { if (markedNow) openBillingInvoice(customerId, invoiceId, billingInvoiceBack); };
  if (canShareFile) {
    const share = () => navigator.share({ files: [file], text, title: `${tx("Invoice")} ${number}` });
    try { await share(); afterShare(); return; } catch (e) {
      if (e?.name === "AbortError") { afterShare(); return; }
      if (e?.name !== "NotAllowedError") return fail(tx("Couldn't share. Try Download PDF instead."));
    }
    // Preparing took a moment, so the browser wants a fresh tap before opening the share sheet
    const go = await showDialog({
      title: `${number} ${tx("is ready to share")}`,
      bodyHtml: `<p>${escapeHtml(tx("The PDF and the message are ready. Tap Share to choose WhatsApp or any app."))}</p>`,
      badgeType: "ok",
      buttons: [{ label: tx("Cancel"), value: false }, { label: tx("Share"), value: true, primary: true }],
    });
    if (go) { try { await share(); } catch (e) { if (e?.name !== "AbortError") return fail(tx("Couldn't share. Try Download PDF instead.")); } }
    afterShare();
    return;
  }
  // No file sharing in this browser: download the PDF and copy the message
  const url = URL.createObjectURL(file);
  const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  let copied = false;
  try { await navigator.clipboard.writeText(text); copied = true; } catch (_) { /* clipboard blocked */ }
  showAppToast(copied ? tx("PDF downloaded and message copied: paste it with the PDF in any app.") : tx("PDF downloaded."), "info", 5000);
  afterShare();
}

// ---- Zoho's PDF of an invoice, shown in the app
async function openInvoicePdf(customerId, invoiceId, number) {
  const btn = document.getElementById("billPdfBtn");
  const err = document.getElementById("billInvError");
  if (btn) { btn.disabled = true; btn.textContent = tx("Opening…"); }
  const res = await billingCall("pdf", { customer_id: customerId, invoice_id: invoiceId }, { raw: true });
  if (!res.ok) {
    if (btn) { btn.disabled = false; btn.textContent = tx("View PDF"); }
    if (err) { err.textContent = billingReasonText(res.reason, res.message); err.hidden = false; }
    return;
  }
  if (billingPdfUrl) URL.revokeObjectURL(billingPdfUrl);
  billingPdfUrl = URL.createObjectURL(new Blob([res.blob], { type: "application/pdf" }));
  const file = `${String(number || "invoice").replace(/[^A-Za-z0-9_-]/g, "")}.pdf`;
  openEditEntityModal({
    badgeText: tx("Invoice PDF"), title: number, subtitle: "",
    bodyHtml: `
      <div class="bill-pdf-pages" id="billPdfPages" aria-label="${escapeHtml(number)}">
        <p class="bill-empty">${escapeHtml(tx("Preparing the PDF…"))}</p>
      </div>
      <p class="bill-pdf-hint">${escapeHtml(tx("Pinch or double-tap a page to zoom. Tap a page to see it full screen."))}</p>
      <div class="modal-actions" style="margin-top:12px;">
        <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(tx("Back"))}</button>
        <a class="icon-btn" href="${billingPdfUrl}" target="_blank" rel="noopener">${escapeHtml(tx("Open in new tab"))}</a>
        <a class="btn-couture" style="padding:11px 22px; font-size:0.86rem;" href="${billingPdfUrl}" download="${escapeHtml(file)}">${escapeHtml(tx("Download"))}</a>
      </div>`,
  });
  setEditModalBack(() => openBillingInvoice(customerId, invoiceId));
  const pageUrls = [];
  editModalOnClose = () => {
    if (billingPdfUrl) { URL.revokeObjectURL(billingPdfUrl); billingPdfUrl = null; }
    pageUrls.forEach(u => URL.revokeObjectURL(u));
  };
  renderPdfPages(res.blob, document.getElementById("billPdfPages"), number, pageUrls);
}

// Zoho's PDF drawn as pictures inside the app (Mozilla PDF.js, loaded the first time it is needed).
// A browser's own PDF viewer in a frame drew the page at its own size (left-aligned with white space
// beside it), caught the scrolling so the screen felt stuck, and on phones showed only a download
// button (Android) or the first page (iPhone). Pictures fill the width, scroll with the pop-up,
// pinch-zoom like the rest of the app, and open full screen on a tap.
const PDFJS_BASE = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build";
let pdfjsLoading = null;
function loadPdfJs() {
  if (!pdfjsLoading) {
    pdfjsLoading = import(`${PDFJS_BASE}/pdf.min.mjs`).then(lib => {
      lib.GlobalWorkerOptions.workerSrc = `${PDFJS_BASE}/pdf.worker.min.mjs`;
      return lib;
    }).catch(err => { pdfjsLoading = null; throw err; });
  }
  return pdfjsLoading;
}

async function renderPdfPages(blob, box, title, pageUrls) {
  if (!box) return;
  const fallback = () => {
    if (!box.isConnected) return;
    box.innerHTML = `<p class="bill-problem">${escapeHtml(tx("This device can't show the PDF here. Use Download or Open in new tab below."))}</p>`;
  };
  let doc;
  try {
    const lib = await loadPdfJs();
    doc = await lib.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise;
  } catch (err) {
    console.warn("PDF preview:", err);
    return fallback();
  }
  if (!box.isConnected) return;
  const pages = Math.min(doc.numPages, 30);
  const pixels = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1)); // sharp enough to zoom into
  const width = Math.max(320, box.clientWidth || 600);
  box.innerHTML = "";
  for (let n = 1; n <= pages; n++) {
    if (!box.isConnected) return;                       // closed while drawing
    const page = await doc.getPage(n);
    const plain = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: (width / plain.width) * pixels });
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
    const url = URL.createObjectURL(await new Promise(r => canvas.toBlob(r, "image/png")));
    pageUrls.push(url);
    const label = pages > 1 ? `${title} · ${tx("page")} ${n} / ${pages}` : title;
    const frame = document.createElement("div");
    frame.className = "bill-pdf-page";
    frame.innerHTML = `<img src="${url}" alt="${escapeHtml(label)}" />`;
    box.appendChild(frame);
    const img = frame.querySelector("img");
    const zoom = enablePinchZoom(img, { doubleTap: true });
    img.addEventListener("click", () => {
      if (zoom?.justGestured() || zoom?.isZoomed()) return;  // end of a pinch, or reading zoomed in
      openPhotoViewer(url, label, { card: true });
    });
  }
  if (doc.numPages > pages) {
    box.insertAdjacentHTML("beforeend", `<p class="bill-empty">${escapeHtml(tx("Only the first 30 pages are shown. Download the PDF to see all of it."))}</p>`);
  }
  doc.destroy();
}

// Something changed in Zoho from the app (payment, invoice, draft sent or deleted): the Billing page
// and the Home card read Zoho again the next time they are shown, instead of keeping figures for a
// minute (Billing) or three (Home). The screen the action returns to always reloads straight away.
function billingChanged() {
  if (allInvoices) allInvoices.at = 0;
  if (allPayments) allPayments.at = 0;
  if (billOverview) billOverview.at = 0;
  homeBillingAt = 0;
}

// ---- Record a payment received
let paymentDraft = null;   // { customerId, requestId }

// Split a payment over invoices: oldest first (an invoice opened from its own card comes first).
// Used to fill the Payment boxes when the amount received is typed, as Zoho does.
function paymentSpread(open, amount, firstId = "") {
  const order = [...open].sort((a, b) => ((b.invoice_id === firstId) - (a.invoice_id === firstId))
    || (a.date + a.invoice_number).localeCompare(b.date + b.invoice_number));
  const out = {};
  let left = round2(amount > 0 ? amount : 0);
  for (const x of order) {
    const take = round2(Math.min(left, Number(x.balance) || 0));
    out[x.invoice_id] = take > 0 ? take : 0;
    left = round2(left - out[x.invoice_id]);
  }
  return out;
}

// Record payment works like Zoho's: the amount received, then every unpaid invoice with its own
// Payment box (filled oldest first as the amount is typed, and changeable one by one, e.g. pay
// invoices 1 and 3 and leave 2). What isn't put on an invoice is kept as the client's credit.
async function openRecordPayment(customerId, invoiceId = "") {
  if (!(billing && billing.customerId === customerId && billing.summary?.ok)) {
    const cust = await db.customers.get(customerId);
    if (!cust) return;
    const summary = await billingCall("summary", { customer_id: customerId });
    billing = { customerId, name: `${cust.firstName || ""} ${cust.lastName || ""}`.trim(), summary, appList: [], tab: "invoices" };
    if (!summary.ok) return openClientInvoices(customerId);
  }
  const b = billing;
  const s = b.summary;
  const open = (s.invoices || []).filter(isOpenInvoice)
    .sort((a, x) => (a.date + a.invoice_number).localeCompare(x.date + x.invoice_number));
  const totalDue = round2(open.reduce((sum, x) => sum + (Number(x.balance) || 0), 0));
  paymentDraft = { customerId, requestId: crypto.randomUUID(), open };
  const today = indiaToday();
  const rowsHtml = open.map(x => `
    <div class="pay-inv" data-inv="${escapeHtml(x.invoice_id)}">
      <div class="pay-inv-info">
        <span class="pay-inv-no">${escapeHtml(x.invoice_number)}</span>
        <span class="pay-inv-sub">${escapeHtml(formatInvoiceDay(x.date))}${x.due_date ? ` · ${escapeHtml(tx("due"))} ${escapeHtml(formatInvoiceDay(x.due_date))}` : ""}</span>
        <span class="pay-inv-sub tabular-nums">${escapeHtml(tx("Amount"))} ${escapeHtml(inr(x.total))} · <b>${escapeHtml(tx("Due"))} ${escapeHtml(inr(x.balance))}</b></span>
      </div>
      <div class="pay-inv-pay">
        <input class="lux-input tabular-nums pay-inv-input" data-amount="2" inputmode="decimal" autocomplete="off" placeholder="0.00"
               aria-label="${escapeHtml(`${tx("Payment for")} ${x.invoice_number}`)}" />
        <button type="button" class="pay-inv-full">${escapeHtml(tx("Pay in full"))}</button>
      </div>
    </div>`).join("");
  openEditEntityModal({
    badgeText: tx("Record payment"),
    title: b.name,
    subtitle: s.totals?.outstanding > 0 ? `${tx("Outstanding")} ${inr(s.totals.outstanding)}` : tx("Nothing outstanding. A payment is kept as credit."),
    bodyHtml: `
      <form class="inv-form" id="payForm" novalidate onsubmit="savePayment(event)">
        <p class="acct-row-help" style="margin:0 0 14px;">${escapeHtml(tx("Note money you have already received (full, part or advance). It's saved in Zoho; no money is taken here."))}</p>
        <div class="inv-meta">
          <div class="floating-field">
            <label for="payAmount">${escapeHtml(tx("Amount received (₹)"))}</label>
            <input id="payAmount" class="lux-input tabular-nums" data-amount="2" inputmode="decimal" autocomplete="off" placeholder="0.00" />
            ${totalDue > 0 ? `<label class="pay-full" for="payFull"><input type="checkbox" id="payFull" /> <span>${escapeHtml(`${tx("Received full amount")} (${inr(totalDue)})`)}</span></label>` : ""}
          </div>
          <div class="floating-field">
            <label for="payDate">${escapeHtml(tx("Payment date"))}</label>
            <input id="payDate" type="date" class="lux-input" value="${today}" min="${addDays(today, -365)}" max="${today}" />
          </div>
          <div class="floating-field">
            <label for="payMode">${escapeHtml(tx("Payment mode"))}</label>
            <select id="payMode" class="lux-input">${PAYMENT_MODES.map(m => `<option value="${m}">${escapeHtml(tx(m))}</option>`).join("")}</select>
          </div>
          <div class="floating-field">
            <label for="payRef">${escapeHtml(tx("Reference (optional)"))}</label>
            <input id="payRef" class="lux-input" maxlength="50" autocomplete="off" placeholder="${escapeHtml(tx("e.g. UPI transaction ID"))}" />
          </div>
          <div class="floating-field pay-notes-field">
            <label for="payNotes">${escapeHtml(tx("Notes (optional)"))}</label>
            <input id="payNotes" class="lux-input" maxlength="500" autocomplete="off" />
          </div>
        </div>
        ${open.length ? `
        <div class="pay-invs-head">
          <h4 class="acct-section-heading" style="margin:0;">${escapeHtml(tx("Unpaid invoices"))}</h4>
          <button type="button" class="pay-clear" id="payClear">${escapeHtml(tx("Clear applied amount"))}</button>
        </div>
        <div class="pay-invs" id="payInvs">${rowsHtml}</div>` : ""}
        <div class="bill-plan" id="payPlan" aria-live="polite"></div>
        <div class="field-hint is-error" id="payError" role="alert" hidden></div>
        <div class="modal-actions" style="margin-top:12px;">
          <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(t("btnNoCancel"))}</button>
          <button type="submit" class="btn-couture" id="paySaveBtn" style="padding:11px 22px; font-size:0.86rem;">${escapeHtml(tx("Record payment"))}</button>
        </div>
      </form>`,
  });
  setEditModalBack(() => invoiceId ? openBillingInvoice(customerId, invoiceId) : openClientInvoices(customerId));

  const amountEl = document.getElementById("payAmount");
  const fullEl = document.getElementById("payFull");
  const rowInput = (id) => document.querySelector(`.pay-inv[data-inv="${CSS.escape(id)}"] .pay-inv-input`);
  const fmt = (n) => (n > 0 ? String(round2(n)) : "");
  const spreadInto = (amt) => {
    const plan = paymentSpread(open, amt, invoiceId);
    open.forEach(x => { rowInput(x.invoice_id).value = fmt(plan[x.invoice_id]); });
  };
  const update = () => {
    const amt = parseInvoiceAmount(amountEl.value) ?? 0;
    if (fullEl) fullEl.checked = amt > 0 && amt === totalDue;
    const used = round2(open.reduce((sum, x) => sum + (parseInvoiceAmount(rowInput(x.invoice_id).value) ?? 0), 0));
    open.forEach(x => {
      const v = parseInvoiceAmount(rowInput(x.invoice_id).value) ?? 0;
      rowInput(x.invoice_id).classList.toggle("field-error", v > Number(x.balance));
    });
    const over = round2(used - amt);
    const box = document.getElementById("payPlan");
    if (!(amt > 0) && !(used > 0)) { box.innerHTML = ""; return; }
    box.innerHTML = `
      <div class="bill-kv"><span>${escapeHtml(tx("Amount received"))}</span><span class="tabular-nums">${escapeHtml(inr(amt))}</span></div>
      ${open.length ? `<div class="bill-kv"><span>${escapeHtml(tx("Used for invoices"))}</span><span class="tabular-nums">${escapeHtml(inr(used))}</span></div>` : ""}
      ${over > 0
        ? `<div class="bill-kv is-bad"><span>${escapeHtml(tx("More than received by"))}</span><span class="tabular-nums">${escapeHtml(inr(over))}</span></div>`
        : round2(amt - used) > 0 ? `<div class="bill-kv"><span>${escapeHtml(tx("Kept as credit (advance)"))}</span><span class="tabular-nums">${escapeHtml(inr(round2(amt - used)))}</span></div>` : ""}`;
  };
  amountEl.addEventListener("input", () => { spreadInto(parseInvoiceAmount(amountEl.value) ?? 0); update(); });
  fullEl?.addEventListener("change", () => {
    amountEl.value = fullEl.checked ? String(totalDue) : "";
    spreadInto(fullEl.checked ? totalDue : 0);
    update();
  });
  document.getElementById("payInvs")?.addEventListener("input", update);
  document.getElementById("payInvs")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".pay-inv-full");
    if (!btn) return;
    const id = btn.closest(".pay-inv").dataset.inv;
    const inv = open.find(x => x.invoice_id === id);
    rowInput(id).value = String(round2(Number(inv.balance)));
    // Like Zoho: the amount received grows to cover what is now put on invoices
    const used = round2(open.reduce((sum, x) => sum + (parseInvoiceAmount(rowInput(x.invoice_id).value) ?? 0), 0));
    if (used > (parseInvoiceAmount(amountEl.value) ?? 0)) amountEl.value = String(used);
    update();
  });
  document.getElementById("payClear")?.addEventListener("click", () => {
    open.forEach(x => { rowInput(x.invoice_id).value = ""; });
    update();
  });
  // Opened from an invoice's card: that invoice is marked (and filled first), nothing is filled in by itself
  if (invoiceId && open.some(x => x.invoice_id === invoiceId)) rowInput(invoiceId).closest(".pay-inv").classList.add("is-focus");
  update();
}

async function savePayment(e) {
  e.preventDefault();
  const d = paymentDraft;
  const btn = document.getElementById("paySaveBtn");
  const err = document.getElementById("payError");
  if (!d || !btn || btn.disabled) return;
  const fail = (text) => { btn.disabled = false; btn.textContent = tx("Record payment"); err.textContent = text; err.hidden = false; };
  const amount = parseInvoiceAmount(document.getElementById("payAmount").value);
  const date = document.getElementById("payDate").value;
  const today = indiaToday();
  if (amount === null || amount <= 0 || amount > 100000000) return fail(billingReasonText("bad_amount"));
  if (!date || date > today || date < addDays(today, -365)) return fail(billingReasonText("bad_date"));
  const allocations = [];
  for (const x of d.open) {
    const input = document.querySelector(`.pay-inv[data-inv="${CSS.escape(x.invoice_id)}"] .pay-inv-input`);
    const text = input ? input.value.trim() : "";
    if (!text) continue;
    const v = parseInvoiceAmount(text);
    if (v === null) { input.focus(); return fail(billingReasonText("bad_amount")); }
    if (v > Number(x.balance)) { input.focus(); return fail(`${x.invoice_number}: ${billingReasonText("over_balance")}`); }
    if (v > 0) allocations.push({ invoice_id: x.invoice_id, amount: v });
  }
  if (round2(allocations.reduce((sum, a) => sum + a.amount, 0)) > amount) return fail(billingReasonText("over_applied"));
  err.hidden = true;
  btn.disabled = true;
  btn.textContent = tx("Recording…");
  const res = await billingCall("record_payment", {
    customer_id: d.customerId, request_id: d.requestId, amount, date,
    mode: document.getElementById("payMode").value,
    allocations,
    reference: document.getElementById("payRef").value.trim(),
    notes: document.getElementById("payNotes").value.trim(),
  });
  // A dropped connection may still have recorded it: pressing again sends the same request id,
  // which is recognised, so the payment is never recorded twice.
  if (!res.ok) return fail(billingReasonText(res.reason, res.message));
  paymentDraft = null;
  if (billing && billing.customerId === d.customerId) billing.summary = null;
  billingChanged();
  await openClientInvoices(d.customerId, "payments");
  const pend = document.getElementById("invListError");
  if (pend) {
    const appliedText = (res.applied || []).map(a => `${a.invoice_number} ${inr(a.amount)}`).join(", ");
    pend.textContent = `${tx("Payment recorded")}${res.payment_number ? ` (${res.payment_number})` : ""}${appliedText ? ` · ${appliedText}` : ""}${res.unused > 0 ? ` · ${inr(res.unused)} ${tx("kept as credit")}` : ""}`;
    pend.classList.remove("is-error");
    pend.classList.add("is-success");
    pend.hidden = false;
  }
}

// Invoices made in the app that are still on their way to Zoho (or stuck), shown above the
// Zoho list. Ones already in Zoho appear in the Zoho list itself.
async function loadClientInvoices(customerId, polls) {
  clearTimeout(invoicePollTimer);
  const box = document.getElementById("invList");
  if (!box || box.dataset.customerId !== customerId || !supabaseClient || !navigator.onLine) return;
  const { data, error } = await supabaseClient.rpc("fitfolio_invoice_list", { p_customer_id: customerId });
  if (document.getElementById("invList") !== box) return;     // the pop-up changed while loading
  if (error || !data || !data.ok) { box.hidden = true; return; }
  const all = Array.isArray(data.invoices) ? data.invoices : [];
  const list = all.filter(inv => ["queued", "created", "failed"].includes(inv.status));
  const wasPending = box.dataset.pending === "1";
  box.dataset.pending = list.length ? "1" : "";
  box.hidden = !list.length;
  // Something just reached Zoho: show it in the Zoho list
  if (wasPending && !list.length && polls > 0) { billingChanged(); billingFresh().then(loadBilling); return; }
  box.innerHTML = list.map(inv => {
    const lines = Array.isArray(inv.items) ? inv.items : [];
    const what = lines.map(l => l.name).join(", ");
    const giveUp = inv.status === "failed" || inv.stuck;
    let tone = "warn";
    let state = inv.status === "created" ? tx("In Zoho, emailing…") : inv.send_email === false ? tx("Saving draft in Zoho…") : tx("Creating in Zoho…");
    let note = inv.error ? `${tx("Retrying by itself:")} ${inv.error}` : tx("This usually takes under a minute.");
    if (giveUp) {
      tone = "bad"; state = tx("Couldn't send"); note = inv.error || "";
    }
    if (inv.error && inv.in_zoho) note += ` · ${tx("It's in Zoho as a draft: Try again sends it to the client's current email, or open it in the list below to delete it.")}`;
    if (giveUp) {
      // shown above
    } else if (inv.client_error === "waiting") {
      note = tx("Waiting for this client to be added to Zoho first.");
    } else if (inv.client_error) {
      tone = "bad";
      note = `${tx("This client couldn't be added to Zoho, so the invoice is waiting. Fix the client's details and save:")} ${inv.client_error}`;
    }
    // "Try again" is there as soon as something went wrong (not only after it stopped retrying by
    // itself); Cancel only for one that never reached Zoho
    const btns = giveUp || inv.error ? `
      <div class="acct-row-btns">
        <button type="button" class="icon-btn acct-row-btn" onclick="retryInvoice('${escapeHtml(inv.id)}', '${customerId}', this)">${escapeHtml(tx("Try again"))}</button>
        ${!inv.in_zoho && giveUp ? `<button type="button" class="icon-btn acct-row-btn" onclick="cancelInvoice('${escapeHtml(inv.id)}', '${customerId}', this)">${escapeHtml(tx("Cancel"))}</button>` : ""}
      </div>` : "";
    return `
      <div class="acct-row">
        <div class="acct-row-main">
          <span class="acct-row-label">${escapeHtml(inv.invoice_number || tx("New invoice"))} · ${escapeHtml(inv.invoice_date ? formatInvoiceDay(inv.invoice_date) : formatDateOnly(inv.created_at))} · ${escapeHtml(tx("made"))} ${escapeHtml(formatDateTime(inv.created_at))}</span>
          <span class="acct-row-value"><span class="zoho-dot is-${tone}" aria-hidden="true"></span><span class="tabular-nums">${escapeHtml(inr(inv.total))}</span> · ${escapeHtml(state)}</span>
          ${what ? `<span class="acct-row-note acct-row-note-muted">${escapeHtml(what)}</span>` : ""}
          ${note ? `<span class="acct-row-note">${escapeHtml(note)}</span>` : ""}
        </div>
        ${btns}
      </div>`;
  }).join("");
  // While one is still on its way, check again (for up to about 3 minutes)
  const moving = list.some(inv => (inv.status === "queued" || inv.status === "created") && !inv.stuck);
  if (moving && polls < 36) invoicePollTimer = setTimeout(() => loadClientInvoices(customerId, polls + 1), 5000);
}


// ---- Billing (header → Billing, or the Billing card on Home): a page of its own, like Client records,
// with every client's invoices and payments live from Zoho as two tabs. The last tab used opens next
// time (on this device). An invoice, a client's Billing or Record payment still open as pop-ups over
// it; their Back closes the pop-up and returns here.
const BILLING_TAB_KEY = "fitfolio_billing_tab";
const BILLING_TABS = ["overview", "invoices", "payments"];
const savedBillingTab = () => { try { const v = localStorage.getItem(BILLING_TAB_KEY); return BILLING_TABS.includes(v) ? v : "overview"; } catch (_) { return "overview"; } };
function openBillingBook(tab) {
  if (!activeUser) return;
  if (!cloudCanBill && supabaseClient && navigator.onLine) cloudIsApprovedStaff();
  if (BILLING_TABS.includes(tab)) { try { localStorage.setItem(BILLING_TAB_KEY, tab); } catch (_) { /* private mode */ } }
  const go = () => (currentViewId === "billingView" ? mountBillingBook() : switchView("billingView"));
  if (isEditModalOpen()) {
    closeEditEntityModal();
    // The pop-up's history entry is being removed: change page once that step back is done
    if (modalPopPending) { afterModalPop.push(go); return; }
  }
  go();
}
// Draws the chosen tab into the page (switchView calls this when the Billing page is shown)
function mountBillingBook() {
  document.getElementById("billingSyncBtn")?.toggleAttribute("hidden", !cloudCanBill);
  if (!cloudCanBill) return mountBillingLocked();
  const t = savedBillingTab();
  return t === "payments" ? mountAllPayments() : t === "invoices" ? mountAllInvoices() : mountBillingOverview();
}
// No billing access yet: ask the owner (or see that the request is waiting)
function mountBillingLocked() {
  const page = document.getElementById("billingViewBody");
  if (!page) return;
  const asked = cloudBillStatus === "requested";
  page.innerHTML = `
    <div class="billing-locked">
      <div class="billing-locked-icon" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
      </div>
      <h3>${escapeHtml(asked ? tx("Waiting for the owner's approval") : tx("Billing needs the owner's approval"))}</h3>
      <p>${escapeHtml(asked
        ? tx("You asked for billing access. It opens here as soon as the owner approves it in Staff access.")
        : tx("Invoices, payments and balances are only for staff the owner allows. Ask, and the owner gets a notification to approve it."))}</p>
      <div class="billing-locked-actions">
        ${asked
          ? `<button type="button" class="icon-btn" onclick="requestBillingAccess(false, this)">${escapeHtml(tx("Cancel request"))}</button>
             <button type="button" class="icon-btn" onclick="recheckBillingAccess(this)">${escapeHtml(tx("Check again"))}</button>`
          : `<button type="button" class="btn-couture" onclick="requestBillingAccess(true, this)">${escapeHtml(tx("Ask for access"))}</button>`}
      </div>
      <div class="field-hint is-error" id="billingLockedError" role="alert" hidden></div>
    </div>`;
}
async function requestBillingAccess(on, btn) {
  const err = document.getElementById("billingLockedError");
  if (err) err.hidden = true;
  if (!supabaseClient || !navigator.onLine) { if (err) { err.textContent = tx("This needs an internet connection."); err.hidden = false; } return; }
  if (btn) btn.disabled = true;
  const { data, error } = await supabaseClient.rpc("fitfolio_request_billing", { p_on: on });
  if (error || !data?.ok) {
    if (btn) btn.disabled = false;
    if (err) {
      err.textContent = /fitfolio_request_billing|function|schema cache/i.test(error?.message || "")
        ? tx("Billing access isn't set up yet (database update 28-billing-permission.sql).")
        : tx("Couldn't send this. Please try again.");
      err.hidden = false;
    }
    return;
  }
  if (on && data.bill_status === "requested") showAppToast(tx("Request sent. The owner will approve it in Staff access."), "info", 5000);
  setBillingAccess(data.bill_status === "on", data.bill_status);
}
async function recheckBillingAccess(btn) {
  if (btn) btn.disabled = true;
  await cloudIsApprovedStaff();
  if (btn && btn.isConnected) btn.disabled = false;
  if (!cloudCanBill) showAppToast(tx("Not approved yet."), "info", 3000);
}
function openAllInvoices() { openBillingBook("invoices"); }

// Billing → New invoice / Record payment: pick the client (searchable), then the usual form opens.
// Back from the form (or from this list) returns to the Billing page.
async function chooseBillingClient(kind) {
  if (!cloudCanBill) return openBillingBook();
  const clients = await getActiveCustomers();
  const forPayment = kind === "payment";
  const optionsHtml = `<option value="" selected></option>` + clients.map(c => {
    const pref = c.preferredName ? ` (${c.preferredName})` : "";
    return `<option value="${escapeHtml(c.id)}" ${clientOptionData(c)}>${escapeHtml(`${c.firstName || ""} ${c.lastName || ""}`.trim())}${escapeHtml(pref)} — ${escapeHtml(c.phone || "")}</option>`;
  }).join("");
  openEditEntityModal({
    badgeText: tx(forPayment ? "Record payment" : "New invoice"),
    title: tx(forPayment ? "Who paid?" : "Who is the invoice for?"),
    subtitle: tx("Search by name or phone."),
    bodyHtml: `
      <div class="floating-field">
        <label for="billPickClient" class="visually-hidden">${escapeHtml(tx("Client"))}</label>
        <select id="billPickClient" class="lux-input">${optionsHtml}</select>
      </div>
      ${clients.length ? "" : `<p class="bill-empty">${escapeHtml(tx("No clients yet. Add a client first."))}</p>`}
      <div class="modal-actions" style="margin-top:14px;">
        <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(tx("Back"))}</button>
      </div>`,
  });
  const sel = document.getElementById("billPickClient");
  if (typeof enhanceClientSelect === "function") enhanceClientSelect(sel, { inline: true });
  sel.addEventListener("change", async () => {
    const id = sel.value;
    if (!id) return;
    if (forPayment) await openRecordPayment(id); else await openNewInvoice(id);
    setEditModalBack(() => chooseBillingClient(kind));
  });
  setTimeout(() => document.querySelector("#editEntityModalBody .cpick-search")?.focus(), 60);
}

// Back on a page (Billing, Client records, Add client): the page you came from, Home if none.
// A small history of pages visited; Back steps through it instead of bouncing between two pages.
const pageTrail = [];
function pageBack() {
  let target = "hubView";
  while (pageTrail.length) {
    const v = pageTrail.pop();
    if (v && v !== currentViewId && v !== "loginView") { target = v; break; }
  }
  return switchView(target, { fromBack: true });
}
const billingPageBack = pageBack;
// "Updated 1:58 PM" under the page's Sync now: when Zoho was last read
function setBillingUpdated() {
  const el = document.getElementById("billingUpdated");
  if (el) el.textContent = `${tx("Live from Zoho")} · ${tx("updated")} ${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
}
// Billing → Sync now: sends anything waiting to Zoho (clients, invoices made here), then reads
// invoices and payments again. Money itself always comes from Zoho; this just makes it fresh now.
async function syncBilling(btn) {
  if (!btn || btn.disabled) return;
  btn.disabled = true;
  btn.textContent = tx("Syncing…");
  try {
    if (supabaseClient && navigator.onLine) {
      const { data } = await supabaseClient.rpc("fitfolio_zoho_sync_now");
      // Give anything waiting a moment to reach Zoho before reading it back
      if (data?.ok) await new Promise(r => setTimeout(r, 2500));
    }
    if (allInvoices) allInvoices.at = 0;
    if (allPayments) allPayments.at = 0;
    if (billOverview) billOverview.at = 0;
    homeBillingAt = 0;
    await billingFresh();
    const t = savedBillingTab();
    await (t === "payments" ? loadAllPayments() : t === "invoices" ? loadAllInvoices() : loadBillingOverview());
  } finally {
    btn.disabled = false;
    btn.textContent = tx("Sync now");
  }
}
function openAllPayments() { openBillingBook("payments"); }
function billingBookTabs(active) {
  try { localStorage.setItem(BILLING_TAB_KEY, active); } catch (_) { /* private mode */ }
  const tab = (key, label) => `<button type="button" role="tab" class="${key === active ? "is-on" : ""}" aria-selected="${key === active}"
      ${key === active ? "" : `onclick="openBillingBook('${key}')"`}>${escapeHtml(tx(label))}</button>`;
  // The tab's main action at the end of the row: a new invoice, or a payment received (choose the client first)
  const action = active === "payments"
    ? `<button type="button" class="btn-couture billbook-action" onclick="chooseBillingClient('payment')" title="${escapeHtml(tx("Record payment"))}" aria-label="${escapeHtml(tx("Record payment"))}">+<span class="billbook-action-text"> ${escapeHtml(tx("Record payment"))}</span></button>`
    : `<button type="button" class="btn-couture billbook-action" onclick="chooseBillingClient('invoice')" title="${escapeHtml(tx("New invoice"))}" aria-label="${escapeHtml(tx("New invoice"))}">+<span class="billbook-action-text"> ${escapeHtml(tx("New invoice"))}</span></button>`;
  return `<div class="bill-tabs billbook-tabs" role="tablist" aria-label="${escapeHtml(tx("Billing"))}">${tab("overview", "Overview")}${tab("invoices", "Invoices")}${tab("payments", "Payments")}${action}</div>`;
}

// ---- Billing date ranges (Invoices and Payments lists): All dates, this or last month, this or
// last financial year (April–March), or from–to. Lists hold Zoho's latest 200 of each, so an old
// range may show only part of it (the list says so).
const BILL_RANGES = [
  ["all", "All dates"], ["this_month", "This month"], ["last_month", "Last month"],
  ["this_fy", "This financial year"], ["last_fy", "Last financial year"], ["custom", "From – to"],
];
const blankBillRange = () => ({ kind: "all", from: "", to: "" });
function billRangeBounds(r) {
  if (!r || r.kind === "all") return null;
  const today = indiaToday();
  const y = Number(today.slice(0, 4)), m = Number(today.slice(5, 7));
  const pad = (n) => String(n).padStart(2, "0");
  const monthEnd = (yy, mm) => isoDay(new Date(yy, mm, 0));
  if (r.kind === "this_month") return { from: `${y}-${pad(m)}-01`, to: monthEnd(y, m) };
  if (r.kind === "last_month") { const ly = m === 1 ? y - 1 : y, lm = m === 1 ? 12 : m - 1; return { from: `${ly}-${pad(lm)}-01`, to: monthEnd(ly, lm) }; }
  const fyStart = m >= 4 ? y : y - 1;
  if (r.kind === "this_fy") return { from: `${fyStart}-04-01`, to: `${fyStart + 1}-03-31` };
  if (r.kind === "last_fy") return { from: `${fyStart - 1}-04-01`, to: `${fyStart}-03-31` };
  if (r.kind === "custom") return (r.from || r.to) ? { from: r.from || "", to: r.to || "" } : null;
  return null;
}
const inBillRange = (date, b) => !b || ((!b.from || String(date) >= b.from) && (!b.to || String(date) <= b.to));
function billRangeHtml(id, r) {
  const custom = r.kind === "custom";
  return `<div class="bill-range" id="${id}">
      <label class="visually-hidden" for="${id}Pick">${escapeHtml(tx("Dates"))}</label>
      <select id="${id}Pick" class="lux-input bill-range-pick">
        ${BILL_RANGES.map(([k, label]) => `<option value="${k}"${k === r.kind ? " selected" : ""}>${escapeHtml(tx(label))}</option>`).join("")}
      </select>
      <span class="bill-range-custom"${custom ? "" : " hidden"}>
        <input type="date" class="lux-input" data-k="from" value="${escapeHtml(r.from || "")}" aria-label="${escapeHtml(tx("From"))}" />
        <span aria-hidden="true">–</span>
        <input type="date" class="lux-input" data-k="to" value="${escapeHtml(r.to || "")}" aria-label="${escapeHtml(tx("To"))}" />
      </span>
    </div>`;
}
function wireBillRange(id, r, onChange) {
  const box = document.getElementById(id);
  if (!box) return;
  const pick = box.querySelector(".bill-range-pick");
  const custom = box.querySelector(".bill-range-custom");
  pick.addEventListener("change", () => {
    r.kind = BILL_RANGES.some(([k]) => k === pick.value) ? pick.value : "all";
    custom.hidden = r.kind !== "custom";
    if (r.kind === "custom") custom.querySelector('[data-k="from"]').focus();
    onChange();
  });
  custom.querySelectorAll("input").forEach(inp => inp.addEventListener("change", () => {
    r[inp.dataset.k] = inp.value;
    const other = custom.querySelector(`[data-k="${inp.dataset.k === "from" ? "to" : "from"}"]`);
    if (inp.dataset.k === "from") other.min = inp.value; else other.max = inp.value;
    onChange();
  }));
}

// ---- Billing → Overview: like Zoho's dashboard. What is owed now (current, and overdue by age),
// and sales vs receipts month by month for a financial year (April–March), read live from Zoho.
// The chart is grouped bars (two series, one axis), sales in burgundy and receipts in teal-blue
// (a pair validated for colour-blind readers), with a legend, a tooltip per month and a table view.
let billOverview = null;   // { fy: "this"|"last", data, at, table }
const OVERVIEW_SERIES = [
  { key: "sales", label: "Sales", color: "#9b3150" },
  { key: "receipts", label: "Receipts", color: "#1f7fae" },
];
// ₹ in short Indian form for the chart's axis: 5K, 2.5L, 1.2Cr
function inrShort(n) {
  const v = Math.abs(n);
  const f = (x, u) => `₹${(Math.round(x * 10) / 10).toString().replace(/\.0$/, "")}${u}`;
  if (v >= 1e7) return f(n / 1e7, "Cr");
  if (v >= 1e5) return f(n / 1e5, "L");
  if (v >= 1e3) return f(n / 1e3, "K");
  return `₹${Math.round(n)}`;
}
const monthShort = (ym) => new Date(`${ym}-15T12:00:00`).toLocaleDateString(currentLang === "te" ? "te-IN" : "en-IN", { month: "short" });
const monthLong = (ym) => new Date(`${ym}-15T12:00:00`).toLocaleDateString(currentLang === "te" ? "te-IN" : "en-IN", { month: "long", year: "numeric" });

function mountBillingOverview() {
  const page = document.getElementById("billingViewBody");
  if (!page) return;
  billOverview = { fy: billOverview?.fy || "this", from: billOverview?.from || "", to: billOverview?.to || "", data: billOverview?.data || null, at: billOverview?.at || 0, table: billOverview?.table || false };
  page.innerHTML = `
    <div class="bill-view" id="billOverviewView">
      ${billingBookTabs("overview")}
      <div id="billOverviewBody"><p class="bill-empty">${escapeHtml(tx("Loading from Zoho…"))}</p></div>
    </div>`;
  renderBillingOverview();
  if (!billOverview.data?.ok || Date.now() - billOverview.at > 60000) loadBillingOverview();
}
async function loadBillingOverview() {
  const state = billOverview;
  if (state.fy === "custom" && !(state.from && state.to && state.from <= state.to)) return;   // waiting for both dates
  const data = await billingCall("overview", state.fy === "custom" ? { fy: "custom", from: state.from, to: state.to } : { fy: state.fy });
  if (billOverview !== state) return;
  state.data = data;
  state.at = Date.now();
  if (data?.ok) { setBillingUpdated(); if (state.fy === "this") setHomeBilling(data); }
  renderBillingOverview();
}
function renderBillingOverview() {
  const box = document.getElementById("billOverviewBody");
  const st = billOverview;
  if (!box || !st) return;
  const d = st.data;
  if (!d) { box.innerHTML = `<p class="bill-empty">${escapeHtml(tx("Loading from Zoho…"))}</p>`; return; }
  if (!d.ok) { box.innerHTML = `<div class="bill-problem">${escapeHtml(billingReasonText(d.reason, d.message))}</div>`; return; }
  const r = d.receivables;
  const ageing = [
    ["Current", r.current, false], ["1–15 days", r.d1_15, true], ["16–30 days", r.d16_30, true],
    ["31–45 days", r.d31_45, true], ["Over 45 days", r.d45, true],
  ];
  const fyLabel = (w) => `${tx(w === "last" ? "Last financial year" : "This financial year")}`;
  box.innerHTML = `
    <section class="ov-card">
      <div class="ov-card-head">
        <h4 class="ov-title">${escapeHtml(tx("Total receivables"))}</h4>
        ${r.invoices ? `<button type="button" class="ov-link" onclick="showUnpaidInvoices()">${escapeHtml(`${r.invoices} ${r.invoices === 1 ? tx("unpaid invoice") : tx("unpaid invoices")}`)} →</button>` : ""}
      </div>
      <div class="ov-hero tabular-nums${r.total > 0 ? " is-due" : ""}">${escapeHtml(inr(r.total))}</div>
      ${r.total > 0 ? "" : `<p class="ov-muted">${escapeHtml(tx("Nothing outstanding: every invoice is paid."))}</p>`}
      <div class="ov-ageing">
        ${ageing.map(([label, v, late], i) => `
          <div class="ov-age${late && v > 0 ? " is-late" : ""}">
            ${i === 1 ? `<span class="ov-age-group">${escapeHtml(tx("Overdue"))}</span>` : ""}
            <span class="ov-age-value tabular-nums">${escapeHtml(inr(v))}</span>
            <span class="ov-age-label">${escapeHtml(tx(label))}</span>
          </div>`).join("")}
      </div>
    </section>

    <section class="ov-card">
      <div class="ov-card-head">
        <h4 class="ov-title">${escapeHtml(tx("Sales and receipts"))}</h4>
        <div class="ov-period">
          <select id="ovFy" class="lux-input ov-fy" aria-label="${escapeHtml(tx("Period"))}">
            ${["this", "last"].map(w => `<option value="${w}"${w === st.fy ? " selected" : ""}>${escapeHtml(fyLabel(w))}${w === st.fy ? ` (${escapeHtml(d.fy.label)})` : ""}</option>`).join("")}
            <option value="custom"${st.fy === "custom" ? " selected" : ""}>${escapeHtml(tx("From – to"))}</option>
          </select>
          <span class="bill-range-custom"${st.fy === "custom" ? "" : " hidden"}>
            <input type="date" class="lux-input" id="ovFrom" value="${escapeHtml(st.from)}" max="${escapeHtml(st.to || "")}" aria-label="${escapeHtml(tx("From"))}" />
            <span aria-hidden="true">–</span>
            <input type="date" class="lux-input" id="ovTo" value="${escapeHtml(st.to)}" min="${escapeHtml(st.from || "")}" aria-label="${escapeHtml(tx("To"))}" />
          </span>
        </div>
      </div>
      <div class="ov-totals">
        ${OVERVIEW_SERIES.map(sr => `
          <div class="ov-total">
            <span class="ov-total-label"><i class="ov-key" style="background:${sr.color}"></i>${escapeHtml(tx(`Total ${sr.label.toLowerCase()}`))}</span>
            <span class="ov-total-value tabular-nums">${escapeHtml(inr(d.totals[sr.key]))}</span>
          </div>`).join("")}
        <div class="ov-total">
          <span class="ov-total-label">${escapeHtml(tx("This month"))}</span>
          <span class="ov-total-sub tabular-nums">${escapeHtml(`${inr(d.this_month.sales)} ${tx("sales")} · ${inr(d.this_month.receipts)} ${tx("received")}`)}</span>
        </div>
      </div>
      <div class="ov-chart-wrap" id="ovChartWrap"${st.table ? " hidden" : ""}>
        <div class="ov-legend" aria-hidden="true">${OVERVIEW_SERIES.map(sr => `<span><i class="ov-key" style="background:${sr.color}"></i>${escapeHtml(tx(sr.label))}</span>`).join("")}</div>
        <div class="ov-chart" id="ovChart"></div>
        <div class="ov-tip" id="ovTip" role="status" hidden></div>
      </div>
      <div class="ov-table-wrap" id="ovTable"${st.table ? "" : " hidden"}>
        <table class="ov-table">
          <thead><tr><th>${escapeHtml(tx("Month"))}</th>${OVERVIEW_SERIES.map(sr => `<th>${escapeHtml(tx(sr.label))}</th>`).join("")}</tr></thead>
          <tbody>${d.months.map(m => `<tr><td>${escapeHtml(monthLong(m.month))}</td>${OVERVIEW_SERIES.map(sr => `<td class="tabular-nums">${escapeHtml(inr(m[sr.key]))}</td>`).join("")}</tr>`).join("")}</tbody>
        </table>
      </div>
      <div class="ov-foot">
        <button type="button" class="ov-link" id="ovToggle">${escapeHtml(tx(st.table ? "Show as chart" : "Show as table"))}</button>
        <span class="ov-muted">${escapeHtml(tx("Sales: invoice totals, without drafts or void invoices. Receipts: payments received."))}</span>
      </div>
      ${d.partial ? `<p class="ov-muted">${escapeHtml(tx("A very busy year: only the latest 2,000 invoices or payments are counted. Zoho has the full figures."))}</p>` : ""}
      <p class="ov-muted">${escapeHtml(tx("Expenses aren't shown: the app's Zoho connection can't read expenses."))}</p>
    </section>`;
  document.getElementById("ovFy").addEventListener("change", (e) => {
    st.fy = ["last", "custom"].includes(e.target.value) ? e.target.value : "this";
    if (st.fy === "custom") {
      // Start from this financial year so the boxes aren't empty; change either date to narrow it
      if (!st.from || !st.to) { const b = billRangeBounds({ kind: "this_fy" }); st.from = b.from; st.to = indiaToday() < b.to ? indiaToday() : b.to; }
    }
    st.data = null; st.at = 0;
    renderBillingOverview();
    loadBillingOverview();
  });
  ["ovFrom", "ovTo"].forEach(id => document.getElementById(id)?.addEventListener("change", (e) => {
    st[id === "ovFrom" ? "from" : "to"] = e.target.value;
    if (st.from && st.to && st.from <= st.to) { st.data = null; st.at = 0; renderBillingOverview(); loadBillingOverview(); }
  }));
  document.getElementById("ovToggle").addEventListener("click", () => {
    st.table = !st.table;
    renderBillingOverview();
  });
  if (!st.table) drawOverviewChart(d.months);
}
function showUnpaidInvoices() {
  allInvoices = { ...(allInvoices || {}), filter: "unpaid" };
  openBillingBook("invoices");
}

// Grouped bars: per month, sales and receipts side by side (≤ 24px each, 2px gap, 4px rounded tops,
// square at the baseline), one y-axis in ₹, a recessive grid, and each month's band as the hover /
// focus target showing both values.
function drawOverviewChart(months) {
  const host = document.getElementById("ovChart");
  const tip = document.getElementById("ovTip");
  if (!host) return;
  const W = Math.max(280, host.clientWidth || 600);
  const H = 230, padL = 52, padR = 8, padT = 10, padB = 28;
  const innerW = W - padL - padR, innerH = H - padT - padB;
  const max = Math.max(1, ...months.flatMap(m => OVERVIEW_SERIES.map(s => m[s.key])));
  // A tidy axis: 1, 2, 2.5 or 5 × a power of ten, four steps or so
  const rough = max / 4, pow = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map(x => x * pow).find(x => x >= rough);
  const top = Math.ceil(max / step) * step;
  const y = (v) => padT + innerH - (v / top) * innerH;
  const band = innerW / months.length;
  const barW = Math.max(3, Math.min(24, (band - 10) / 2 - 1));
  const svgNS = "http://www.w3.org/2000/svg";
  const bar = (x, v, color) => {
    if (!(v > 0)) return "";
    const h = Math.max(1, (v / top) * innerH), yy = padT + innerH - h, rr = Math.min(4, h, barW / 2);
    return `<path d="M${x},${padT + innerH} V${yy + rr} Q${x},${yy} ${x + rr},${yy} H${x + barW - rr} Q${x + barW},${yy} ${x + barW},${yy + rr} V${padT + innerH} Z" fill="${color}"/>`;
  };
  let grid = "";
  for (let v = 0; v <= top + 1e-9; v += step) {
    const yy = y(v);
    grid += `<line x1="${padL}" x2="${W - padR}" y1="${yy}" y2="${yy}" class="ov-grid${v === 0 ? " is-base" : ""}"/>
             <text x="${padL - 8}" y="${yy + 4}" class="ov-axis" text-anchor="end">${escapeHtml(inrShort(v))}</text>`;
  }
  const showEvery = band < 30 ? 2 : 1;
  const groups = months.map((m, i) => {
    const x0 = padL + i * band, mid = x0 + band / 2;
    const xs = [mid - barW - 1, mid + 1];
    return `<g>${OVERVIEW_SERIES.map((s, k) => bar(xs[k], m[s.key], s.color)).join("")}
      ${i % showEvery === 0 ? `<text x="${mid}" y="${H - 8}" class="ov-axis" text-anchor="middle">${escapeHtml(monthShort(m.month))}</text>` : ""}
      <rect x="${x0}" y="${padT}" width="${band}" height="${innerH}" class="ov-hit" data-i="${i}" tabindex="0"
            aria-label="${escapeHtml(`${monthLong(m.month)}: ${OVERVIEW_SERIES.map(s => `${tx(s.label)} ${inr(m[s.key])}`).join(", ")}`)}"/></g>`;
  }).join("");
  host.innerHTML = `<svg xmlns="${svgNS}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img"
      aria-label="${escapeHtml(tx("Sales and receipts by month"))}">${grid}${groups}</svg>`;
  const show = (el) => {
    const m = months[Number(el.dataset.i)];
    tip.innerHTML = "";
    const head = document.createElement("div"); head.className = "ov-tip-head"; head.textContent = monthLong(m.month); tip.appendChild(head);
    OVERVIEW_SERIES.forEach(s => {
      const row = document.createElement("div"); row.className = "ov-tip-row";
      const key = document.createElement("i"); key.className = "ov-tip-key"; key.style.background = s.color;
      const val = document.createElement("strong"); val.textContent = inr(m[s.key]);
      const lab = document.createElement("span"); lab.textContent = tx(s.label);
      row.append(key, val, lab); tip.appendChild(row);
    });
    tip.hidden = false;
    const r = el.getBoundingClientRect(), wr = host.getBoundingClientRect();
    const left = Math.min(Math.max(0, r.left - wr.left + r.width / 2 - tip.offsetWidth / 2), wr.width - tip.offsetWidth);
    tip.style.left = `${left}px`;
    el.classList.add("is-on");
  };
  const hide = (el) => { tip.hidden = true; el?.classList.remove("is-on"); };
  host.querySelectorAll(".ov-hit").forEach(el => {
    el.addEventListener("pointerenter", () => show(el));
    el.addEventListener("pointerleave", () => hide(el));
    el.addEventListener("focus", () => show(el));
    el.addEventListener("blur", () => hide(el));
  });
}
let ovResizeTimer = null;
window.addEventListener("resize", () => {
  clearTimeout(ovResizeTimer);
  ovResizeTimer = setTimeout(() => { if (billOverview?.data?.ok && !billOverview.table && document.getElementById("ovChart")) drawOverviewChart(billOverview.data.months); }, 150);
});


// ---- Billing → Invoices: every client's invoices, like Zoho's All Invoices
let allInvoices = null;    // { data, filter, query }
const ALL_INV_FILTERS = [
  ["all", "All"], ["unpaid", "Unpaid"], ["overdue", "Overdue"], ["paid", "Paid"], ["draft", "Draft"],
];
const daysBetween = (fromIso, toIso) => Math.round((Date.parse(`${toIso}T12:00:00`) - Date.parse(`${fromIso}T12:00:00`)) / 86400000);

// Sort orders for All invoices (the choice is remembered on this device). The invoice date is only a
// day, so invoices made the same day (often all of them) tied and every date sort looked the same;
// Zoho's exact creation time (then the invoice number) settles ties, in the same direction as the sort.
const ALL_INV_SORT_KEY = "fitfolio_allinv_sort";
const invNo = (x) => Number(String(x.invoice_number).replace(/\D+/g, "")) || 0;
const newestFirst = (a, b) => (zohoTimeValue(b.created) - zohoTimeValue(a.created)) || (invNo(b) - invNo(a));
const oldestFirst = (a, b) => -newestFirst(a, b);
const ALL_INV_SORTS = {
  date_desc:    { label: "Date: newest first",      cmp: (a, b) => b.date.localeCompare(a.date) || newestFirst(a, b) },
  date_asc:     { label: "Date: oldest first",      cmp: (a, b) => a.date.localeCompare(b.date) || oldestFirst(a, b) },
  // Unpaid first, earliest due date first; same due date: the one made first
  due_asc:      { label: "Due date: soonest first", cmp: (a, b) =>
                    (isOpenInvoice(b) - isOpenInvoice(a)) || (a.due_date || "9999").localeCompare(b.due_date || "9999") || oldestFirst(a, b) },
  amount_desc:  { label: "Amount: high to low",     cmp: (a, b) => (b.total - a.total) || newestFirst(a, b) },
  amount_asc:   { label: "Amount: low to high",     cmp: (a, b) => (a.total - b.total) || newestFirst(a, b) },
  balance_desc: { label: "Balance due: highest first", cmp: (a, b) => (b.balance - a.balance) || newestFirst(a, b) },
  client_asc:   { label: "Client name: A–Z",        cmp: (a, b) => (a.customer_name || "").localeCompare(b.customer_name || "", undefined, { sensitivity: "base" }) || newestFirst(a, b) },
  number_desc:  { label: "Invoice #: newest first", cmp: (a, b) => invNo(b) - invNo(a) },
};
function savedAllInvSort() {
  try { const v = localStorage.getItem(ALL_INV_SORT_KEY); return ALL_INV_SORTS[v] ? v : "date_desc"; } catch (_) { return "date_desc"; }
}

// "Due today" / "Due in 3 days" / "Overdue by 2 days" for an open invoice, like Zoho's list
function invoiceDueText(x, today) {
  if (!isOpenInvoice(x) || !x.due_date) return "";
  const d = daysBetween(today, x.due_date);
  if (d === 0) return tx("Due today");
  if (d > 0) return d === 1 ? tx("Due tomorrow") : `${tx("Due in")} ${d} ${tx("days")}`;
  return -d === 1 ? tx("Overdue by 1 day") : `${tx("Overdue by")} ${-d} ${tx("days")}`;
}
function invoiceStatusChip(x, today) {
  // Like Zoho: an unpaid invoice due today says so; a partly paid one keeps "Partially paid"
  if (["sent", "viewed", "unpaid"].includes(x.status) && x.due_date === today) return `<span class="bill-chip is-warn">${escapeHtml(tx("Due today"))}</span>`;
  return zohoStatusChip(x.status);
}

function mountAllInvoices() {
  const page = document.getElementById("billingViewBody");
  if (!page) return;
  allInvoices = { data: allInvoices?.data || null, at: allInvoices?.at || 0, filter: allInvoices?.filter || "all", query: "", sort: savedAllInvSort(), range: allInvoices?.range || blankBillRange() };
  page.innerHTML = `
      <div class="bill-view" id="allInvView">
        ${billingBookTabs("invoices")}
        <div class="bill-totals is-two" id="allInvTotals"></div>
        <div class="allinv-tools">
          <div class="allinv-filters" role="tablist" aria-label="${escapeHtml(tx("Filter invoices"))}">
            ${ALL_INV_FILTERS.map(([k, label]) => `<button type="button" role="tab" data-filter="${k}">${escapeHtml(tx(label))}</button>`).join("")}
          </div>
          <input type="search" id="allInvSearch" class="lux-input allinv-search" autocomplete="off"
                 placeholder="${escapeHtml(tx("Search client or invoice #"))}" aria-label="${escapeHtml(tx("Search invoices"))}" />
          ${billRangeHtml("allInvRange", allInvoices.range)}
          <div class="allinv-sort">
            <label for="allInvSort">${escapeHtml(tx("Sort"))}</label>
            <select id="allInvSort" class="lux-input">
              ${Object.entries(ALL_INV_SORTS).map(([k, o]) => `<option value="${k}"${k === allInvoices.sort ? " selected" : ""}>${escapeHtml(tx(o.label))}</option>`).join("")}
            </select>
          </div>
          <button type="button" class="bill-refresh" id="allInvRefresh" title="${escapeHtml(tx("Refresh"))}" aria-label="${escapeHtml(tx("Refresh"))}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>
          </button>
        </div>
        <div class="bill-list" id="allInvList" role="tabpanel"></div>
      </div>`;
  document.querySelectorAll("#allInvView [data-filter]").forEach(b => b.addEventListener("click", () => {
    allInvoices.filter = b.dataset.filter;
    renderAllInvoices();
  }));
  document.getElementById("allInvSearch").addEventListener("input", (e) => {
    allInvoices.query = e.target.value;
    renderAllInvoices();
  });
  wireBillRange("allInvRange", allInvoices.range, renderAllInvoices);
  document.getElementById("allInvSort").addEventListener("change", (e) => {
    if (!ALL_INV_SORTS[e.target.value]) return;
    allInvoices.sort = e.target.value;
    try { localStorage.setItem(ALL_INV_SORT_KEY, e.target.value); } catch (_) { /* private mode: just this time */ }
    renderAllInvoices();
  });
  document.getElementById("allInvRefresh").addEventListener("click", async () => { await billingFresh(); loadAllInvoices(); });
  renderAllInvoices();
  // Coming back from an invoice within a minute: no need to ask Zoho again (Refresh always does)
  if (!allInvoices.data?.ok || Date.now() - allInvoices.at > 60000) loadAllInvoices();
}

// Refresh buttons ask the server to read Zoho again (it reuses the lists for 90 seconds otherwise)
async function billingFresh() { try { await billingCall("refresh"); } catch (_) { /* best effort */ } }
async function loadAllInvoices() {
  const state = allInvoices;
  const btn = document.getElementById("allInvRefresh");
  btn?.classList.add("is-spinning");
  const data = await billingCall("all_invoices");
  if (allInvoices !== state) return;
  btn?.classList.remove("is-spinning");
  state.data = data;
  state.at = Date.now();
  if (data?.ok) setBillingUpdated();
  renderAllInvoices();
}

function renderAllInvoices() {
  const st = allInvoices;
  const list = document.getElementById("allInvList");
  const totals = document.getElementById("allInvTotals");
  if (!st || !list || !totals) return;
  document.querySelectorAll("#allInvView [data-filter]").forEach(b => {
    const on = b.dataset.filter === st.filter;
    b.classList.toggle("is-on", on);
    b.setAttribute("aria-selected", String(on));
  });
  const d = st.data;
  if (!d) {
    totals.innerHTML = `<div class="bill-total is-loading"></div><div class="bill-total is-loading"></div>`;
    list.innerHTML = `<p class="bill-empty">${escapeHtml(tx("Loading from Zoho…"))}</p>`;
    return;
  }
  if (!d.ok) {
    totals.innerHTML = "";
    list.innerHTML = `<div class="bill-problem">${escapeHtml(billingReasonText(d.reason, d.message))}</div>`;
    return;
  }
  const today = d.totals?.today || indiaToday();
  const q = st.query.trim().toLowerCase();
  const dateBounds = billRangeBounds(st.range);
  const rows = (d.invoices || []).filter(x => {
    if (st.filter === "unpaid" && !isOpenInvoice(x)) return false;
    if (st.filter === "overdue" && x.status !== "overdue") return false;
    if (st.filter === "paid" && x.status !== "paid") return false;
    if (st.filter === "draft" && x.status !== "draft") return false;
    if (!inBillRange(x.date, dateBounds)) return false;
    return !q || x.customer_name.toLowerCase().includes(q) || x.invoice_number.toLowerCase().includes(q);
  });
  const order = (ALL_INV_SORTS[st.sort] || ALL_INV_SORTS.date_desc).cmp;
  rows.sort(order);
  // The totals add up what is shown (the filter and search), like the list below them
  const narrowed = st.filter !== "all" || Boolean(q) || Boolean(dateBounds);
  const outstanding = round2(rows.filter(isOpenInvoice).reduce((a, x) => a + (Number(x.balance) || 0), 0));
  const overdue = round2(rows.filter(x => x.status === "overdue").reduce((a, x) => a + (Number(x.balance) || 0), 0));
  const shownNote = narrowed ? `<span class="bill-total-note">${escapeHtml(`${tx("for the")} ${rows.length} ${rows.length === 1 ? tx("invoice shown") : tx("invoices shown")}`)}</span>` : "";
  totals.innerHTML = `
    <div class="bill-total${outstanding > 0 ? " is-due" : ""}">
      <span class="bill-total-label">${escapeHtml(tx("Outstanding"))}</span>
      <span class="bill-total-value tabular-nums">${escapeHtml(inr(outstanding))}</span>${shownNote}
    </div>
    <div class="bill-total">
      <span class="bill-total-label">${escapeHtml(tx("Overdue"))}</span>
      <span class="bill-total-value tabular-nums">${escapeHtml(inr(overdue))}</span>${shownNote}
    </div>`;
  list.innerHTML = rows.length ? rows.map(x => {
    const due = invoiceDueText(x, today);
    const inner = `
      <div class="bill-row-main">
        <span class="bill-row-title">${escapeHtml(x.customer_name || "—")} ${invoiceStatusChip(x, today)}</span>
        <span class="bill-row-sub">${escapeHtml(x.invoice_number)} · ${escapeHtml(formatInvoiceDay(x.date))}${due ? ` · <span class="${x.status === "overdue" ? "is-bad" : ""}">${escapeHtml(due)}</span>` : ""}</span>
        ${x.app_customer_id ? "" : `<span class="bill-row-sub is-note">${escapeHtml(tx("Not a client in this app"))}</span>`}
        ${x.created ? `<span class="bill-row-time">${escapeHtml(tx("Created"))} ${escapeHtml(formatZohoTime(x.created))}</span>` : ""}
      </div>
      <div class="bill-row-end">
        <span class="bill-row-amount tabular-nums">${escapeHtml(inr(x.total))}</span>
        ${isOpenInvoice(x) ? `<span class="bill-row-due tabular-nums">${escapeHtml(tx("Due"))} ${escapeHtml(inr(x.balance))}</span>` : ""}
      </div>`;
    return `<button type="button" class="bill-row is-link" onclick="openBillingInvoice('${escapeJsSingle(x.app_customer_id || "")}', '${escapeHtml(x.invoice_id)}', openAllInvoices)">${inner}
           <svg class="bill-row-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>`;
  }).join("") : `<p class="bill-empty">${escapeHtml(q || st.filter !== "all" || dateBounds ? tx("No invoices match.") : tx("No invoices in Zoho yet."))}</p>`;
  if (d.more) list.insertAdjacentHTML("beforeend", `<p class="bill-empty">${escapeHtml(tx("Showing the latest 200. Older ones are in Zoho."))}</p>`);
}

// ---- Billing → Payments: every payment received, like Zoho's All Received Payments.
// Filters are the payment modes that actually appear (Cash, UPI…), plus payments with unused credit.
let allPayments = null;    // { data, filter, query, sort }
const ALL_PAY_SORT_KEY = "fitfolio_allpay_sort";
const payNo = (x) => Number(String(x.payment_number).replace(/\D+/g, "")) || 0;
const payNewest = (a, b) => (zohoTimeValue(b.created) - zohoTimeValue(a.created)) || (payNo(b) - payNo(a));
const ALL_PAY_SORTS = {
  date_desc:   { label: "Date: newest first",      cmp: (a, b) => b.date.localeCompare(a.date) || payNewest(a, b) },
  date_asc:    { label: "Date: oldest first",      cmp: (a, b) => a.date.localeCompare(b.date) || -payNewest(a, b) },
  amount_desc: { label: "Amount: high to low",     cmp: (a, b) => (b.amount - a.amount) || payNewest(a, b) },
  amount_asc:  { label: "Amount: low to high",     cmp: (a, b) => (a.amount - b.amount) || payNewest(a, b) },
  client_asc:  { label: "Client name: A–Z",        cmp: (a, b) => (a.customer_name || "").localeCompare(b.customer_name || "", undefined, { sensitivity: "base" }) || payNewest(a, b) },
  number_desc: { label: "Payment #: newest first", cmp: (a, b) => payNo(b) - payNo(a) },
};
function savedAllPaySort() {
  try { const v = localStorage.getItem(ALL_PAY_SORT_KEY); return ALL_PAY_SORTS[v] ? v : "date_desc"; } catch (_) { return "date_desc"; }
}
// A payment's status chip: Zoho marks payments Paid or Draft
const paymentStatusChip = (p) => (p.status && p.status !== "paid" ? zohoStatusChip(p.status) : "");
// "For INV-000014, INV-000015": each invoice a link to its card (when the client is in the app and the
// invoice is known). backFn: the name of the screen Back returns to (default: the client's Billing).
function paymentInvoicesHtml(invoices, customerId, backFn = "") {
  if (!invoices.length) return escapeHtml(tx("Not applied to an invoice"));
  return `${escapeHtml(tx("For"))} ${invoices.map(x => x.invoice_id
    ? `<button type="button" class="bill-inv-link" onclick="event.stopPropagation(); openBillingInvoice('${escapeJsSingle(customerId || "")}', '${escapeHtml(x.invoice_id)}'${backFn ? `, ${backFn}` : ""})"
         aria-label="${escapeHtml(`${tx("Open invoice")} ${x.invoice_number}`)}">${escapeHtml(x.invoice_number)}</button>`
    : escapeHtml(x.invoice_number)).join(", ")}`;
}
// A client's payment: its invoice numbers matched to the client's invoices
const paymentInvoicesOf = (p, invoices) => String(p.invoice_numbers || "").split(",").map(n => n.trim()).filter(Boolean)
  .map(n => ({ invoice_number: n, invoice_id: (invoices.find(x => x.invoice_number === n) || {}).invoice_id || null }));

function mountAllPayments() {
  const page = document.getElementById("billingViewBody");
  if (!page) return;
  allPayments = { data: allPayments?.data || null, at: allPayments?.at || 0, filter: allPayments?.filter || "all", query: "", sort: savedAllPaySort(), range: allPayments?.range || blankBillRange() };
  page.innerHTML = `
      <div class="bill-view" id="allPayView">
        ${billingBookTabs("payments")}
        <div class="bill-totals is-two" id="allPayTotals"></div>
        <div class="allinv-tools">
          <div class="allinv-filters" id="allPayFilters" role="tablist" aria-label="${escapeHtml(tx("Filter payments"))}"></div>
          <input type="search" id="allPaySearch" class="lux-input allinv-search" autocomplete="off"
                 placeholder="${escapeHtml(tx("Search client, payment #, invoice # or reference"))}" aria-label="${escapeHtml(tx("Search payments"))}" />
          ${billRangeHtml("allPayRange", allPayments.range)}
          <div class="allinv-sort">
            <label for="allPaySort">${escapeHtml(tx("Sort"))}</label>
            <select id="allPaySort" class="lux-input">
              ${Object.entries(ALL_PAY_SORTS).map(([k, o]) => `<option value="${k}"${k === allPayments.sort ? " selected" : ""}>${escapeHtml(tx(o.label))}</option>`).join("")}
            </select>
          </div>
          <button type="button" class="bill-refresh" id="allPayRefresh" title="${escapeHtml(tx("Refresh"))}" aria-label="${escapeHtml(tx("Refresh"))}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>
          </button>
        </div>
        <div class="bill-list" id="allPayList" role="tabpanel"></div>
      </div>`;
  document.getElementById("allPayFilters").addEventListener("click", (e) => {
    const b = e.target.closest("[data-filter]");
    if (!b) return;
    allPayments.filter = b.dataset.filter;
    renderAllPayments();
  });
  document.getElementById("allPaySearch").addEventListener("input", (e) => {
    allPayments.query = e.target.value;
    renderAllPayments();
  });
  wireBillRange("allPayRange", allPayments.range, renderAllPayments);
  document.getElementById("allPaySort").addEventListener("change", (e) => {
    if (!ALL_PAY_SORTS[e.target.value]) return;
    allPayments.sort = e.target.value;
    try { localStorage.setItem(ALL_PAY_SORT_KEY, e.target.value); } catch (_) { /* private mode: just this time */ }
    renderAllPayments();
  });
  document.getElementById("allPayRefresh").addEventListener("click", async () => { await billingFresh(); loadAllPayments(); });
  renderAllPayments();
  if (!allPayments.data?.ok || Date.now() - allPayments.at > 60000) loadAllPayments();
}

async function loadAllPayments() {
  const state = allPayments;
  const btn = document.getElementById("allPayRefresh");
  btn?.classList.add("is-spinning");
  const data = await billingCall("all_payments");
  if (allPayments !== state) return;
  btn?.classList.remove("is-spinning");
  state.data = data;
  state.at = Date.now();
  if (data?.ok) setBillingUpdated();
  renderAllPayments();
}

// From All payments to the client's own Billing (Payments tab); Back returns here
async function openPaymentClient(customerId) {
  await openClientInvoices(customerId, "payments");
  setEditModalBack(openAllPayments);
}

function renderAllPayments() {
  const st = allPayments;
  const list = document.getElementById("allPayList");
  const totals = document.getElementById("allPayTotals");
  const filters = document.getElementById("allPayFilters");
  if (!st || !list || !totals || !filters) return;
  const d = st.data;
  if (!d) {
    totals.innerHTML = `<div class="bill-total is-loading"></div><div class="bill-total is-loading"></div>`;
    list.innerHTML = `<p class="bill-empty">${escapeHtml(tx("Loading from Zoho…"))}</p>`;
    return;
  }
  if (!d.ok) {
    totals.innerHTML = "";
    filters.innerHTML = "";
    list.innerHTML = `<div class="bill-problem">${escapeHtml(billingReasonText(d.reason, d.message))}</div>`;
    return;
  }
  const pays = d.payments || [];
  // Filter chips: All, each payment mode in use, then the ones with credit left / drafts (if any)
  const modes = [...new Set(pays.map(p => p.mode).filter(Boolean))].sort((a, b) =>
    (PAYMENT_MODES.indexOf(a) + 1 || 99) - (PAYMENT_MODES.indexOf(b) + 1 || 99) || a.localeCompare(b));
  const chips = [["all", tx("All")], ...modes.map(m => [`mode:${m}`, tx(m)])];
  if (pays.some(p => p.unused > 0)) chips.push(["unused", tx("Unused credit")]);
  if (pays.some(p => p.status === "draft")) chips.push(["draft", tx("Draft")]);
  if (!chips.some(([k]) => k === st.filter)) st.filter = "all";
  filters.innerHTML = chips.map(([k, label]) => `<button type="button" role="tab" data-filter="${escapeHtml(k)}"
      class="${k === st.filter ? "is-on" : ""}" aria-selected="${k === st.filter}">${escapeHtml(label)}</button>`).join("");

  const q = st.query.trim().toLowerCase();
  const dateBounds = billRangeBounds(st.range);
  const rows = pays.filter(p => {
    if (st.filter.startsWith("mode:") && p.mode !== st.filter.slice(5)) return false;
    if (st.filter === "unused" && !(p.unused > 0)) return false;
    if (st.filter === "draft" && p.status !== "draft") return false;
    if (!inBillRange(p.date, dateBounds)) return false;
    return !q || [p.customer_name, p.payment_number, p.invoice_numbers, p.reference].some(v => String(v || "").toLowerCase().includes(q));
  }).sort((ALL_PAY_SORTS[st.sort] || ALL_PAY_SORTS.date_desc).cmp);
  // The totals add up what is shown (mode filter, search); drafts aren't money received
  const counted = rows.filter(p => p.status !== "draft");
  const received = round2(counted.reduce((a, p) => a + (Number(p.amount) || 0), 0));
  const unused = round2(counted.reduce((a, p) => a + (Number(p.unused) || 0), 0));
  totals.innerHTML = `
    <div class="bill-total">
      <span class="bill-total-label">${escapeHtml(tx("Received"))}</span>
      <span class="bill-total-value tabular-nums">${escapeHtml(inr(received))}</span>
      <span class="bill-total-note">${escapeHtml(`${counted.length} ${counted.length === 1 ? tx("payment") : tx("payments")}${st.filter !== "all" || q || dateBounds ? ` · ${tx("as filtered")}` : ""}`)}</span>
    </div>
    <div class="bill-total">
      <span class="bill-total-label">${escapeHtml(tx("Unused credit"))}</span>
      <span class="bill-total-value tabular-nums">${escapeHtml(inr(unused))}</span>
    </div>`;

  list.innerHTML = rows.length ? rows.map(p => {
    const inner = `
      <div class="bill-row-main">
        <span class="bill-row-title">${escapeHtml(p.customer_name || "—")} ${paymentStatusChip(p)}</span>
        <span class="bill-row-sub">${escapeHtml(tx("Payment"))} #${escapeHtml(p.payment_number)} · ${escapeHtml(formatInvoiceDay(p.date))} · ${escapeHtml(tx(p.mode || "—"))}</span>
        <span class="bill-row-sub">${paymentInvoicesHtml(Array.isArray(p.invoices) ? p.invoices : paymentInvoicesOf(p, []), p.app_customer_id, "openAllPayments")}${p.reference ? ` · ${escapeHtml(tx("Ref"))} ${escapeHtml(p.reference)}` : ""}</span>
        ${p.app_customer_id ? "" : `<span class="bill-row-sub is-note">${escapeHtml(tx("Not a client in this app"))}</span>`}
        ${p.created ? `<span class="bill-row-time">${escapeHtml(tx("Recorded"))} ${escapeHtml(formatZohoTime(p.created))}</span>` : ""}
      </div>
      <div class="bill-row-end">
        <span class="bill-row-amount tabular-nums">${escapeHtml(inr(p.amount))}</span>
        ${p.unused > 0 ? `<span class="bill-row-credit tabular-nums">${escapeHtml(inr(p.unused))} ${escapeHtml(tx("unused"))}</span>` : ""}
      </div>`;
    return p.app_customer_id
      ? `<div class="bill-row is-link" role="button" tabindex="0" onclick="openPaymentClient('${escapeJsSingle(p.app_customer_id)}')"
             onkeydown="if ((event.key === 'Enter' || event.key === ' ') && event.target === this) { event.preventDefault(); this.click(); }">${inner}
           <svg class="bill-row-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></div>`
      : `<div class="bill-row">${inner}</div>`;
  }).join("") : `<p class="bill-empty">${escapeHtml(q || st.filter !== "all" || dateBounds ? tx("No payments match.") : tx("No payments recorded yet."))}</p>`;
  if (d.more) list.insertAdjacentHTML("beforeend", `<p class="bill-empty">${escapeHtml(tx("Showing the latest 200. Older ones are in Zoho."))}</p>`);
}

async function retryInvoice(id, customerId, btn) {
  await invoiceAction("fitfolio_invoice_retry", id, customerId, btn);
}
async function cancelInvoice(id, customerId, btn) {
  await invoiceAction("fitfolio_invoice_cancel", id, customerId, btn);
}
async function invoiceAction(fn, id, customerId, btn) {
  const err = document.getElementById("invListError");
  if (err) err.hidden = true;
  if (!navigator.onLine) { if (err) { err.textContent = tx("Invoices need an internet connection."); err.hidden = false; } return; }
  btn.disabled = true;
  const { data, error } = await supabaseClient.rpc(fn, { p_id: id });
  if (error || !data || !data.ok) {
    btn.disabled = false;
    if (err) { err.textContent = error ? tx("Something went wrong. Please try again.") : invoiceReasonText(data?.reason); err.hidden = false; }
    return;
  }
  loadClientInvoices(customerId, 0);
}

// ---- New invoice form: the same fields as Zoho's New Invoice screen (supabase/24)
// Invoice# is Zoho's (its numbering), TDS and the payment gateway are set in Zoho.
const INVOICE_DEFAULT_NOTE = "Thanks for your business.";
const INVOICE_TERMS = [
  { value: "usual", label: "Client's usual terms (Zoho)" },
  { value: "0", label: "Due on Receipt" },
  { value: "15", label: "Net 15" },
  { value: "30", label: "Net 30" },
  { value: "45", label: "Net 45" },
  { value: "60", label: "Net 60" },
  { value: "custom", label: "Custom (pick a due date)" },
];
const isoDay = (d) => d.toLocaleDateString("en-CA");                 // yyyy-mm-dd, local day
// Today in India (yyyy-mm-dd), whatever this device's time zone: Zoho keeps the books in India time,
// so an invoice made on a device set to another zone (e.g. while travelling) is never dated a day
// early, which made "Due on Receipt" invoices show as overdue straight away.
function indiaToday() {
  try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); }
  catch (_) { return new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10); }
}
const addDays = (iso, n) => { const d = new Date(`${iso}T12:00:00`); d.setDate(d.getDate() + n); return isoDay(d); };
// A calendar day (yyyy-mm-dd) shown as that same day. new Date("2026-12-06") is midnight UTC, which
// is still 5 Dec in timezones west of UTC; read it as local midday instead.
const formatInvoiceDay = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(iso || "") ? formatDateOnly(`${iso}T12:00:00`) : formatDateOnly(iso));
const blankInvoiceLine = () => ({ name: "", description: "", quantity: "1", unit: "pcs", rate: "", discount: "", discountType: "percent" });
// Quantity unit of a line: pieces, or metres (material, lace…). Zoho prints it after the quantity.
const INVOICE_UNITS = { pcs: { short: "pcs", label: "Pieces (pcs)" }, m: { short: "m", label: "Metres (m)" } };
const unitShort = (u) => tx((INVOICE_UNITS[u] || INVOICE_UNITS.pcs).short);
// Items usually sold by the metre start in metres (can be switched back)
const METRE_ITEMS = new Set(["Material"]);

function newInvoiceDraft(customerId) {
  return {
    customerId, requestId: crypto.randomUUID(),
    invoiceDate: indiaToday(), terms: "usual", dueDate: "",
    lines: [blankInvoiceLine()], notes: INVOICE_DEFAULT_NOTE, tc: "",
  };
}

// The due date shown for the chosen terms ("" = Zoho decides from the client's terms)
function invoiceDueDate(draft) {
  if (draft.terms === "usual") return "";
  if (draft.terms === "custom") return draft.dueDate;
  return addDays(draft.invoiceDate, Number(draft.terms));
}

async function openNewInvoice(customerId) {
  const cust = await db.customers.get(customerId);
  if (!cust) return;
  clearTimeout(invoicePollTimer);
  // A fresh request id per new invoice: pressing Send twice (or a retry) never makes two
  if (!invoiceDraft || invoiceDraft.customerId !== customerId) invoiceDraft = newInvoiceDraft(customerId);
  const d = invoiceDraft;
  const name = `${cust.firstName || ""} ${cust.lastName || ""}`.trim();
  const email = (cust.email || "").trim();
  const today = indiaToday();
  openEditEntityModal({
    badgeText: tx("New invoice"),
    title: name,
    subtitle: email ? `${tx("Will be emailed to")} ${email}` : "",
    bodyHtml: email ? `
      <form id="invForm" class="inv-form" novalidate onsubmit="reviewInvoice(event, '${cust.id}')">
        <div class="inv-meta">
          <div class="floating-field">
            <span class="inv-label">${escapeHtml(tx("Invoice#"))}</span>
            <div id="invNumber" class="inv-auto"><span class="inv-auto-tag">${escapeHtml(tx("Auto"))}</span>${escapeHtml(tx("Assigned by Zoho"))}</div>
          </div>
          <div class="floating-field">
            <label for="invDate">${escapeHtml(tx("Invoice date"))}</label>
            <input id="invDate" type="date" class="lux-input" required value="${escapeHtml(d.invoiceDate)}"
                   min="${addDays(today, -365)}" max="${addDays(today, 30)}" />
          </div>
          <div class="floating-field">
            <label for="invTerms">${escapeHtml(tx("Terms"))}</label>
            <select id="invTerms" class="lux-input">
              ${INVOICE_TERMS.map(o => `<option value="${o.value}"${o.value === d.terms ? " selected" : ""}>${escapeHtml(tx(o.label))}</option>`).join("")}
            </select>
          </div>
          <div class="floating-field">
            <label for="invDue">${escapeHtml(tx("Due date"))}</label>
            <input id="invDue" type="date" class="lux-input" />
            <div id="invDueAuto" class="inv-auto" hidden><span class="inv-auto-tag">${escapeHtml(tx("Auto"))}</span>${escapeHtml(tx("Set by Zoho"))}</div>
          </div>
        </div>

        <h4 class="acct-section-heading">${escapeHtml(tx("Items"))}</h4>
        <div class="inv-table">
          <div class="inv-head" aria-hidden="true">
            <span>${escapeHtml(tx("Item details"))}</span><span>${escapeHtml(tx("Qty"))}</span><span>${escapeHtml(tx("Rate"))}</span>
            <span>${escapeHtml(tx("Discount"))}</span><span>${escapeHtml(tx("Amount"))}</span><span></span>
          </div>
          <div class="inv-lines" id="invLines"></div>
        </div>
        <button type="button" class="icon-btn inv-add-line" id="invAddLine" onclick="addInvoiceLine()">+ ${escapeHtml(tx("Add line"))}</button>

        <div class="inv-summary tabular-nums" id="invSummary"></div>

        <div class="floating-field" style="margin-top:14px;">
          <label for="invNotes">${escapeHtml(tx("Customer notes"))}</label>
          <textarea id="invNotes" class="lux-input" rows="2" maxlength="1000">${escapeHtml(d.notes)}</textarea>
          <span class="acct-row-note-muted">${escapeHtml(tx("Shown on the invoice."))}</span>
        </div>
        <div class="floating-field" style="margin-top:12px;">
          <label for="invTc">${escapeHtml(tx("Terms and conditions (optional)"))}</label>
          <textarea id="invTc" class="lux-input" rows="2" maxlength="2000">${escapeHtml(d.tc)}</textarea>
        </div>
        <p class="acct-row-help" style="margin-top:10px;">${escapeHtml(tx("The invoice number, tax and payment link come from your Zoho settings."))}</p>
        <div class="field-hint is-error" id="invError" role="alert" hidden></div>
        <div class="modal-actions" style="margin-top:12px;">
          <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(t("btnNoCancel"))}</button>
          <button type="submit" class="btn-couture" style="padding:11px 22px; font-size:0.86rem;">${escapeHtml(tx("Review"))}</button>
        </div>
      </form>` : `
      <div class="acct-view">
        <p class="acct-row-help">${escapeHtml(tx("Add the client's email address first. The invoice is emailed to it."))}</p>
        <div class="modal-actions" style="margin-top:12px;">
          <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(t("btnClose"))}</button>
          <button type="button" class="btn-couture" style="padding:11px 22px; font-size:0.86rem;"
                  onclick="startEditClientProfile('${cust.id}')">${escapeHtml(t("editProfile"))}</button>
        </div>
      </div>`
  });
  setEditModalBack(() => openClientInvoices(customerId));
  if (!email) return;

  const dateEl = document.getElementById("invDate");
  const termsEl = document.getElementById("invTerms");
  const dueEl = document.getElementById("invDue");
  dateEl.addEventListener("change", () => { d.invoiceDate = dateEl.value; syncInvoiceDue(); });
  termsEl.addEventListener("change", () => {
    d.terms = termsEl.value;
    if (d.terms === "custom" && !d.dueDate) d.dueDate = d.invoiceDate;
    syncInvoiceDue();
  });
  // The due date can always be picked: a date of its own makes the terms Custom; clearing it goes
  // back to the client's usual terms (Zoho works the date out)
  dueEl.addEventListener("change", () => {
    const v = dueEl.value;
    if (!v) { d.terms = "usual"; d.dueDate = ""; }
    else if (v !== invoiceDueDate(d)) { d.terms = "custom"; d.dueDate = v; }
    termsEl.value = d.terms;
    termsEl.dispatchEvent(new Event("input", { bubbles: true }));   // the Terms dropdown shows it
    syncInvoiceDue();
  });
  document.getElementById("invNotes").addEventListener("input", (e) => { d.notes = e.target.value; });
  document.getElementById("invTc").addEventListener("input", (e) => { d.tc = e.target.value; });
  syncInvoiceDue();
  renderInvoiceLines();
  requestAnimationFrame(() => document.querySelector("#invLines input")?.focus());
}

// Due date box: always editable. Net terms fill it in; the client's usual terms leave it to Zoho
// ("Set by Zoho · tap to choose"); picking a date makes the terms Custom.
function syncInvoiceDue() {
  const d = invoiceDraft;
  const dueEl = document.getElementById("invDue");
  const autoEl = document.getElementById("invDueAuto");
  if (!d || !dueEl) return;
  const usual = d.terms === "usual";
  dueEl.hidden = false;
  if (autoEl) autoEl.hidden = true;
  dueEl.readOnly = false;
  dueEl.classList.remove("readonly-box");
  dueEl.dataset.placeholder = usual ? tx("Set by Zoho · tap to choose") : "";
  dueEl.min = d.invoiceDate || "";
  dueEl.value = invoiceDueDate(d);
}

function renderInvoiceLines() {
  const box = document.getElementById("invLines");
  if (!box || !invoiceDraft) return;
  closeItemSuggest();
  const many = invoiceDraft.lines.length > 1;
  // One row per line, like Zoho's item table. On narrow screens each row becomes a small card
  // and the per-field labels (hidden in the table, where the header row names the columns) show.
  box.innerHTML = invoiceDraft.lines.map((l, i) => `
    <div class="inv-line" data-i="${i}">
      <div class="inv-c-item">
        <label class="inv-line-no" for="invName${i}">${escapeHtml(tx("Item"))} ${i + 1}</label>
        <input id="invName${i}" class="lux-input inv-name" data-k="name" maxlength="100" autocomplete="off"
               placeholder="${escapeHtml(tx("Item name, e.g. Blouse stitching"))}" value="${escapeHtml(l.name)}" />
        <input class="inv-desc" data-k="description" maxlength="500" autocomplete="off"
               aria-label="${escapeHtml(`${tx("Description")} ${i + 1}`)}" placeholder="${escapeHtml(tx("+ Add a description"))}" value="${escapeHtml(l.description)}" />
      </div>
      <div class="inv-c inv-c-qty">
        <label class="inv-cell-label" for="invQty${i}">${escapeHtml(tx("Qty"))}</label>
        <div class="inv-disc inv-qty">
          <input id="invQty${i}" class="tabular-nums" data-k="quantity" data-amount="2" inputmode="decimal" autocomplete="off" value="${escapeHtml(l.quantity)}" />
          <div class="inv-dtype inv-unit">
            <button type="button" class="inv-dtype-btn" aria-haspopup="listbox" aria-expanded="false"
                    aria-label="${escapeHtml(tx("Unit"))}: ${escapeHtml(tx((INVOICE_UNITS[l.unit] || INVOICE_UNITS.pcs).label))}">
              <span>${escapeHtml(unitShort(l.unit))}</span>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
            </button>
            <div class="inv-dtype-menu inv-unit-menu" role="listbox" aria-label="${escapeHtml(tx("Unit"))}" hidden>
              ${Object.entries(INVOICE_UNITS).map(([k, u]) => `<button type="button" role="option" data-unit="${k}" aria-selected="${(l.unit || "pcs") === k}">${escapeHtml(tx(u.label))}</button>`).join("")}
            </div>
          </div>
        </div>
      </div>
      <div class="inv-c inv-c-rate">
        <label class="inv-cell-label" for="invRate${i}">${escapeHtml(tx("Rate"))}</label>
        <input id="invRate${i}" class="lux-input tabular-nums" data-k="rate" data-amount="2" inputmode="decimal" autocomplete="off" placeholder="0.00" value="${escapeHtml(l.rate)}" />
      </div>
      <div class="inv-c inv-c-disc">
        <label class="inv-cell-label" for="invDisc${i}">${escapeHtml(tx("Discount"))}</label>
        <div class="inv-disc">
          <input id="invDisc${i}" class="tabular-nums" data-k="discount" data-amount="2" inputmode="decimal" autocomplete="off" placeholder="0" value="${escapeHtml(l.discount)}" />
          <div class="inv-dtype">
            <button type="button" class="inv-dtype-btn" aria-haspopup="listbox" aria-expanded="false"
                    aria-label="${escapeHtml(tx("Discount type"))}: ${l.discountType === "amount" ? "₹" : "%"}">
              <span>${l.discountType === "amount" ? "₹" : "%"}</span>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
            </button>
            <div class="inv-dtype-menu" role="listbox" aria-label="${escapeHtml(tx("Discount type"))}" hidden>
              <button type="button" role="option" data-dt="percent" aria-selected="${l.discountType !== "amount"}">%</button>
              <button type="button" role="option" data-dt="amount" aria-selected="${l.discountType === "amount"}">₹</button>
            </div>
          </div>
        </div>
      </div>
      <div class="inv-c inv-c-amount">
        <span class="inv-cell-label">${escapeHtml(tx("Amount"))}</span>
        <output class="inv-amount-box tabular-nums" id="invAmt${i}" aria-live="polite"></output>
      </div>
      <div class="inv-c-remove">
        ${many ? `<button type="button" class="inv-remove" onclick="removeInvoiceLine(${i})"
                  aria-label="${escapeHtml(`${tx("Remove line")} ${i + 1}`)}" title="${escapeHtml(tx("Remove line"))}">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
                  <span class="inv-remove-text">${escapeHtml(tx("Remove"))}</span></button>` : ""}
      </div>
    </div>`).join("");
  box.querySelectorAll("input[data-k]").forEach(el => el.addEventListener("input", (e) => {
    const i = Number(e.target.closest(".inv-line").dataset.i);
    invoiceDraft.lines[i][e.target.dataset.k] = e.target.value;
    updateInvoiceTotal();
  }));
  box.querySelectorAll(".inv-name").forEach(attachItemSuggest);
  box.querySelectorAll(".inv-unit").forEach(wrap => {
    const btn = wrap.querySelector(".inv-dtype-btn");
    const menu = wrap.querySelector(".inv-dtype-menu");
    btn.addEventListener("click", () => setInvoiceDtypeMenu(menu.hidden ? wrap : null));
    menu.addEventListener("click", (e) => {
      const opt = e.target.closest("[data-unit]");
      if (!opt) return;
      setInvoiceLineUnit(wrap, opt.dataset.unit);
      setInvoiceDtypeMenu(null);
      btn.focus();
    });
  });
  box.querySelectorAll(".inv-dtype:not(.inv-unit)").forEach(wrap => {
    const btn = wrap.querySelector(".inv-dtype-btn");
    const menu = wrap.querySelector(".inv-dtype-menu");
    btn.addEventListener("click", () => setInvoiceDtypeMenu(menu.hidden ? wrap : null));
    menu.addEventListener("click", (e) => {
      const opt = e.target.closest("[data-dt]");
      if (!opt) return;
      const line = wrap.closest(".inv-line");
      const dt = opt.dataset.dt;
      invoiceDraft.lines[Number(line.dataset.i)].discountType = dt;
      const sign = dt === "amount" ? "₹" : "%";
      btn.querySelector("span").textContent = sign;
      btn.setAttribute("aria-label", `${tx("Discount type")}: ${sign}`);
      menu.querySelectorAll("[data-dt]").forEach(o => o.setAttribute("aria-selected", String(o === opt)));
      setInvoiceDtypeMenu(null);
      btn.focus();
      updateInvoiceTotal();
    });
  });
  const add = document.getElementById("invAddLine");
  if (add) add.hidden = invoiceDraft.lines.length >= INVOICE_MAX_LINES;
  updateInvoiceTotal();
}

let invoiceDtypeOpen = null;
// A line's unit (pcs / m): saved in the draft and shown on the switch
function setInvoiceLineUnit(wrap, unit) {
  const u = INVOICE_UNITS[unit] ? unit : "pcs";
  const line = wrap.closest(".inv-line");
  if (!line || !invoiceDraft) return;
  invoiceDraft.lines[Number(line.dataset.i)].unit = u;
  const btn = wrap.querySelector(".inv-dtype-btn");
  btn.querySelector("span").textContent = unitShort(u);
  btn.setAttribute("aria-label", `${tx("Unit")}: ${tx(INVOICE_UNITS[u].label)}`);
  wrap.querySelectorAll("[data-unit]").forEach(o => o.setAttribute("aria-selected", String(o.dataset.unit === u)));
}

function setInvoiceDtypeMenu(wrap) {
  if (invoiceDtypeOpen && invoiceDtypeOpen !== wrap) {
    invoiceDtypeOpen.querySelector(".inv-dtype-menu").hidden = true;
    invoiceDtypeOpen.querySelector(".inv-dtype-btn").setAttribute("aria-expanded", "false");
  }
  invoiceDtypeOpen = wrap;
  if (!wrap) return;
  wrap.querySelector(".inv-dtype-menu").hidden = false;
  wrap.querySelector(".inv-dtype-btn").setAttribute("aria-expanded", "true");
  wrap.querySelector('.inv-dtype-menu [aria-selected="true"]')?.focus();
}
document.addEventListener("pointerdown", (e) => {
  if (invoiceDtypeOpen && !invoiceDtypeOpen.contains(e.target)) setInvoiceDtypeMenu(null);
}, true);
window.addEventListener("keydown", (e) => {             // window: runs before the pop-up's own Escape
  if (e.key !== "Escape" || !invoiceDtypeOpen) return;
  e.stopPropagation();                                   // close the menu, not the pop-up
  const btn = invoiceDtypeOpen.querySelector(".inv-dtype-btn");
  setInvoiceDtypeMenu(null);
  btn.focus();
}, true);

// ---- Item name suggestions: the shop's usual items, while still letting any new name be typed.
// Shown when the item box is tapped and narrowed as you type (names starting with what you type
// first). ↑/↓ and Enter pick one, Escape closes only the list.
const INVOICE_ITEM_SUGGESTIONS = [
  // General
  "Stitching", "Material", "Alteration", "Accessories", "Lace", "Hangings", "Tassels", "Belt",
  // Women
  "Blouse", "Blouse stitching", "Designer blouse", "Bridal blouse", "Work blouse", "Work blouse stitching", "Blouse alteration",
  "Saree", "Saree stitching", "Saree fall", "Saree fall stitching", "Saree pico", "Saree pre-pleating",
  "Saree petty coat", "Saree petty coat stitching",
  "Lehanga", "Lehanga stitching", "Half saree (Langa voni)", "Half saree stitching", "Pattu langa", "Pattu langa stitching",
  "Chudidhar", "Chudidhar stitching", "Salwar suit", "Salwar suit stitching", "Anarkali", "Anarkali stitching",
  "Kurti", "Kurti stitching", "Palazzo set", "Palazzo set stitching", "Sharara set", "Sharara set stitching",
  "Gown", "Gown stitching", "Dress", "Dress stitching", "Dress alteration", "Crop top", "Crop top stitching",
  "Dupatta", "Dupatta stitching", "Frock", "Frock stitching",
  "Maggam work", "Aari work", "Embroidery",
  // Men
  "Kurta", "Kurta stitching", "Kurta pyjama", "Kurta pyjama stitching", "Pancha", "Pancha set", "Pancha stitching",
  "Sherwani", "Sherwani stitching",
];
let itemSuggest = null;   // { input, panel, items, active }

function itemSuggestMatches(text) {
  const q = text.trim().toLowerCase();
  if (!q) return INVOICE_ITEM_SUGGESTIONS.map(name => ({ name, at: -1 }));
  const rank = (name) => {
    const n = name.toLowerCase();
    if (n === q) return -1;                                  // already typed exactly: not suggested
    if (n.startsWith(q)) return 0;
    if (n.split(/\s+/).some(w => w.startsWith(q))) return 1;
    return n.includes(q) ? 2 : -1;
  };
  return INVOICE_ITEM_SUGGESTIONS
    .map((name, i) => ({ name, i, r: rank(name), at: name.toLowerCase().indexOf(q) }))
    .filter(x => x.r >= 0)
    .sort((a, b) => a.r - b.r || a.i - b.i);
}

function closeItemSuggest() {
  if (!itemSuggest) return;
  itemSuggest.panel.remove();
  itemSuggest.input.setAttribute("aria-expanded", "false");
  itemSuggest.input.removeAttribute("aria-activedescendant");
  itemSuggest = null;
}

function placeItemSuggest() {
  if (!itemSuggest) return;
  const { input, panel } = itemSuggest;
  if (!input.isConnected) return closeItemSuggest();      // the pop-up closed
  const r = input.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return closeItemSuggest();
  const EDGE = 16;
  const w = Math.min(Math.max(r.width, 230), innerWidth - EDGE * 2);
  panel.style.width = `${w}px`;
  panel.style.left = `${Math.max(EDGE, Math.min(r.left, innerWidth - w - EDGE))}px`;
  const below = innerHeight - r.bottom - 6 - EDGE, above = r.top - 6 - EDGE;
  const up = below < Math.min(panel.scrollHeight, 260) && above > below;
  panel.style.maxHeight = `${Math.max(120, Math.min(260, up ? above : below))}px`;
  if (up) { panel.style.top = ""; panel.style.bottom = `${innerHeight - r.top + 6}px`; }
  else { panel.style.bottom = ""; panel.style.top = `${r.bottom + 6}px`; }
}

function showItemSuggest(input) {
  const list = itemSuggestMatches(input.value);
  if (!list.length) return closeItemSuggest();
  if (!itemSuggest || itemSuggest.input !== input) {
    closeItemSuggest();
    const panel = document.createElement("div");
    panel.className = "cselect-panel item-suggest";
    panel.id = "itemSuggestList";
    panel.setAttribute("role", "listbox");
    panel.setAttribute("aria-label", tx("Suggested items"));
    // The list can be scrolled (finger, wheel or scrollbar): touching it only marks it as in use, so the
    // box losing focus doesn't close it; a tap (click) picks. A mouse press keeps the box focused.
    panel.addEventListener("pointerdown", (e) => {
      if (itemSuggest) itemSuggest.inUse = true;
      if (e.pointerType === "mouse" && e.target.closest("[data-name]")) e.preventDefault();
    });
    panel.addEventListener("click", (e) => {
      const opt = e.target.closest("[data-name]");
      if (opt) pickItemSuggest(opt.dataset.name);
    });
    document.body.appendChild(panel);
    itemSuggest = { input, panel, items: [], active: -1 };
    input.setAttribute("aria-expanded", "true");
  }
  const s = itemSuggest;
  s.items = list.map(x => x.name);
  s.active = -1;
  const q = input.value.trim();
  s.panel.innerHTML = list.map((x, i) => {
    const name = escapeHtml(x.name);
    const label = x.at >= 0 && q
      ? `${escapeHtml(x.name.slice(0, x.at))}<b>${escapeHtml(x.name.slice(x.at, x.at + q.length))}</b>${escapeHtml(x.name.slice(x.at + q.length))}`
      : name;
    return `<div class="cselect-option" role="option" id="itemSug${i}" aria-selected="false" data-name="${name}"><span>${label}</span></div>`;
  }).join("");
  input.removeAttribute("aria-activedescendant");
  placeItemSuggest();
}

function moveItemSuggest(step) {
  const s = itemSuggest;
  if (!s || !s.items.length) return;
  s.active = (s.active + step + s.items.length) % s.items.length;
  s.panel.querySelectorAll(".cselect-option").forEach((o, i) => {
    o.classList.toggle("is-active", i === s.active);
    o.setAttribute("aria-selected", String(i === s.active));
  });
  const el = s.panel.querySelector(`#itemSug${s.active}`);
  el?.scrollIntoView({ block: "nearest" });
  s.input.setAttribute("aria-activedescendant", `itemSug${s.active}`);
}

function pickItemSuggest(name) {
  const s = itemSuggest;
  if (!s) return;
  const input = s.input;
  closeItemSuggest();
  input.value = name;
  input.dispatchEvent(new Event("input", { bubbles: true }));   // saves it in the invoice line
  const unitWrap = input.closest(".inv-line")?.querySelector(".inv-unit");
  if (unitWrap && METRE_ITEMS.has(name)) setInvoiceLineUnit(unitWrap, "m");
  // On to the next box of the same line (Qty is 1 already, so Rate)
  input.closest(".inv-line")?.querySelector('[data-k="rate"]')?.focus();
}

function attachItemSuggest(input) {
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-controls", "itemSuggestList");
  input.setAttribute("aria-expanded", "false");
  // Shown when the box is tapped or typed in (or ↓ is pressed), not just because it got focus:
  // a new invoice puts the cursor here, and the list opening by itself was in the way.
  input.addEventListener("click", () => showItemSuggest(input));
  input.addEventListener("input", () => showItemSuggest(input));
  // Closes when the box loses focus, unless the list itself is being scrolled or tapped
  input.addEventListener("blur", () => { setTimeout(() => { if (itemSuggest?.input === input && !itemSuggest.inUse) closeItemSuggest(); }, 0); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!itemSuggest) showItemSuggest(input);
      e.preventDefault();
      moveItemSuggest(e.key === "ArrowDown" ? 1 : -1);
    } else if (e.key === "Enter" && itemSuggest && itemSuggest.active >= 0) {
      e.preventDefault();                                    // pick, don't send the form
      pickItemSuggest(itemSuggest.items[itemSuggest.active]);
    } else if (e.key === "Tab") {
      closeItemSuggest();
    }
  });
}
window.addEventListener("keydown", (e) => {             // window: runs before the pop-up's own Escape
  if (e.key !== "Escape" || !itemSuggest) return;
  e.stopPropagation();                                   // close the list, not the pop-up
  closeItemSuggest();
}, true);
document.addEventListener("pointerdown", (e) => {
  if (itemSuggest && e.target !== itemSuggest.input && !itemSuggest.panel.contains(e.target)) closeItemSuggest();
}, true);
window.addEventListener("scroll", placeItemSuggest, true);
window.addEventListener("resize", placeItemSuggest);

function addInvoiceLine() {
  if (!invoiceDraft || invoiceDraft.lines.length >= INVOICE_MAX_LINES) return;
  invoiceDraft.lines.push(blankInvoiceLine());
  renderInvoiceLines();
  document.getElementById(`invName${invoiceDraft.lines.length - 1}`)?.focus();
}

function removeInvoiceLine(i) {
  if (!invoiceDraft || invoiceDraft.lines.length <= 1) return;
  invoiceDraft.lines.splice(i, 1);
  renderInvoiceLines();
}

// A typed amount as a number with at most 2 decimals ("1,200.50" → 1200.5); null if it isn't one
function parseInvoiceAmount(text) {
  const v = String(text ?? "").replace(/[,\s₹%]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(v)) return null;
  return Number(v);
}
const round2 = (n) => Math.round(n * 100) / 100;

// One line's money the way the database works it out: gross, discount in ₹, amount
function invoiceLineMoney(quantity, rate, discount, discountType) {
  const gross = round2(quantity * rate);
  const off = discountType === "amount" ? discount : round2(gross * discount / 100);
  return { gross, off, amount: round2(gross - off) };
}

// The whole form checked the same way the database checks it
function checkedInvoice() {
  const d = invoiceDraft;
  const lines = d.lines
    .map(l => ({ ...l, name: l.name.trim(), description: l.description.trim() }))
    .filter(l => l.name || l.description || String(l.rate).trim());     // a fully empty extra line is ignored
  if (!lines.length) return { error: tx("Add at least one line.") };
  const out = [];
  let subtotal = 0, discount = 0;
  for (const l of lines) {
    const quantity = parseInvoiceAmount(l.quantity);
    const rate = parseInvoiceAmount(l.rate);
    const disc = String(l.discount).trim() === "" ? 0 : parseInvoiceAmount(l.discount);
    if (!l.name) return { error: tx("Each line needs an item name.") };
    if (quantity === null || quantity <= 0 || quantity > 10000) return { error: `${l.name}: ${tx("enter a quantity above 0.")}` };
    if (rate === null || rate > 10000000) return { error: `${l.name}: ${tx("enter a rate, e.g. 1500.")}` };
    if (disc === null) return { error: `${l.name}: ${tx("enter the discount as a number, e.g. 10.")}` };
    const m = invoiceLineMoney(quantity, rate, disc, l.discountType);
    if (l.discountType === "percent" && disc > 100) return { error: `${l.name}: ${tx("a discount can't be more than 100%.")}` };
    if (l.discountType === "amount" && disc > m.gross) return { error: `${l.name}: ${tx("the discount is more than the line's price.")}` };
    out.push({ name: l.name, description: l.description, quantity, unit: INVOICE_UNITS[l.unit] ? l.unit : "pcs", rate, discount: disc, discount_type: l.discountType, amount: m.amount, off: m.off });
    subtotal += m.gross; discount += m.off;
  }
  const total = round2(subtotal - discount);
  if (total <= 0) return { error: tx("The invoice total must be more than ₹0.") };

  const today = indiaToday();
  if (!d.invoiceDate || d.invoiceDate < addDays(today, -365) || d.invoiceDate > addDays(today, 30)) {
    return { error: tx("Pick an invoice date within the last year (or up to 30 days ahead).") };
  }
  const due = invoiceDueDate(d);
  if (d.terms === "custom" && (!due || due < d.invoiceDate)) return { error: tx("Pick a due date on or after the invoice date.") };
  return { lines: out, subtotal: round2(subtotal), discount: round2(discount), total, due };
}

function updateInvoiceTotal() {
  const box = document.getElementById("invSummary");
  if (!box || !invoiceDraft) return;
  let subtotal = 0, discount = 0;
  invoiceDraft.lines.forEach((l, i) => {
    const q = parseInvoiceAmount(l.quantity), r = parseInvoiceAmount(l.rate);
    const disc = String(l.discount).trim() === "" ? 0 : parseInvoiceAmount(l.discount);
    const el = document.getElementById(`invAmt${i}`);
    if (q === null || r === null) { if (el) { el.textContent = "—"; el.classList.add("is-empty"); } return; }
    const m = invoiceLineMoney(q, r, disc ?? 0, l.discountType);
    if (el) { el.textContent = inr(m.amount); el.classList.remove("is-empty"); }
    subtotal += m.gross; discount += m.off;
  });
  box.innerHTML = `
    <div class="inv-sum-row"><span>${escapeHtml(tx("Sub total"))}</span><span>${escapeHtml(inr(subtotal))}</span></div>
    ${discount > 0 ? `<div class="inv-sum-row"><span>${escapeHtml(tx("Discount"))}</span><span>− ${escapeHtml(inr(discount))}</span></div>` : ""}
    <div class="inv-sum-row is-total"><span>${escapeHtml(tx("Total (₹)"))}</span><span>${escapeHtml(inr(round2(subtotal - discount)))}</span></div>`;
}

// Step 2: show exactly what will be emailed, and send only after a second, deliberate tap
async function reviewInvoice(e, customerId) {
  e.preventDefault();
  const err = document.getElementById("invError");
  const c = checkedInvoice();
  if (c.error) { err.textContent = c.error; err.hidden = false; return; }
  err.hidden = true;
  const cust = await db.customers.get(customerId);
  if (!cust) return;
  const d = invoiceDraft;
  const email = (cust.email || "").trim();
  const termsLabel = tx((INVOICE_TERMS.find(o => o.value === d.terms) || INVOICE_TERMS[0]).label);
  const row = (label, value) => `
    <div class="acct-row"><div class="acct-row-main"><span class="acct-row-label">${escapeHtml(label)}</span></div>
      <span class="acct-row-value tabular-nums">${escapeHtml(value)}</span></div>`;
  openEditEntityModal({
    badgeText: tx("New invoice"),
    title: `${cust.firstName || ""} ${cust.lastName || ""}`.trim(),
    subtitle: tx("Check the invoice before sending."),
    bodyHtml: `
      <div class="acct-view">
        <div class="acct-rows">
          ${row(tx("Invoice date"), formatInvoiceDay(d.invoiceDate))}
          ${row(tx("Terms"), d.terms === "custom" ? tx("Custom") : termsLabel)}
          ${row(tx("Due date"), c.due ? formatInvoiceDay(c.due) : tx("Set by Zoho"))}
        </div>
        <div class="acct-rows" style="margin-top:12px;">
          ${c.lines.map(l => `
            <div class="acct-row">
              <div class="acct-row-main">
                <span class="acct-row-value">${escapeHtml(l.name)}</span>
                ${l.description ? `<span class="acct-row-note acct-row-note-muted">${escapeHtml(l.description)}</span>` : ""}
                <span class="acct-row-note acct-row-note-muted tabular-nums">${escapeHtml(String(l.quantity))} ${escapeHtml(unitShort(l.unit))} × ${escapeHtml(inr(l.rate))}${l.discount > 0
                  ? ` · ${escapeHtml(tx("discount"))} ${escapeHtml(l.discount_type === "percent" ? `${l.discount}%` : inr(l.discount))}` : ""}</span>
              </div>
              <span class="acct-row-value tabular-nums">${escapeHtml(inr(l.amount))}</span>
            </div>`).join("")}
          ${row(tx("Sub total"), inr(c.subtotal))}
          ${c.discount > 0 ? row(tx("Discount"), `− ${inr(c.discount)}`) : ""}
          ${row(tx("Total (₹)"), inr(c.total))}
        </div>
        ${d.notes.trim() ? `<p class="acct-row-help" style="margin-top:12px;"><b>${escapeHtml(tx("Customer notes"))}:</b> ${escapeHtml(d.notes.trim())}</p>` : ""}
        ${d.tc.trim() ? `<p class="acct-row-help"><b>${escapeHtml(tx("Terms and conditions"))}:</b> ${escapeHtml(d.tc.trim())}</p>` : ""}
        <p class="acct-row-help" style="margin-top:12px;">${escapeHtml(tx("Create invoice saves it in Zoho. Then send it by email or share it on WhatsApp or any app."))}</p>
        <div class="field-hint is-error" id="invSendError" role="alert" hidden></div>
        <div class="modal-actions" style="margin-top:12px;">
          <button type="button" class="icon-btn" onclick="openNewInvoice('${cust.id}')">${escapeHtml(tx("Back to edit"))}</button>
          <button type="button" class="btn-couture" id="invSendBtn" style="padding:11px 22px; font-size:0.86rem;"
                  onclick="sendInvoice('${cust.id}', true)">${escapeHtml(tx("Create invoice"))}</button>
        </div>
      </div>`
  });
  setEditModalBack(() => openNewInvoice(customerId));
}

async function sendInvoice(customerId, asDraft = false) {
  const sendBtn = document.getElementById("invSendBtn");
  const draftBtn = document.getElementById("invDraftBtn") || sendBtn;     // one button now: Create invoice
  const btn = asDraft ? draftBtn : sendBtn;
  const err = document.getElementById("invSendError");
  if (!btn || sendBtn.disabled || draftBtn.disabled || !invoiceDraft || invoiceDraft.customerId !== customerId) return;
  const label = btn.textContent;
  const d = invoiceDraft;
  const c = checkedInvoice();
  const fail = (text) => {
    sendBtn.disabled = draftBtn.disabled = false; btn.textContent = label; err.textContent = text; err.hidden = false;
  };
  if (c.error) return fail(c.error);
  if (!supabaseClient || !navigator.onLine) return fail(tx("Invoices need an internet connection."));
  err.hidden = true;
  sendBtn.disabled = draftBtn.disabled = true;
  btn.textContent = asDraft ? tx("Creating…") : tx("Sending…");
  const { data, error } = await supabaseClient.rpc("fitfolio_invoice_submit", {
    p_request_id: d.requestId,
    p_customer_id: customerId,
    p_invoice: {
      items: c.lines.map(l => ({ name: l.name, description: l.description, quantity: l.quantity, unit: l.unit, rate: l.rate,
                                 discount: l.discount, discount_type: l.discount_type })),
      invoice_date: d.invoiceDate,
      payment_terms: d.terms === "usual" || d.terms === "custom" ? null : Number(d.terms),
      due_date: d.terms === "custom" ? c.due : null,
      notes: d.notes.trim(),
      terms: d.tc.trim(),
      send: !asDraft,
    },
  });
  // A dropped connection may still have saved it: pressing again sends the same request id,
  // which the database recognises, so it can never make a second invoice.
  if (error) {
    return fail(/fitfolio_invoice_submit/.test(error.message || "")
      ? tx("Invoices need a database update (24-invoice-fields.sql).")
      : tx("Couldn't reach the server. Please try again."));
  }
  if (!data) return fail(tx("Couldn't reach the server. Please try again."));
  if (!data.ok) return fail(invoiceReasonText(data.reason));
  invoiceDraft = null;
  billingChanged();
  if (asDraft) return waitForNewInvoice(customerId, data.id || d.requestId);
  openClientInvoices(customerId);
}

// After Create invoice: wait (usually a few seconds) for it to be in Zoho, then open it with its two
// choices, Send by email or Share. If it takes long or fails, the client's Billing shows where it is
// (with Try again), as before.
async function waitForNewInvoice(customerId, requestId) {
  openEditEntityModal({
    badgeText: tx("New invoice"), title: tx("Creating invoice…"), subtitle: "",
    bodyHtml: `<div class="bill-view" id="newInvWait">
        <div class="inv-wait"><span class="inv-wait-spin" aria-hidden="true"></span>
          <p>${escapeHtml(tx("Saving it in Zoho. This usually takes a few seconds."))}</p></div>
      </div>`,
  });
  setEditModalBack(() => openClientInvoices(customerId));
  const box = document.getElementById("newInvWait");
  const started = Date.now();
  while (Date.now() - started < 60000) {
    await new Promise(r => setTimeout(r, 2000));
    if (document.getElementById("newInvWait") !== box) return;          // closed or moved on
    const { data } = await supabaseClient.rpc("fitfolio_invoice_list", { p_customer_id: customerId });
    const inv = (data?.invoices || []).find(x => x.id === requestId);
    if (!inv) continue;
    if (inv.status === "failed" || inv.stuck) break;
    if (inv.in_zoho && inv.invoice_number && inv.status !== "queued") {
      // Find it in Zoho by its number (one small lookup), and open it
      const found = await billingCall("find_invoice", { customer_id: customerId, invoice_number: inv.invoice_number });
      if (document.getElementById("newInvWait") !== box) return;
      if (found?.ok && found.invoice_id) {
        billingChanged();
        if (billing && billing.customerId === customerId) billing.summary = null;
        await billingFresh();          // the lists are read again next time (they don't have it yet)
        await openBillingInvoice(customerId, found.invoice_id, () => openClientInvoices(customerId), { justCreated: true });
        return;
      }
    }
  }
  if (document.getElementById("newInvWait") === box) openClientInvoices(customerId);
}

// ---------------- Notifications (My profile): daily email + phone notifications ----------------
// Staff ask to receive them; the owner approves in Staff access (owner's own: straight on).
// Phone notifications also need "Turn on for this device" on each phone (supabase/15-notifications.sql).
const PUSH_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/swift-task`; // the function's slug in Supabase (its display name is send-push);
const PUSH_OWNER_KEY = "fitfolio_push_user"; // whose notifications this phone receives

// After signing in: if this phone was getting someone else's notifications, stop them here
// (a shared phone shouldn't keep showing the previous person's alerts).
async function releaseOtherUsersPush() {
  try {
    const owner = localStorage.getItem(PUSH_OWNER_KEY);
    if (!owner || !supabaseClient) return;
    const authId = (await supabaseClient.auth.getUser())?.data?.user?.id;
    if (!authId || authId === owner) return;
    const sub = await currentPushSubscription();
    if (sub) {
      await supabaseClient.rpc("fitfolio_release_push", { p_endpoint: sub.endpoint });
      await sub.unsubscribe().catch(() => {});
    }
    localStorage.removeItem(PUSH_OWNER_KEY);
  } catch { /* best effort */ }
}
let notifyState = null;
const pushSupported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const isAppleMobile = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isStandaloneApp = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
// navigator.serviceWorker.ready never settles when the service worker didn't install (e.g. a
// cached file failed to download), which left Notifications on "Loading…" forever. Give up after a while.
function serviceWorkerReady(ms = 4000) {
  return Promise.race([
    navigator.serviceWorker.ready,
    new Promise((_, reject) => setTimeout(() => reject(new Error(tx("The app's background service isn't running. Reload the page and try again."))), ms))
  ]);
}
async function currentPushSubscription() {
  if (!pushSupported()) return null;
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    return reg ? await reg.pushManager.getSubscription() : null;
  } catch { return null; }
}
function urlBase64ToUint8Array(base64) {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}

async function loadNotifySettings() {
  const box = document.getElementById("acctNotify");
  if (!box) return;
  const errEl = document.getElementById("acctNotifyError");
  if (errEl) errEl.hidden = true;
  if (!supabaseClient || !navigator.onLine) {
    box.innerHTML = `<div class="acct-row"><div class="acct-row-main"><span class="acct-row-value is-empty">${escapeHtml(tx("Notification settings need an internet connection."))}</span></div></div>`;
    return;
  }
  const { data, error } = await supabaseClient.rpc("fitfolio_my_notify");
  if (error || !data || !data.ok) {
    box.innerHTML = `<div class="acct-row"><div class="acct-row-main"><span class="acct-row-value is-empty">${escapeHtml(tx("Notifications aren't set up yet (database update 15-notifications.sql)."))}</span></div></div>`;
    return;
  }
  const sub = await currentPushSubscription();
  notifyState = { ...data, thisDevice: Boolean(sub) };
  renderNotifyRows();
}

function renderNotifyRows() {
  const box = document.getElementById("acctNotify");
  if (!box || !notifyState) return;
  const st = notifyState;
  // Daily email and phone notifications: everyone's own choice (unless the owner blocked them).
  const statusText = (s) => s === "on" ? tx("On") : s === "blocked" ? tx("Turned off by the owner")
    : s === "requested" ? tx("Waiting for the owner's approval") : tx("Off");
  const askBtns = (kind, s) => {
    if (s === "blocked") return "";
    return s === "on" || (s === "requested" && !st.is_owner)
      ? `<button type="button" class="icon-btn acct-row-btn" onclick="requestNotify('${kind}', false)">${escapeHtml(tx("Turn off"))}</button>`
      : `<button type="button" class="icon-btn acct-row-btn" onclick="requestNotify('${kind}', true)">${escapeHtml(tx("Turn on"))}</button>`;
  };
  let pushValue = statusText(st.push_status);
  let deviceBtn = "";
  if (st.push_status === "on") {
    pushValue += " · " + (st.thisDevice ? tx("on this device") : tx("not on this device yet"));
    deviceBtn = st.thisDevice
      ? `<button type="button" class="icon-btn acct-row-btn" onclick="togglePushThisDevice(false)">${escapeHtml(tx("Turn off for this device"))}</button>`
      : `<button type="button" class="btn-couture acct-row-btn" onclick="togglePushThisDevice(true)">${escapeHtml(tx("Turn on for this device"))}</button>`;
  }
  box.innerHTML = `
    <div class="acct-row">
      <div class="acct-row-main">
        <span class="acct-row-label">${escapeHtml(tx("Daily email summary"))}</span>
        <span class="acct-row-value${st.email_status === "on" ? "" : " is-empty"}">${escapeHtml(statusText(st.email_status))}</span>
        <span class="acct-row-note acct-row-note-muted">${escapeHtml(tx("One email at 8 pm with the day's activity, only when there's something to report."))}</span>
      </div>
      <div class="acct-row-btns">${askBtns("email", st.email_status)}</div>
    </div>
    <div class="acct-row">
      <div class="acct-row-main">
        <span class="acct-row-label">${escapeHtml(tx("Phone notifications"))}</span>
        <span class="acct-row-value${st.push_status === "on" ? "" : " is-empty"}">${escapeHtml(pushValue)}</span>
        <span class="acct-row-note acct-row-note-muted">${escapeHtml(tx("New client measurements, new-link requests, client notes and staff requests."))}</span>
      </div>
      <div class="acct-row-btns">${deviceBtn}${askBtns("push", st.push_status)}</div>
    </div>`;
}

async function requestNotify(kind, on) {
  const errEl = document.getElementById("acctNotifyError");
  if (errEl) errEl.hidden = true;
  if (!on && kind === "push") await togglePushThisDevice(false, true);
  const { data, error } = await supabaseClient.rpc("fitfolio_request_notify", { p_kind: kind, p_on: on });
  if (error || !data?.ok) {
    const why = data?.status === "blocked" ? tx("The owner turned these off for you.")
      : data?.status === "owner_only" ? tx("The daily email summary goes to the owner only.")
      : error?.message || tx("Couldn't change this. Please try again.");
    if (errEl) { errEl.textContent = why; errEl.hidden = false; }
    return;
  }
  if (on && data.status === "requested") showAppToast(tx("Request sent. The owner will approve it in Staff access."), "info", 5000);
  await loadNotifySettings();
  if (on && kind === "push" && data.status === "on" && !notifyState?.thisDevice) await togglePushThisDevice(true);
}

// Registers (or removes) this phone/computer for phone notifications
async function togglePushThisDevice(on, quiet = false) {
  const errEl = document.getElementById("acctNotifyError");
  const fail = (msg) => { if (quiet) return; if (errEl) { errEl.textContent = msg; errEl.hidden = false; } };
  if (errEl && !quiet) errEl.hidden = true;
  try {
    if (!on) {
      const sub = await currentPushSubscription();
      if (sub) {
        await supabaseClient.rpc("fitfolio_remove_push_subscription", { p_endpoint: sub.endpoint });
        await sub.unsubscribe();
      }
      localStorage.removeItem(PUSH_OWNER_KEY);
      if (!quiet) await loadNotifySettings();
      return;
    }
    if (!pushSupported()) return fail(tx("This browser can't show notifications. On iPhone/iPad, add the app to the Home Screen and open it from there."));
    if (isAppleMobile() && !isStandaloneApp()) return fail(tx("On iPhone/iPad, first add the app to the Home Screen (Share → Add to Home Screen), then open it from there and turn this on."));
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return fail(tx("Notifications are blocked for this app. Allow them in the device's settings, then try again."));
    const res = await fetch(PUSH_FUNCTION_URL).catch(() => null);
    const keyInfo = res && res.ok ? await res.json().catch(() => null) : null;
    if (!keyInfo?.publicKey) return fail(tx("Phone notifications aren't set up on the server yet (see supabase/15-notifications.sql)."));
    const reg = await serviceWorkerReady(8000);
    const old = await reg.pushManager.getSubscription();
    if (old) await old.unsubscribe().catch(() => {});
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(keyInfo.publicKey) });
    const j = sub.toJSON();
    const { data, error } = await supabaseClient.rpc("fitfolio_save_push_subscription", { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth });
    if (error || !data?.ok) { await sub.unsubscribe().catch(() => {}); return fail(error?.message || tx("Couldn't turn this on. Please try again.")); }
    const authId = (await supabaseClient.auth.getUser())?.data?.user?.id;
    if (authId) localStorage.setItem(PUSH_OWNER_KEY, authId);
    showAppToast(tx("Phone notifications are on for this device."), "info", 4000);
    await loadNotifySettings();
  } catch (err) {
    fail(err?.message || String(err));
  }
}

// ---------------- Install app (profile menu) ----------------
// Installs FitFolio like an app, straight from the website (no app store):
//  • Chrome / Edge on Android, Windows, Mac: the browser's own install prompt
//  • iPhone / iPad: Safari can't be asked to install, so show the two taps (Share → Add to Home Screen)
// Hidden once the app is installed and opened as an app.
let deferredInstallPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault(); // show our menu item instead of the browser's mini bar
  deferredInstallPrompt = e;
  updateInstallMenuItem();
});
window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  updateInstallMenuItem();
  showAppToast(tx("FitFolio is installed. Open it from your home screen or app list."), "info", 5000);
});
function updateInstallMenuItem() {
  const item = document.getElementById("installAppMenuItem");
  if (!item) return;
  item.hidden = isStandaloneApp() || !(deferredInstallPrompt || isAppleMobile());
}
async function installApp() {
  if (deferredInstallPrompt) {
    const prompt = deferredInstallPrompt;
    deferredInstallPrompt = null; // a prompt can be used only once
    prompt.prompt();
    await prompt.userChoice.catch(() => null);
    updateInstallMenuItem();
    return;
  }
  if (isAppleMobile()) {
    const shareIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>`;
    await showDialog({
      title: tx("Install app"),
      badgeText: tx("iPhone / iPad"),
      bodyHtml: `<ol style="margin:0;padding-left:20px;line-height:1.8;">
        <li>${escapeHtml(tx("Open this page in Safari."))}</li>
        <li>${escapeHtml(tx("Tap the Share button"))} ${shareIcon}</li>
        <li>${escapeHtml(tx("Choose “Add to Home Screen”, then Add."))}</li>
      </ol>
      <p style="margin:12px 0 0;color:var(--muted);font-size:0.86rem;">${escapeHtml(tx("Then open FitFolio from its Home Screen icon. Phone notifications work only there."))}</p>`
    });
    return;
  }
  showAppToast(tx("Use your browser's menu → Install app (or Add to Home screen)."), "info", 6000);
}
updateInstallMenuItem();

// Tapping a notification while the app is open: show the bell's list
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("message", (e) => {
    if (e.data?.type === "fitfolio-notification-open") {
      if (typeof window.refreshNotifications === "function") window.refreshNotifications();
      document.getElementById("notifBellBtn")?.click();
    }
  });
}

// My profile rows: each shows its value with its own Edit / Add / Change button; only that one
// row opens for editing, with its own Save. Nothing on the page can be typed into until then.
const ACCT_ROWS = {
  name:     { label: "Name" },
  phone:    { label: "Phone" },
  email:    { label: "Sign-in email" },
  password: { label: "Password" }
};
let acctPendingEmail = "";

function accountRowValue(field) {
  if (field === "name") return activeUser.displayName || "";
  if (field === "phone") return activeUser.phone || "";
  if (field === "email") return activeUser.email || "";
  return "••••••••";
}

function renderAccountRow(field, editing = false) {
  const row = document.querySelector(`#accountSettingsForm .acct-row[data-field="${field}"]`);
  if (!row) return;
  const label = tx(ACCT_ROWS[field].label);
  const value = accountRowValue(field);
  if (!editing) {
    const action = field === "phone" && !value ? tx("Add") : (field === "email" || field === "password") ? tx("Change") : tx("Edit");
    const note = field === "email" && acctPendingEmail
      ? `<span class="acct-row-note">${escapeHtml(tx("Waiting for confirmation:"))} ${escapeHtml(acctPendingEmail)}</span>` : "";
    row.classList.remove("is-editing");
    row.innerHTML = `
      <div class="acct-row-main">
        <span class="acct-row-label">${escapeHtml(label)}</span>
        <span class="acct-row-value${value ? "" : " is-empty"}">${escapeHtml(value || tx("Not added"))}</span>
        ${note}
      </div>
      <div class="acct-row-btns">
        ${field === "password" ? `<button type="button" class="auth-link acct-forgot-link" onclick="sendProfilePasswordReset()">${escapeHtml(tx("Forgot password?"))}</button>` : ""}
        <button type="button" class="icon-btn acct-row-btn" onclick="renderAccountRow('${field}', true)">${escapeHtml(action)}</button>
      </div>`;
    return;
  }
  // Only one row open at a time
  Object.keys(ACCT_ROWS).forEach(f => { if (f !== field) { const r = document.querySelector(`#accountSettingsForm .acct-row[data-field="${f}"]`); if (r?.classList.contains("is-editing")) renderAccountRow(f); } });
  row.classList.add("is-editing");
  const eye = (id) => typeof togglePasswordVisibility === "function"
    ? `<button type="button" class="eye-toggle-btn" aria-label="${escapeHtml(tx("Show or hide password"))}" onclick="togglePasswordVisibility('${id}', this)"></button>` : "";
  const pwField = (id, lbl, auto) => `
    <div class="floating-field" style="margin-bottom:10px;">
      <label for="${id}">${escapeHtml(tx(lbl))}</label>
      <div class="password-input-wrap"><input type="password" id="${id}" class="lux-input auth-input" autocomplete="${auto}" />${eye(id)}</div>
    </div>`;
  let fields = "";
  if (field === "name") {
    fields = `<div class="floating-field"><label for="acctName">${escapeHtml(label)}</label>
      <input type="text" id="acctName" class="lux-input" autocomplete="name" maxlength="80" value="${escapeHtml(value)}" /></div>`;
  } else if (field === "phone") {
    fields = `<div class="floating-field"><label for="acctPhone">${escapeHtml(label)}</label>
      <input type="tel" id="acctPhone" class="lux-input" autocomplete="tel" inputmode="tel" maxlength="20" placeholder="+91 98765 43210" value="${escapeHtml(value)}"
             oninput="sanitizePhoneInput(this)" /></div>`;
  } else if (field === "email") {
    fields = `<p class="acct-row-help">${escapeHtml(tx("You'll sign in with the new email after confirming it from the link we email you."))}</p>
      <div class="floating-field"><label for="acctNewEmail">${escapeHtml(tx("New sign-in email"))}</label>
      <input type="email" id="acctNewEmail" class="lux-input" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" placeholder="you@example.com" /></div>`;
  } else {
    fields = `${pwField("acctCurrentPw", "Current password", "current-password")}
      ${pwField("acctNewPw", "New password", "new-password")}
      <ul class="pw-rules" id="acctPwRules" hidden></ul>
      ${pwField("acctConfirmPw", "Confirm new password", "new-password")}
      <button type="button" class="auth-link acct-forgot-link" onclick="sendProfilePasswordReset()">${escapeHtml(tx("Forgot your current password?"))}</button>`;
  }
  row.innerHTML = `
    <div class="acct-row-edit">
      ${fields}
      <div class="field-hint is-error" id="acctError" hidden></div>
      <div class="acct-row-actions">
        <button type="button" class="icon-btn" onclick="renderAccountRow('${field}')">${escapeHtml(t("btnCancel"))}</button>
        <button type="button" class="btn-couture" id="acctSaveBtn" style="padding:10px 20px; font-size:0.86rem;" onclick="saveAccountRow('${field}')">${escapeHtml(tx("Save"))}</button>
      </div>
    </div>`;
  row.querySelectorAll("input").forEach(inp => inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); saveAccountRow(field); } }));
  if (field === "password") {
    if (typeof syncEyeIcon === "function") row.querySelectorAll(".eye-toggle-btn").forEach(btn => {
      const input = btn.closest(".password-input-wrap")?.querySelector("input");
      if (input) syncEyeIcon(input, btn);
    });
    const email = activeUser.email || "";
    const newPw = document.getElementById("acctNewPw");
    const rules = document.getElementById("acctPwRules");
    const syncRules = () => { rules.hidden = !newPw.value && document.activeElement !== newPw; renderPasswordChecklist("acctPwRules", newPw.value, email); };
    ["input", "focus", "blur"].forEach(ev => newPw.addEventListener(ev, syncRules));
    syncRules();
  }
  row.querySelector("input")?.focus({ preventScroll: true });
}

// "Forgot your current password?" in My profile: emails a reset link to the sign-in email
// (the same link as "Forgot password?" on the sign-in screen).
async function sendProfilePasswordReset() {
  const errEl = document.querySelector('#accountSettingsForm .acct-row[data-field="password"] #acctError');
  const fail = (msg) => { if (errEl) { errEl.textContent = msg; errEl.hidden = false; } else showAppToast(msg, "warn", 6000); };
  const email = activeUser?.email || "";
  if (!email) return;
  if (!supabaseClient || !navigator.onLine) return fail(tx("Sending a reset link needs an internet connection."));
  const { error } = await supabaseClient.auth.resetPasswordForEmail(email, { redirectTo: appBaseUrl() });
  if (error) return fail(error.message);
  renderAccountRow("password");
  showAppToast(tx("We've emailed you a link to set a new password.") + ` (${email})`, "info", 7000);
}

// Saves one row. Name and phone save on this device and sync; email and password go to the
// sign-in account (they need the internet).
async function saveAccountRow(field) {
  const errEl = document.getElementById("acctError");
  const showErr = (msg) => { errEl.textContent = msg || ""; errEl.hidden = !msg; };
  showErr("");
  const btn = document.getElementById("acctSaveBtn");
  const email = activeUser.email || "";
  const online = Boolean(supabaseClient && navigator.onLine);
  const saveUser = async (changes) => {
    const now = new Date().toISOString();
    const existing = await db.users.get(activeUser.id);
    await db.users.put({ ...(existing || {}), id: activeUser.id, email, displayName: activeUser.displayName || "", avatarUrl: existing?.avatarUrl ?? activeUser.avatarUrl ?? "", ...changes, deletedAt: null, updatedAt: now, syncStatus: "pending" });
    activeUser = { ...activeUser, ...changes };
    renderHeaderProfile();
    await updateQueueStatus();
    scheduleBackgroundSync(100);
  };
  try {
    btn.disabled = true;
    if (field === "name") {
      const name = document.getElementById("acctName").value.trim();
      if (!name) { btn.disabled = false; return showErr(tx("Please enter your name.")); }
      if (name !== (activeUser.displayName || "")) await saveUser({ displayName: name });
      const titleEl = document.getElementById("editEntityModalTitle");
      if (titleEl) titleEl.textContent = name;
    } else if (field === "phone") {
      const phone = document.getElementById("acctPhone").value.trim().replace(/\s+/g, " ");
      const digits = phone.replace(/\D/g, "");
      if (phone && (digits.length < 7 || digits.length > 15 || !/^\+?[\d\s()-]+$/.test(phone))) { btn.disabled = false; return showErr(tx("Please enter a valid phone number.")); }
      if (phone !== (activeUser.phone || "")) await saveUser({ phone });
    } else if (field === "email") {
      const newEmail = document.getElementById("acctNewEmail").value.trim().toLowerCase();
      if (!isValidEmail(newEmail)) { btn.disabled = false; return showErr(tx("Please enter a valid email address.")); }
      if (newEmail === email) { btn.disabled = false; return showErr(tx("That's already your sign-in email.")); }
      if (!online) { btn.disabled = false; return showErr(tx("Changing your sign-in email needs an internet connection.")); }
      const { error } = await supabaseClient.auth.updateUser({ email: newEmail }, { emailRedirectTo: appBaseUrl() });
      if (error) { btn.disabled = false; return showErr(error.message); }
      acctPendingEmail = newEmail;
      showAppToast(tx("Check your new email for a confirmation link."), "info", 6000);
    } else {
      const currentPw = document.getElementById("acctCurrentPw").value;
      const newPwVal = document.getElementById("acctNewPw").value;
      const confirmPw = document.getElementById("acctConfirmPw").value;
      if (!currentPw) { btn.disabled = false; return showErr(tx("Enter your current password.")); }
      if (!checkPasswordComplexity(newPwVal, email).valid) {
        renderPasswordChecklist("acctPwRules", newPwVal, email);
        document.getElementById("acctPwRules").hidden = false;
        btn.disabled = false;
        return showErr(tx("The new password doesn't meet all the rules below."));
      }
      if (newPwVal !== confirmPw) { btn.disabled = false; return showErr(tx("The new password and its confirmation don't match.")); }
      if (!online) { btn.disabled = false; return showErr(tx("Changing the password needs an internet connection.")); }
      const { error: signErr } = await supabaseClient.auth.signInWithPassword({ email, password: currentPw });
      if (signErr) { btn.disabled = false; return showErr(tx("The current password isn't right.")); }
      const { error: upErr } = await supabaseClient.auth.updateUser({ password: newPwVal });
      if (upErr) { btn.disabled = false; return showErr(upErr.message); }
      await upsertLocalUserAfterCloudAuth(email, newPwVal);   // offline sign-in uses the new password too
      storeBrowserCredential(email, newPwVal, activeUser.displayName || "");
      showAppToast(tx("Password changed."), "info", 3500);
    }
  } catch (err) {
    if (btn) btn.disabled = false;
    return showErr(err?.message || String(err));
  }
  renderAccountRow(field);
}

// ================= DELETE MY ACCOUNT =================
// Deletes the signed-in staff member's own account on the server (staff access, profile and
// login — see supabase/06-delete-my-account.sql). Client records stay: they belong to the
// boutique. The owner account can't be deleted. Everything must be synced first, because
// once the login is gone this device can no longer upload.
async function countPendingChanges() {
  const tables = [db.customers, db.measurements, db.customMeasurements, db.customerLinks];
  const counts = await Promise.all(tables.map(tb => tb.where("syncStatus").equals("pending").count()));
  return counts.reduce((a, b) => a + b, 0);
}

async function deleteCurrentAccount() {
  if (!activeUser) return;
  if (!supabaseClient || !navigator.onLine) {
    await showDialog({ title: t("deleteAcctTitle"), bodyHtml: `<p>${escapeHtml(t("deleteAcctOffline"))}</p>`, badgeType: "warn" });
    return;
  }
  if (cloudIsOwner) {
    await showDialog({ title: t("deleteAcctTitle"), bodyHtml: `<p>${escapeHtml(t("deleteAcctOwner"))}</p>`, badgeType: "warn" });
    return;
  }

  // Upload anything waiting first; refuse if something still can't be sent.
  await syncNow(false);
  const pending = await countPendingChanges();
  if (pending > 0) {
    await showDialog({ title: t("deleteAcctTitle"), bodyHtml: `<p>${escapeHtml(t("deleteAcctPending", { n: pending }))}</p>`, badgeType: "warn" });
    return;
  }

  const email = activeUser.email || "";
  openEditEntityModal({
    badgeText: t("deleteAcctBadge"),
    title: t("deleteAcctTitle"),
    subtitle: email,
    bodyHtml: `
      <form id="deleteAccountForm" onsubmit="confirmDeleteAccount(event)">
        <p style="margin-bottom:10px;">${escapeHtml(t("deleteAcctWhat"))}</p>
        <ul class="delete-acct-list">
          <li>${escapeHtml(t("deleteAcctPoint1"))}</li>
          <li>${escapeHtml(t("deleteAcctPoint2"))}</li>
          <li>${escapeHtml(t("deleteAcctPoint3"))}</li>
        </ul>
        <div class="floating-field" style="margin:16px 0 18px;">
          <label for="deleteConfirmEmail">${escapeHtml(t("deleteAcctTypeEmail", { email }))}</label>
          <input type="email" id="deleteConfirmEmail" class="lux-input" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${escapeHtml(email)}" />
        </div>
        <div class="field-hint is-error" id="deleteAcctError" hidden></div>
        <div class="modal-actions">
          <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(t("btnNoCancel"))}</button>
          <button type="submit" class="btn-couture btn-danger" id="deleteAcctSubmit" disabled>${escapeHtml(t("deleteAcctConfirmBtn"))}</button>
        </div>
      </form>`
  });
  const input = document.getElementById("deleteConfirmEmail");
  const submit = document.getElementById("deleteAcctSubmit");
  input.addEventListener("input", () => {
    submit.disabled = normalizeIdentifier(input.value) !== normalizeIdentifier(email);
  });
  input.focus();
}

async function confirmDeleteAccount(e) {
  e.preventDefault();
  if (!activeUser) return;
  const email = activeUser.email || "";
  const input = document.getElementById("deleteConfirmEmail");
  const submit = document.getElementById("deleteAcctSubmit");
  const errBox = document.getElementById("deleteAcctError");
  if (normalizeIdentifier(input.value) !== normalizeIdentifier(email)) return;

  submit.disabled = true;
  submit.textContent = t("deleteAcctWorking");
  errBox.hidden = true;
  try {
    const { data, error } = await supabaseClient.rpc("fitfolio_delete_my_account");
    if (error) throw error;
    if (!data || !data.ok) {
      const msg = data && data.status === "owner" ? t("deleteAcctOwner") : t("deleteAcctFailed");
      throw Object.assign(new Error(msg), { friendly: true });
    }
  } catch (err) {
    console.warn("[FitFolio] delete account failed", err);
    const setupMissing = /fitfolio_delete_my_account|schema cache|function/i.test((err && err.message) || "") && !err.friendly;
    errBox.textContent = err.friendly ? err.message : (setupMissing ? t("deleteAcctSetup") : t("deleteAcctFailed"));
    errBox.hidden = false;
    submit.disabled = false;
    submit.textContent = t("deleteAcctConfirmBtn");
    return;
  }

  // The account is gone on the server. Clear this device: the person has left, and every
  // record is already safely in the cloud for the next staff member who signs in.
  try {
    clearFittingDraft();
    localStorage.removeItem(REMEMBERED_DEVICE_KEY);
    localStorage.removeItem(PASSKEY_DEVICE_KEY);
    sessionStorage.removeItem(ACTIVE_TAB_SESSION_KEY);
    [LAST_PULL_V2_KEY, LAST_FULL_PULL_KEY, LAST_PULL_USER_KEY].forEach(k => localStorage.removeItem(k));
    await db.transaction("rw", db.customers, db.measurements, db.customMeasurements, db.customerLinks, db.users, async () => {
      await Promise.all([db.customers.clear(), db.measurements.clear(), db.customMeasurements.clear(), db.customerLinks.clear(), db.users.clear()]);
    });
    if (typeof Dexie !== "undefined") Dexie.delete("FitFolioBackups").catch(() => {});
  } catch (cleanupErr) {
    console.warn("[FitFolio] local cleanup after account deletion", cleanupErr);
  }
  await supabaseClient.auth.signOut({ scope: "local" }).catch(() => {});

  activeUser = null;
  cloudIsOwner = false;
  closeEditEntityModal();
  renderHeaderProfile();
  const rememberBox = document.getElementById("rememberDeviceCheck");
  if (rememberBox) rememberBox.checked = false;
  setAuthMode("signin");
  await switchView("loginView", { replaceHistory: true });
  await updateQueueStatus();
  await showDialog({ title: t("deleteAcctDoneTitle"), bodyHtml: `<p>${escapeHtml(t("deleteAcctDoneBody"))}</p>`, badgeType: "ok" });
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

// "Remember this device" now remembers only the email address. The password is never stored.
function saveRememberedCredentials(userId, email) {
  localStorage.setItem(
    REMEMBERED_DEVICE_KEY,
    JSON.stringify({ userId, email, rememberedAt: new Date().toISOString() })
  );
}

function applyRememberedAutofillOnLoad() {
  const raw = localStorage.getItem(REMEMBERED_DEVICE_KEY);
  const emailInput = document.getElementById("loginEmail");
  const rememberBox = document.getElementById("rememberDeviceCheck");
  if (!raw) return;
  try {
    const parsed = JSON.parse(raw);
    if (parsed.secret) {
      // Older versions stored the password here: remove it.
      delete parsed.secret;
      localStorage.setItem(REMEMBERED_DEVICE_KEY, JSON.stringify(parsed));
    }
    if (emailInput && parsed.email) emailInput.value = parsed.email;
    if (rememberBox) rememberBox.checked = true;
  } catch (_) {
    localStorage.removeItem(REMEMBERED_DEVICE_KEY);
  }
}

// ================= CLOUD SIGN-IN (SUPABASE AUTH) =================
// Staff accounts are real Supabase Auth accounts. The database only shares client data with
// signed-in staff whose email is on the boutique's approved list (see supabase/02-security.sql).
// A local PBKDF2 hash is still kept ON THIS DEVICE ONLY so a returning user can unlock offline.
const AUTH_RECOVERY_FLAG = "fitfolio_pw_recovery";
let passwordRecoveryActive = false;

// Disables the form's submit button and shows a spinner while the action runs,
// so a slow connection can't cause double submits.
function withBusy(event, handler) {
  event.preventDefault();
  const form = event.target;
  const btn = form.querySelector('button[type="submit"]');
  if (btn && btn.disabled) return false;
  const label = btn ? btn.innerHTML : "";
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="btn-spinner" aria-hidden="true"></span>${label}`;
  }
  Promise.resolve()
    .then(() => handler(event))
    .catch(async (err) => {
      console.error(err);
      await showDialog({ title: t("dialogErrorBadge"), bodyHtml: `<p>${escapeHtml(err?.message || "Please try again.")}</p>`, badgeType: "err" });
    })
    .finally(() => {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = btn.dataset.label || label;
        delete btn.dataset.label;
      }
    });
  return false;
}

// Offer the browser's password manager the new credentials, so autofill works next time.
function storeBrowserCredential(email, password, name = "") {
  try {
    if (window.PasswordCredential && navigator.credentials && navigator.credentials.store) {
      const cred = new PasswordCredential({ id: email, password, name: name || email });
      navigator.credentials.store(cred).catch(() => {});
    }
  } catch (_) {}
}

// Where links in sign-up / password-reset / email-change emails send people back to.
// When the app runs on this computer (Live Server, localhost) those links would point at
// 127.0.0.1, which doesn't open on a phone or once the local server stops, so they go to the
// live site instead. (The live address must be in Supabase → Authentication → URL Configuration.)
const APP_PUBLIC_URL = "https://fitfolio-afb.netlify.app/";
function appBaseUrl() {
  const host = window.location.hostname;
  const isLocal = window.location.protocol === "file:" || host === "localhost" || host === "127.0.0.1" ||
    host === "[::1]" || /^(10|192\.168|172\.(1[6-9]|2\d|3[01]))\./.test(host);
  return isLocal ? APP_PUBLIC_URL : window.location.origin + window.location.pathname;
}

async function getCloudSession() {
  if (!supabaseClient) return null;
  try {
    const { data } = await supabaseClient.auth.getSession();
    return data?.session || null;
  } catch (_) {
    return null;
  }
}

// Registers this account with the boutique (first time) and reports its access.
// Anyone may create an account, but only staff the owner approved can see client data.
let cloudIsOwner = false;
let cloudStaffStatus = "";   // approved / pending / revoked (the download history notes it, see LAST_PULL_USER_KEY)
// Billing (invoices, payments, Zoho status): the owner, and staff whose request the owner approved
// (database update 28). Before that update the server sends no can_bill: every approved staff
// member keeps billing, as before. Remembered for offline starts; the server always has the last word.
const CAN_BILL_KEY = "fitfolio_can_bill";
let cloudCanBill = (() => { try { return localStorage.getItem(CAN_BILL_KEY) !== "0"; } catch (_) { return true; } })();
let cloudBillStatus = cloudCanBill ? "on" : "off";      // 'on' | 'requested' | 'off'
function setBillingAccess(canBill, status) {
  const before = `${cloudCanBill}|${cloudBillStatus}`;
  cloudCanBill = Boolean(canBill);
  cloudBillStatus = cloudCanBill ? "on" : (status === "requested" ? "requested" : "off");
  try { localStorage.setItem(CAN_BILL_KEY, cloudCanBill ? "1" : "0"); } catch (_) { /* private mode */ }
  // Redraw the Billing page only when access really changed (a redraw closes anything open on it)
  applyBillingAccess(before !== `${cloudCanBill}|${cloudBillStatus}`);
}
// Hides what needs billing access: the Home card, a client's Billing button, Zoho status in the menu.
// The Billing page stays in the menu: there, staff without access can ask for it.
function applyBillingAccess(changed = true) {
  document.body.classList.toggle("no-billing", !cloudCanBill);
  if (changed && currentViewId === "billingView") mountBillingBook();
}
async function cloudIsApprovedStaff(displayName = "") {
  try {
    const { data, error } = await supabaseClient.rpc("fitfolio_request_access", { p_display_name: displayName || "" });
    if (error) return { ok: false, reason: error.message };
    cloudIsOwner = !!data?.is_owner;
    cloudStaffStatus = data?.status || "";
    if (data?.status === "approved") {
      setBillingAccess(data.can_bill === undefined ? true : data.can_bill, data.bill_status);
    }
    return { ok: data?.status === "approved", status: data?.status || "unknown", isOwner: cloudIsOwner };
  } catch (err) {
    return { ok: false, reason: err.message };
  }
}

// Returns { ok } | { ok:false, needsConfirm } | { ok:false, invalid } | { ok:false, notApproved } | { ok:false, message }
async function cloudSignIn(email, password) {
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) {
    const msg = (error.message || "").toLowerCase();
    if (msg.includes("not confirmed")) return { ok: false, needsConfirm: true };
    if (msg.includes("invalid login") || error.status === 400) return { ok: false, invalid: true };
    return { ok: false, message: error.message };
  }
  if (!data?.session) return { ok: false, message: "Sign-in did not return a session." };
  const staff = await cloudIsApprovedStaff();
  if (!staff.ok) {
    await supabaseClient.auth.signOut();
    return { ok: false, notApproved: true };
  }
  return { ok: true };
}

async function cloudSignUp(email, password, displayName = "") {
  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: appBaseUrl() }
  });
  if (error) {
    const msg = (error.message || "").toLowerCase();
    if (msg.includes("already registered") || msg.includes("already exists")) return { ok: false, exists: true };
    return { ok: false, message: error.message };
  }
  // Supabase hides whether an email exists: an existing account comes back with no identities.
  if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    return { ok: false, exists: true };
  }
  if (!data?.session) return { ok: false, needsConfirm: true };
  const staff = await cloudIsApprovedStaff(displayName);
  if (!staff.ok) {
    await supabaseClient.auth.signOut();
    return { ok: false, notApproved: true };
  }
  return { ok: true };
}

function requireEmailIdentifier(idCheck) {
  if (!idCheck.ok) return idCheck;
  if (!idCheck.normalized.includes("@")) {
    return { ok: false, reason: "Please sign in with your email address. Usernames can't be used for cloud sign-in." };
  }
  return idCheck;
}

// Save/refresh this device's local profile + offline-unlock hash after a successful cloud sign-in.
async function upsertLocalUserAfterCloudAuth(email, password, displayNameHint = "") {
  const authUser = (await supabaseClient.auth.getUser())?.data?.user;
  await pullUsersFromCloud();
  let existing = await db.users.where("email").equals(email).first();
  // Signed in with a new email (changed from My profile): same person, same account id
  if (!existing && authUser?.id) existing = await db.users.get(authUser.id);
  const emailChanged = Boolean(existing && existing.email !== email);
  // No password with Face ID / fingerprint sign-in: keep this device's copy of the password (for
  // offline unlock) as it was.
  const hashed = password ? await hashPassword(password) : null;
  const now = new Date().toISOString();
  const record = {
    ...(existing || {}),
    id: existing ? existing.id : (authUser?.id || crypto.randomUUID()),
    email,
    displayName: existing?.displayName || displayNameHint || email.split("@")[0],
    avatarUrl: existing?.avatarUrl || "",
    passwordHash: hashed ? hashed.hashHex : (existing?.passwordHash || ""),
    passwordSalt: hashed ? hashed.saltHex : (existing?.passwordSalt || ""),
    deletedAt: null,
    updatedAt: existing && !existing.deletedAt && !emailChanged ? existing.updatedAt : now,
    syncStatus: existing && !existing.deletedAt && !emailChanged ? existing.syncStatus : "pending"
  };
  await db.users.put(record);
  return record;
}

// ---------------- Face ID / fingerprint sign-in (passkeys, Supabase Auth) ----------------
// Turned on per device in My profile: the phone or computer makes a passkey that only its own
// screen lock (Face ID, Touch ID, Windows Hello, fingerprint) can use, and Supabase checks it at
// each sign-in, so it is a real sign-in, not just a lock over a stored password. Needs the
// internet; offline, the password still unlocks the device's copy as before.
// Needs Supabase → Authentication → Passkeys switched on, with the site's address.
const PASSKEY_DEVICE_KEY = "fitfolio_passkey_device_v1";   // { userId, passkeyId } of the passkey made here

function deviceUnlockName() {
  const ua = navigator.userAgent || "";
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "Face ID / Touch ID";
  if (/Android/.test(ua)) return tx("Fingerprint or face unlock");
  if (/Macintosh|Mac OS X/.test(ua)) return "Touch ID";
  if (/Windows/.test(ua)) return "Windows Hello";
  return tx("This device's screen lock");
}

let deviceUnlockReady = null;   // checked once: browser, secure address, a built-in Face ID / fingerprint
function deviceUnlockSupported() {
  if (!deviceUnlockReady) {
    deviceUnlockReady = (async () => {
      if (!supabaseClient || typeof supabaseClient.auth.signInWithPasskey !== "function" ||
          typeof supabaseClient.auth.registerPasskey !== "function" ||
          !window.isSecureContext || !window.PublicKeyCredential) return false;
      try { return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch (_) { return false; }
    })();
  }
  return deviceUnlockReady;
}

function passkeyOnThisDevice() {
  try { return JSON.parse(localStorage.getItem(PASSKEY_DEVICE_KEY) || "null"); } catch (_) { return null; }
}

// "" = the person cancelled (nothing to show)
function passkeyErrorText(error, fallback) {
  const code = error?.code || "";
  const text = `${error?.name || ""} ${error?.message || ""}`;
  if (code === "ERROR_CEREMONY_ABORTED" || /NotAllowedError|AbortError|cancel|abort/i.test(text)) return "";
  console.warn("[FitFolio] passkey", error);
  // The browser refuses a passkey for an address other than the one set in Supabase → Passkeys
  if (/SecurityError|ERROR_INVALID_RP_ID|ERROR_INVALID_DOMAIN|relying party|rp ?id|invalid domain/i.test(`${code} ${text}`)) {
    return tx("Face ID and fingerprint sign-in isn't set up for this web address ({host}). Open FitFolio from the boutique's main address to use it.")
      .replace("{host}", window.location.hostname);
  }
  return ({
    passkey_disabled: tx("Face ID and fingerprint sign-in isn't switched on for the boutique yet."),
    too_many_passkeys: tx("Your account has the most devices allowed. Turn this off on a device you no longer use."),
    webauthn_credential_not_found: tx("This device's sign-in was removed. Sign in with your password, then turn it on again in My profile."),
    webauthn_challenge_expired: tx("That took too long. Please try again."),
    email_not_confirmed: tx("Confirm your email first (open the link we sent), then try again."),
    user_banned: tx("This account can't sign in."),
  })[code] || fallback;
}

// The sign-in screen's button: only on a device where it was turned on
async function refreshPasskeySignInButton() {
  const btn = document.getElementById("passkeySignInBtn");
  if (!btn) return;
  const show = Boolean(passkeyOnThisDevice()) && await deviceUnlockSupported();
  btn.textContent = tx("Sign in with {name}").replace("{name}", deviceUnlockName());
  btn.hidden = !show;
}

async function signInWithDeviceUnlock(btn) {
  if (btn?.disabled) return;
  if (!navigator.onLine || !supabaseClient) {
    await showAuthError(`<p>${escapeHtml(tx("Signing in this way needs the internet. Use your password to unlock offline."))}</p>`);
    return;
  }
  const label = btn ? btn.textContent : "";
  if (btn) { btn.disabled = true; btn.innerHTML = `<span class="btn-spinner" aria-hidden="true"></span>${escapeHtml(label)}`; }
  try {
    const { data, error } = await supabaseClient.auth.signInWithPasskey();
    if (error || !data?.session) {
      if (error?.code === "webauthn_credential_not_found") { localStorage.removeItem(PASSKEY_DEVICE_KEY); refreshPasskeySignInButton(); }
      const why = passkeyErrorText(error, tx("Couldn't sign in this way. Please use your password."));
      if (why) await showAuthError(`<p>${escapeHtml(why)}</p>`);
      return;
    }
    const email = normalizeIdentifier(data.user?.email || data.session.user?.email || "");
    const staff = await cloudIsApprovedStaff();
    if (!email || !staff.ok) {
      await supabaseClient.auth.signOut({ scope: "local" }).catch(() => {});
      await showDialog({
        title: "Waiting for approval",
        bodyHtml: "<p>The boutique owner needs to approve this account before you can see client records. Ask them to open <strong>Staff Access</strong> in their profile menu, then sign in again.</p>",
        badgeType: "warn"
      });
      return;
    }
    const userRecord = await upsertLocalUserAfterCloudAuth(email, null);
    await completeSignIn(userRecord, Boolean(document.getElementById("rememberDeviceCheck")?.checked));
  } catch (err) {
    const why = passkeyErrorText(err, tx("Couldn't sign in this way. Please use your password."));
    if (why) await showAuthError(`<p>${escapeHtml(why)}</p>`);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = label; }
  }
}

// My profile: turn it on or off for this device
async function renderPasskeyRow() {
  const box = document.getElementById("acctPasskey");
  if (!box || !activeUser) return;
  if (!(await deviceUnlockSupported())) { box.hidden = true; return; }
  const mine = passkeyOnThisDevice();
  const on = Boolean(mine && mine.userId === activeUser.id);
  box.hidden = false;
  box.innerHTML = `
    <div class="acct-row">
      <div class="acct-row-main">
        <span class="acct-row-label">${escapeHtml(deviceUnlockName())}</span>
        <span class="acct-row-value${on ? "" : " is-empty"}">${escapeHtml(on ? tx("On for this device") : tx("Off"))}</span>
        <span class="acct-row-note acct-row-note-muted">${escapeHtml(tx("Sign in on this device without typing your password."))}</span>
        <span class="field-hint is-error" id="acctPasskeyError" hidden></span>
      </div>
      <div class="acct-row-btns"><button type="button" class="icon-btn acct-row-btn" onclick="setDeviceUnlock(${on ? "false" : "true"}, this)">${escapeHtml(on ? tx("Turn off") : tx("Turn on"))}</button></div>
    </div>`;
}

async function setDeviceUnlock(on, btn) {
  const errEl = document.getElementById("acctPasskeyError");
  const fail = (text) => { if (text && errEl) { errEl.textContent = text; errEl.hidden = false; } };
  if (errEl) errEl.hidden = true;
  if (!activeUser) return;
  if (!navigator.onLine || !supabaseClient) return fail(tx("This needs the internet."));
  if (btn) btn.disabled = true;
  try {
    if (on) {
      const { data, error } = await supabaseClient.auth.registerPasskey();
      if (error && error.code !== "webauthn_credential_exists") {
        return fail(passkeyErrorText(error, tx("Couldn't turn this on. Please try again.")));
      }
      // Already on the account (e.g. synced from another Apple device): it works here as it is
      localStorage.setItem(PASSKEY_DEVICE_KEY, JSON.stringify({ userId: activeUser.id, passkeyId: data?.id || null }));
      showAppToast(tx("Done. Next time, choose “Sign in with {name}”.").replace("{name}", deviceUnlockName()), "info", 6000);
    } else {
      const mine = passkeyOnThisDevice();
      if (mine?.passkeyId) {
        const { error } = await supabaseClient.auth.passkey.delete({ passkeyId: mine.passkeyId });
        // Already removed is fine; anything else: keep it on, so the screen tells the truth
        if (error && !/not.?found/i.test(`${error.code || ""} ${error.message || ""}`)) {
          return fail(error.message || tx("Couldn't change this. Please try again."));
        }
      }
      localStorage.removeItem(PASSKEY_DEVICE_KEY);
    }
  } catch (err) {
    return fail(passkeyErrorText(err, on ? tx("Couldn't turn this on. Please try again.") : tx("Couldn't change this. Please try again.")));
  } finally {
    if (btn) btn.disabled = false;
    refreshPasskeySignInButton();
  }
  renderPasskeyRow();
}

async function showAuthError(html) {
  await showDialog({ title: t("dialogErrorBadge"), bodyHtml: html, badgeType: "err" });
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  const idCheck = validateIdentifier(document.getElementById("loginEmail").value);
  const password = document.getElementById("loginPassword").value;
  const rememberDevice = Boolean(document.getElementById("rememberDeviceCheck")?.checked);

  if (!idCheck.ok || !password) {
    await showAuthError(`<p>${escapeHtml(idCheck.ok ? "Enter your password." : idCheck.reason)}</p>`);
    return;
  }

  const localUser = await db.users.where("email").equals(idCheck.normalized).first();
  const localHashOk = !!(localUser && !localUser.deletedAt && localUser.passwordHash &&
    constantTimeEqual((await hashPassword(password, localUser.passwordSalt)).hashHex, localUser.passwordHash));

  // Offline (or no cloud configured): unlock with this device's own copy of the password.
  if (!navigator.onLine || !supabaseClient) {
    if (localHashOk) {
      await completeSignIn(localUser, rememberDevice);
      return;
    }
    await showAuthError("<p>You're offline. Sign in once while online on this device, then you can unlock it offline.</p>");
    return;
  }

  const emailCheck = requireEmailIdentifier(idCheck);
  if (!emailCheck.ok) {
    await showAuthError(`<p>${escapeHtml(emailCheck.reason)}</p>`);
    return;
  }

  let result = await cloudSignIn(emailCheck.normalized, password);

  // One-time move of an older device-only account to a cloud account with the same password.
  if (!result.ok && result.invalid && localHashOk) {
    const up = await cloudSignUp(emailCheck.normalized, password);
    if (up.ok) result = { ok: true };
    else if (up.needsConfirm) result = { ok: false, needsConfirm: true };
    else if (up.notApproved) result = { ok: false, notApproved: true };
  }

  if (result.ok) {
    storeBrowserCredential(emailCheck.normalized, password);
    const userRecord = await upsertLocalUserAfterCloudAuth(emailCheck.normalized, password);
    await completeSignIn(userRecord, rememberDevice);
    return;
  }
  if (result.needsConfirm) {
    await showDialog({
      title: "Confirm your email",
      bodyHtml: "<p>We sent a confirmation link to your email. Open it, then sign in again here.</p>",
      badgeType: "warn"
    });
    return;
  }
  if (result.notApproved) {
    await showDialog({
      title: "Waiting for approval",
      bodyHtml: "<p>Your account is created. The boutique owner needs to approve it before you can see client records. Ask them to open <strong>Staff Access</strong> in their profile menu, then sign in again.</p>",
      badgeType: "warn"
    });
    return;
  }
  if (result.invalid) {
    await showAuthError("<p>Incorrect email or password.</p>");
    return;
  }
  // Cloud unreachable for another reason: allow offline unlock if this device knows the password.
  if (localHashOk) {
    await completeSignIn(localUser, rememberDevice);
    return;
  }
  await showAuthError(`<p>${escapeHtml(result.message || "Could not sign in.")}</p>`);
}

async function handleRegisterOrUpdateUser(e) {
  e.preventDefault();
  const idCheck = requireEmailIdentifier(validateIdentifier(document.getElementById("regEmail").value));
  const displayName = (document.getElementById("regName")?.value || "").trim();
  const password = document.getElementById("regPassword").value;
  const rememberDevice = Boolean(document.getElementById("rememberDeviceCheck")?.checked);

  if (!idCheck.ok) {
    await showAuthError(`<p>${escapeHtml(idCheck.reason)}</p>`);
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

  if (!navigator.onLine || !supabaseClient) {
    await showAuthError("<p>Creating an account needs an internet connection.</p>");
    return;
  }

  const up = await cloudSignUp(idCheck.normalized, password, displayName);
  if (up.exists) {
    // Never overwrite an existing account's password from this screen.
    await showAuthError("<p>An account with this email already exists. Sign in, or use <strong>Forgot password</strong> to reset it by email.</p>");
    return;
  }
  if (up.needsConfirm) {
    await showDialog({
      title: "Confirm your email",
      bodyHtml: "<p>Account created. We sent a confirmation link to your email. Open it, then sign in here.</p>",
      badgeType: "ok"
    });
    setAuthMode("signin");
    document.getElementById("loginEmail").value = idCheck.normalized;
    return;
  }
  if (up.notApproved) {
    await showDialog({
      title: "Waiting for approval",
      bodyHtml: "<p>Your account is created. The boutique owner needs to approve it before you can see client records. Ask them to open <strong>Staff Access</strong> in their profile menu, then sign in again.</p>",
      badgeType: "warn"
    });
    return;
  }
  if (!up.ok) {
    await showAuthError(`<p>${escapeHtml(up.message || "Could not create the account.")}</p>`);
    return;
  }

  storeBrowserCredential(idCheck.normalized, password, displayName);
  const userRecord = await upsertLocalUserAfterCloudAuth(idCheck.normalized, password, displayName);
  if (displayName && userRecord.displayName !== displayName) {
    userRecord.displayName = displayName;
    userRecord.updatedAt = new Date().toISOString();
    userRecord.syncStatus = "pending";
    await db.users.put(userRecord);
  }
  await completeSignIn(userRecord, rememberDevice);
}

function setForgotFormMode(recovery) {
  passwordRecoveryActive = recovery;
  const form = document.getElementById("forgotPasswordForm");
  if (!form) return;
  const newPw = document.getElementById("forgotNewPassword");
  const confirmPw = document.getElementById("forgotConfirmPassword");
  [newPw, confirmPw].forEach(el => {
    if (!el) return;
    const field = el.closest(".auth-field");
    if (field) field.style.display = recovery ? "" : "none";
    el.required = recovery;
  });
  const rules = document.getElementById("forgotPasswordRules");
  if (rules) rules.style.display = recovery ? "" : "none";
  const btn = form.querySelector('button[type="submit"]');
  const label = recovery ? "Save new password" : "Email me a reset link";
  if (btn) {
    if (btn.disabled) btn.dataset.label = label; else btn.textContent = label;
  }
  const titleEl = document.getElementById("authTitle");
  const subEl = document.getElementById("authSub");
  if (recovery && titleEl && subEl) {
    titleEl.textContent = "Choose a new password";
    subEl.textContent = "Enter and confirm your new password to finish.";
  }
}

async function handleForgotPasswordSubmit(e) {
  e.preventDefault();
  const idCheck = requireEmailIdentifier(validateIdentifier(document.getElementById("forgotEmail").value));
  const rememberDevice = Boolean(document.getElementById("rememberDeviceCheck")?.checked);

  if (!idCheck.ok) {
    await showAuthError(`<p>${escapeHtml(idCheck.reason)}</p>`);
    return;
  }
  if (!navigator.onLine || !supabaseClient) {
    await showAuthError("<p>Resetting a password needs an internet connection.</p>");
    return;
  }

  if (!passwordRecoveryActive) {
    // Step 1: prove you own the email. Supabase emails a one-time reset link.
    const { error } = await supabaseClient.auth.resetPasswordForEmail(idCheck.normalized, { redirectTo: appBaseUrl() });
    if (error) {
      await showAuthError(`<p>${escapeHtml(error.message)}</p>`);
      return;
    }
    await showDialog({
      title: "Check your email",
      bodyHtml: "<p>If that email has an account, we sent a password reset link. Open it on this device to choose a new password.</p>",
      badgeType: "ok"
    });
    return;
  }

  // Step 2: opened from the emailed link, so the user is verified. Save the new password.
  const newPw = document.getElementById("forgotNewPassword").value;
  const confirmPw = document.getElementById("forgotConfirmPassword").value;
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
    await showAuthError("<p>New password and confirmation do not match.</p>");
    return;
  }
  const { error } = await supabaseClient.auth.updateUser({ password: newPw });
  if (error) {
    await showAuthError(`<p>${escapeHtml(error.message)}</p>`);
    return;
  }
  setForgotFormMode(false);
  sessionStorage.removeItem(AUTH_RECOVERY_FLAG);
  const staff = await cloudIsApprovedStaff();
  if (!staff.ok) {
    await supabaseClient.auth.signOut();
    await showAuthError("<p>Password saved. Your account still needs the owner's approval before you can see client records.</p>");
    return;
  }
  storeBrowserCredential(idCheck.normalized, newPw);
  const userRecord = await upsertLocalUserAfterCloudAuth(idCheck.normalized, newPw);
  await completeSignIn(userRecord, rememberDevice);
}

// Staff access (owner only): who can sign in, and what each person gets on top of clients and
// measurements: billing (invoices and payments), the daily email and phone notifications. Staff ask
// for these themselves; the owner approves, declines or turns them off here.
async function openStaffAccess() {
  if (!supabaseClient || !navigator.onLine) {
    await showAuthError("<p>Managing staff needs an internet connection.</p>");
    return;
  }
  const noAccess = () => showDialog({
    title: tx("Staff access"),
    bodyHtml: `<p>${escapeHtml(tx("You don't have access to view this. Only the boutique owner can manage staff access."))}</p>`,
    badgeType: "info"
  });
  if (!cloudIsOwner) {
    try { await cloudIsApprovedStaff(); } catch { /* fall through to the server's answer */ }
    if (!cloudIsOwner) { await noAccess(); return; }
  }
  const { data, error } = await supabaseClient.rpc("fitfolio_list_staff");
  if (error) {
    // Not the owner (or not allowed): say so plainly instead of showing the server's error
    if (/owner|permission|denied|not allowed|42501/i.test(`${error.message} ${error.code || ""}`)) { await noAccess(); return; }
    await showAuthError(`<p>${escapeHtml(error.message)}</p>`);
    return;
  }
  // Who gets updates (needs 15-notifications.sql; without it this part is simply left out)
  const notify = new Map();
  try {
    const { data: nd, error: ne } = await supabaseClient.rpc("fitfolio_list_notify");
    if (!ne && Array.isArray(nd)) nd.forEach(n => notify.set(n.user_id, n));
  } catch { /* not set up yet */ }

  const people = data || [];
  const waiting = people.filter(p => p.status === "pending");
  const team = people.filter(p => p.status === "approved");
  const removed = people.filter(p => p.status !== "pending" && p.status !== "approved");
  const billingReady = people.some(p => p.bill_status !== undefined);
  const initials = (p) => (String(p.display_name || p.email || "?").trim().split(/[\s@._-]+/).filter(Boolean).slice(0, 2)
    .map(w => w[0]).join("") || "?").toUpperCase();
  const uidOf = (p) => escapeJsSingle(p.user_id);
  const btn = (label, onclick, primary = false) =>
    `<button type="button" class="${primary ? "btn-couture" : "icon-btn"} staff-mini-btn" onclick="${onclick}">${escapeHtml(tx(label))}</button>`;
  const chip = (text, tone) => `<span class="staff-chip is-${tone}">${escapeHtml(tx(text))}</span>`;

  // One permission line: what it is, its state, and the owner's choices
  const permRow = (label, hint, state, actions) => `
    <div class="staff-perm${state.tone === "ask" ? " is-asked" : ""}">
      <div class="staff-perm-text"><span class="staff-perm-label">${escapeHtml(tx(label))}</span>${hint ? `<span class="staff-perm-hint">${escapeHtml(tx(hint))}</span>` : ""}</div>
      <div class="staff-perm-end">${chip(state.text, state.tone)}${actions}</div>
    </div>`;
  const stateOf = (s) => s === "on" ? { text: "On", tone: "on" } : s === "requested" ? { text: "Asked", tone: "ask" } : { text: "Off", tone: "off" };

  const billingRow = (p) => {
    if (p.is_owner) return permRow("Billing", "Invoices, payments, Zoho status", { text: "Always", tone: "on" }, "");
    if (!billingReady) return permRow("Billing", "Every approved staff member until database update 28 is run", { text: "On", tone: "on" }, "");
    const st = stateOf(p.bill_status);
    const acts = p.bill_status === "requested"
      ? btn("Approve", `setStaffBilling('${uidOf(p)}','on')`, true) + btn("Decline", `setStaffBilling('${uidOf(p)}','off')`)
      : p.bill_status === "on" ? btn("Turn off", `setStaffBilling('${uidOf(p)}','off')`)
      : btn("Turn on", `setStaffBilling('${uidOf(p)}','on')`);
    return permRow("Billing", p.bill_status === "requested" ? "Asked for invoices, payments and Zoho status" : "Invoices, payments, Zoho status", st, acts);
  };
  const notifyRow = (p, kind, label, hint) => {
    const n = notify.get(p.user_id);
    if (!n) return "";
    const status = kind === "email" ? n.email_status : n.push_status;
    if (p.is_owner) {
      const st = stateOf(status);
      return permRow(label, hint, st, status === "on"
        ? btn("Turn off", `setNotifyFor('${uidOf(p)}','${kind}','off')`)
        : btn("Turn on", `setNotifyFor('${uidOf(p)}','${kind}','on')`));
    }
    // Staff daily email / phone notifications: their own choice; the owner can block (and allow again)
    if (status === "blocked") {
      return permRow(label, "Turned off by you. They can't turn it back on.", { text: "Blocked", tone: "off" },
        btn("Allow", `setNotifyFor('${uidOf(p)}','${kind}','allow')`));
    }
    return permRow(label, kind === "email" ? "Their own choice" : "Their own choice, on their own phone",
      stateOf(status === "requested" ? "on" : status),
      btn(status === "on" ? "Turn off" : "Block", `setNotifyFor('${uidOf(p)}','${kind}','block')`));
  };
  const person = (p, extra = "") => `
    <div class="staff-person">
      <span class="staff-avatar" aria-hidden="true">${escapeHtml(initials(p))}</span>
      <div class="staff-person-text">
        <span class="staff-name">${escapeHtml(p.display_name || p.email)}${p.is_owner ? ` ${chip("Owner", "owner")}` : ""}</span>
        <span class="staff-email">${escapeHtml(p.email)}</span>
      </div>
      ${extra}
    </div>`;
  const asks = (p) => (p.bill_status === "requested" ? 1 : 0);

  const waitingHtml = waiting.length ? `
    <section class="staff-section">
      <h4 class="acct-section-heading">${escapeHtml(tx("Waiting to join"))} <span class="staff-count">${waiting.length}</span></h4>
      ${waiting.map(p => `<div class="staff-card is-waiting">${person(p, `<div class="staff-person-actions">
          ${btn("Decline", `setStaffAccess('${uidOf(p)}','revoked')`)}${btn("Approve", `setStaffAccess('${uidOf(p)}','approved')`, true)}</div>`)}
        <span class="staff-note">${escapeHtml(tx("Asked"))} ${escapeHtml(formatDateTime(p.requested_at))}</span></div>`).join("")}
    </section>` : "";

  const teamHtml = `
    <section class="staff-section">
      <h4 class="acct-section-heading">${escapeHtml(tx("Team"))} <span class="staff-count">${team.length}</span></h4>
      ${team.map(p => `
        <div class="staff-card${asks(p) ? " has-asks" : ""}">
          ${person(p, asks(p) ? `<span class="staff-chip is-ask staff-asks">${asks(p)} ${escapeHtml(asks(p) === 1 ? tx("request") : tx("requests"))}</span>` : "")}
          <div class="staff-perms">
            ${permRow("Clients and measurements", "", { text: p.is_owner ? "Always" : "On", tone: "on" }, "")}
            ${billingRow(p)}
            ${notifyRow(p, "email", "Daily email", "8 pm summary of the day")}
            ${notifyRow(p, "push", "Phone notifications", "New measurements, requests and notes")}
          </div>
          ${p.is_owner ? "" : `<div class="staff-card-foot">${btn("Remove from staff", `removeStaff('${uidOf(p)}', '${escapeHtml(escapeJsSingle(p.display_name || p.email))}')`)}</div>`}
        </div>`).join("") || `<p class="bill-empty">${escapeHtml(tx("No staff yet."))}</p>`}
    </section>`;

  const removedHtml = removed.length ? `
    <details class="staff-section staff-removed">
      <summary class="acct-section-heading">${escapeHtml(tx("Removed"))} <span class="staff-count">${removed.length}</span></summary>
      ${removed.map(p => `<div class="staff-card is-removed">${person(p, `<div class="staff-person-actions">${btn("Restore", `setStaffAccess('${uidOf(p)}','approved')`)}</div>`)}</div>`).join("")}
    </details>` : "";

  openEditEntityModal({
    badgeText: tx("Staff access"),
    title: tx("Staff access"),
    subtitle: tx("Who can sign in, and what each person can see. You can change billing for anyone at any time."),
    bodyHtml: `
      <div class="staff-view">
        ${waitingHtml}${teamHtml}${removedHtml}
        <div class="field-hint is-error" id="staffError" role="alert" hidden></div>
        <div class="modal-actions" style="margin-top:16px;">
          <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(t("btnClose"))}</button>
        </div>
      </div>`,
  });
}

function staffActionFailed(text) {
  const err = document.getElementById("staffError");
  if (err) { err.textContent = text; err.hidden = false; err.scrollIntoView({ block: "nearest" }); }
  else showAuthError(`<p>${escapeHtml(text)}</p>`);
}

// Owner: approve / decline / turn off someone's daily email or phone notifications
async function setNotifyFor(userId, kind, status) {
  const { data, error } = await supabaseClient.rpc("fitfolio_set_notify", { p_user_id: userId, p_kind: kind, p_status: status });
  if (error || !data?.ok) {
    return staffActionFailed(data?.status === "bad_value"
      ? tx("This needs database update 29-access-model.sql.")
      : error?.message || tx("Couldn't change this. Please try again."));
  }
  if (typeof window.refreshNotifications === "function") window.refreshNotifications();
  openStaffAccess();
}

// Owner: approve a billing request, or decline it / turn billing off
async function setStaffBilling(userId, status) {
  const { data, error } = await supabaseClient.rpc("fitfolio_set_staff_billing", { p_user_id: userId, p_status: status });
  if (error || !data?.ok) {
    return staffActionFailed(error?.message || tx("Couldn't change this. Please try again."));
  }
  if (typeof window.refreshNotifications === "function") window.refreshNotifications();
  openStaffAccess();
}

async function setStaffAccess(userId, status) {
  const { error } = await supabaseClient.rpc("fitfolio_set_staff_status", { p_user_id: userId, p_status: status });
  if (error) return staffActionFailed(error.message);
  openStaffAccess();
}

async function removeStaff(userId, name) {
  const ok = await showDialog({
    title: tx("Remove from staff?"),
    bodyHtml: `<p><b>${escapeHtml(name)}</b> ${escapeHtml(tx("won't be able to see clients, measurements or billing any more. You can restore them later."))}</p>`,
    badgeType: "warn",
    buttons: [{ label: tx("Keep"), value: false }, { label: tx("Remove"), value: true, primary: true }],
  });
  if (ok) setStaffAccess(userId, "revoked");
}

// Stay signed in across reloads: reopen the app for the signed-in user when the cloud
// session is still valid and they chose "Keep me signed in" (or just reloaded this tab).
const ACTIVE_TAB_SESSION_KEY = "fitfolio_active_tab_session";
// Set the moment someone signs out (before any network call), cleared on the next sign-in.
// While set, a reload never signs the app back in, even if "Keep me signed in" was ticked or
// the cloud sign-out hadn't finished yet. (The remembered email still pre-fills the form.)
const SIGNED_OUT_KEY = "fitfolio_signed_out";
async function tryRestoreSignedInSession() {
  if (passwordRecoveryActive || /type=recovery/.test(window.location.hash)) return;
  const session = await getCloudSession();
  if (localStorage.getItem(SIGNED_OUT_KEY)) {
    // Signed out on purpose. If the page was reloaded before the cloud sign-out finished,
    // finish it now (on this device only; no network needed).
    if (session && supabaseClient) supabaseClient.auth.signOut({ scope: "local" }).catch(() => {});
    return;
  }
  const remembered = !!localStorage.getItem(REMEMBERED_DEVICE_KEY);
  const sameTab = sessionStorage.getItem(ACTIVE_TAB_SESSION_KEY);
  const email = normalizeIdentifier(session?.user?.email || sameTab || "");
  if (!email || (!remembered && !sameTab)) return;
  if (!session && navigator.onLine && supabaseClient) return; // cloud session ended: sign in again
  const localUser = await db.users.where("email").equals(email).first();
  if (!localUser || localUser.deletedAt) return;
  await completeSignIn(localUser, remembered);
  // Re-check approval in the background; lock the app if access was removed.
  if (session && navigator.onLine) {
    cloudIsApprovedStaff().then(async (res) => {
      if (res && res.status && res.status !== "approved") {
        appSigningOut = true;
        await supabaseClient.auth.signOut().catch(() => {});
        appSigningOut = false;
        localStorage.removeItem(REMEMBERED_DEVICE_KEY);
        lockPortal();
      }
    });
  }
}

// Email links (confirm / reset) that failed come back as #error=...&error_description=...
function showAuthLinkErrorIfAny() {
  const hash = window.location.hash || "";
  if (!/error_description=|error_code=/.test(hash)) return;
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const code = params.get("error_code") || "";
  window.history.replaceState({ viewId: "loginView" }, "", window.location.pathname + window.location.search + "#loginView");
  const expired = code === "otp_expired";
  showDialog({
    title: expired ? "This link has expired" : "That link didn't work",
    bodyHtml: expired
      ? "<p>Email links can only be used once and expire after a while. If you already confirmed your email, just sign in. To reset a password, request a new link with <strong>Forgot password?</strong></p>"
      : `<p>${escapeHtml(params.get("error_description") || "Please try again.")}</p>`,
    badgeType: "warn"
  });
}

function setupCloudAuthListeners() {
  if (!supabaseClient) return;
  supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") {
      sessionStorage.setItem(AUTH_RECOVERY_FLAG, "1");
      setAuthMode("forgot");
      setForgotFormMode(true);
      const emailEl = document.getElementById("forgotEmail");
      if (emailEl && session?.user?.email) emailEl.value = session.user.email;
      showDialog({
        title: "Choose a new password",
        bodyHtml: "<p>Enter and confirm your new password to finish resetting it.</p>",
        badgeType: "info"
      });
    } else if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
      triggerImmediateSync();
    } else if (event === "SIGNED_OUT") {
      // supabase-js only drops a session the server refused (not for a lost connection), so this
      // is safe offline. When the app signs out itself, activeUser is already cleared.
      signOutEndedSession();
    }
  });
}

async function completeSignIn(userRecord, rememberDevice, plainPassword = "") {
  activeUser = {
    id: userRecord.id,
    email: userRecord.email,
    displayName: userRecord.displayName,
    avatarUrl: userRecord.avatarUrl || "",
    phone: userRecord.phone || ""
  };

  if (rememberDevice) {
    saveRememberedCredentials(userRecord.id, userRecord.email);
  } else {
    localStorage.removeItem(REMEMBERED_DEVICE_KEY);
  }

  sessionStorage.setItem(ACTIVE_TAB_SESSION_KEY, userRecord.email);
  localStorage.removeItem(SIGNED_OUT_KEY);
  renderHeaderProfile();
  await switchView("hubView", { replaceHistory: true });
  triggerImmediateSync();
  releaseOtherUsersPush(); // someone else's phone notifications stop on this phone (shared phones)
}

// The cloud ended this sign-in (signed out from another device, password changed, or removed in
// Supabase): sign this device out too, instead of looking signed in while billing is refused.
// Unsent changes stay on this device and upload at the next sign-in.
let appSigningOut = false;   // true while the app itself is signing out (not the cloud)
function signOutEndedSession() {
  if (!activeUser || appSigningOut) return;
  lockPortal();
  showAppToast(tx("You were signed out because your sign-in ended on another device. Please sign in again."), "warn", 9000);
}

function lockPortal() {
  const wasSignedIn = !!activeUser;
  sessionStorage.removeItem(ACTIVE_TAB_SESSION_KEY);
  if (wasSignedIn) localStorage.setItem(SIGNED_OUT_KEY, new Date().toISOString());
  activeUser = null;
  // Signing out also ends the cloud session on this device only ("local"): the default ("global")
  // ended the same account's sessions on every other phone, computer and site address too, which
  // left them looking signed in but refused by billing. Any unsent changes stay safely on this
  // device and upload at the next sign-in.
  if (wasSignedIn && supabaseClient) {
    // Phone notifications keep coming after signing out (they belong to the phone). They stop on
    // "Turn off for this device", when the owner turns them off, or when someone else signs in here.
    Promise.resolve(syncNow(false)).finally(() => supabaseClient.auth.signOut({ scope: "local" }).catch(() => {}));
  }
  renderHeaderProfile();
  const pwInput = document.getElementById("loginPassword");
  if (pwInput) pwInput.value = "";
  setAuthMode("signin");
  applyRememberedAutofillOnLoad();
  refreshPasskeySignInButton();
  switchView("loginView", { replaceHistory: true });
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
  // Phones: back from a client's full-screen details returns to the list (forward reopens it).
  setMobileDetailOpen(Boolean(state && state.clientDetail));
});

async function switchView(viewId, options = {}) {
  const { fromPopstate = false, replaceHistory = false, fromBack = false } = options;
  if (!fromBack && currentViewId && currentViewId !== viewId && currentViewId !== "loginView" && viewId !== "loginView") {
    pageTrail.push(currentViewId);
    if (pageTrail.length > 20) pageTrail.shift();
  }

  if (viewId !== "loginView" && !activeUser) {
    viewId = "loginView";
  }

  closeProfileMenu();
  if (!fromPopstate) setMobileDetailOpen(false);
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
  document.body.classList.toggle("logged-out", !unlocked);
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
    whenHistoryReady(() => {
      if (replaceHistory) {
        window.history.replaceState(historyState, "", hash);
      } else if (!window.history.state || window.history.state.viewId !== viewId || window.history.state.customerId !== historyState.customerId) {
        window.history.pushState(historyState, "", hash);
      }
    });
  }

  if (viewId === "hubView") await refreshHubStats();
  if (viewId === "archiveView") await renderArchiveDirectory();
  if (viewId === "billingView") mountBillingBook();
  applyLanguage();
  await updateQueueStatus();
  triggerImmediateSync();
}

// ================= HUB & STATS =================
async function getActiveCustomers() {
  const all = await db.customers.orderBy("updatedAt").reverse().toArray();
  return all.filter(c => !c.deletedAt);
}

// When duplicates exist for the same client + garment (e.g. created on two devices before
// syncing), always use the most recently updated one.
// includeDeleted: also consider a garment record that was moved to the trash (used when saving
// the same garment again, so the old record is reused and revived instead of duplicated).
async function findLatestMeasurementForType(customerId, garmentType, { includeDeleted = false } = {}) {
  const recs = await db.measurements
    .where("customerId").equals(customerId)
    .filter(m => m.garmentType === garmentType && (includeDeleted || !m.deletedAt))
    .toArray();
  if (!recs.length) return undefined;
  return recs.reduce((best, m) => (tsValue(m.updatedAt || m.createdAt) > tsValue(best.updatedAt || best.createdAt) ? m : best));
}

async function getAllRecordsForCustomer(customerId) {
  const standardRaw = (await db.measurements.where("customerId").equals(customerId).toArray()).filter(m => !m.deletedAt);
  const latestByGarment = new Map();
  for (const rec of standardRaw) {
    const prev = latestByGarment.get(rec.garmentType);
    if (!prev || tsValue(rec.updatedAt || rec.createdAt) > tsValue(prev.updatedAt || prev.createdAt)) {
      latestByGarment.set(rec.garmentType, rec);
    }
  }
  const standard = [...latestByGarment.values()];
  const custom = (await db.customMeasurements.where("customerId").equals(customerId).toArray()).filter(m => !m.deletedAt);
  const normalizedStandard = standard.map(rec => ({
    ...rec,
    values: parseMeasurementMap(rec.values)
  }));
  const normalizedCustom = custom.map(cm => {
    const parsedFields = parseMeasurementMap(cm.fields);
    const parsedValues = parseMeasurementMap(cm.values);
    const resolvedMap = Object.keys(parsedFields).length > 0 ? parsedFields : parsedValues;
    return {
      id: cm.id,
      customerId: cm.customerId,
      garmentType: "Custom",
      customTitle: cm.title || garmentName("Custom"),
      unit: cm.unit || "in",
      fields: resolvedMap,
      values: resolvedMap,
      notes: cm.notes || "",
      createdAt: cm.createdAt,
      updatedAt: cm.updatedAt || cm.createdAt,
      isCustomRecord: true
    };
  });
  return [...normalizedStandard, ...normalizedCustom];
}

// ---- Home: a slim Billing card (outstanding and overdue from Zoho; Invoices / Payments buttons).
// Read at most every 3 minutes (and whenever Billing → Invoices loads), so Home stays quick.
let homeBillingAt = 0;
let homeBillingBusy = false;
function setHomeBilling(d) {
  if (!d?.receivables) return;
  homeBillingAt = Date.now();
  homeBillingTries = 0;
  const box = document.getElementById("homeBillingFigures");
  if (!box) return;
  const out = Number(d.receivables.total) || 0;
  const over = Number(d.receivables.overdue) || 0;
  const m = d.this_month || { sales: 0, receipts: 0 };
  box.innerHTML = `
    <span class="home-billing-value tabular-nums${out > 0 ? " is-due" : ""}">${escapeHtml(inr(out))}</span>
    <span class="home-billing-note">${escapeHtml(out > 0 ? tx("outstanding") : tx("Nothing outstanding"))}${over > 0
      ? ` · <span class="is-bad">${escapeHtml(inr(over))} ${escapeHtml(tx("overdue"))}</span>` : ""}</span>
    <span class="home-billing-month tabular-nums">${escapeHtml(`${tx("This month")}: ${inr(m.sales)} ${tx("sales")} · ${inr(m.receipts)} ${tx("received")}`)}</span>`;
}
let homeBillingTries = 0;
let homeBillingRetry = null;
let homeBillingFailedAt = 0;
async function refreshHomeBilling() {
  const card = document.getElementById("homeBilling");
  if (!card) return;
  card.hidden = !activeUser;
  if (!activeUser || !cloudCanBill || homeBillingBusy || Date.now() - homeBillingAt < 15 * 60000 || !supabaseClient || !navigator.onLine) return;
  if (Date.now() - homeBillingFailedAt < 10 * 60000) return;     // Zoho refused a moment ago: don't keep asking
  homeBillingBusy = true;
  try {
    const d = await billingCall("overview", { fy: "this" });
    if (d?.ok) {
      setHomeBilling(d);
      if (billOverview && billOverview.fy === "this" && !billOverview.data) { billOverview.data = d; billOverview.at = Date.now(); }
    } else {
      // Often just too early (signing in hasn't finished): try again shortly, a few times
      const box = document.getElementById("homeBillingFigures");
      if (box && !homeBillingAt) box.innerHTML = `<span class="home-billing-note">${escapeHtml(tx(d?.reason === "offline" ? "Billing needs an internet connection." : "Couldn't load from Zoho just now. Trying again…"))}</span>`;
      if (d?.reason === "zoho_daily_limit" || d?.reason === "zoho_busy") {
        homeBillingFailedAt = Date.now();
        const box2 = document.getElementById("homeBillingFigures");
        if (box2 && !homeBillingAt) box2.innerHTML = `<span class="home-billing-note">${escapeHtml(billingReasonText(d.reason))}</span>`;
      } else if (homeBillingTries < 4) {
        homeBillingTries++;
        clearTimeout(homeBillingRetry);
        homeBillingRetry = setTimeout(() => { if (currentViewId === "hubView") refreshHomeBilling(); }, 8000 * homeBillingTries);
      }
    }
  } finally { homeBillingBusy = false; }
}

async function refreshHubStats() {
  refreshHomeBilling();
  const customers = await getActiveCustomers();
  const activeIds = new Set(customers.map(c => c.id));
  const allMeasurements = (await db.measurements.toArray()).filter(m => !m.deletedAt);
  const allCustom = (await db.customMeasurements.toArray()).filter(m => !m.deletedAt);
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
  openMobileClientDetail(); // phones: go straight to that client's details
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
      return `<option value="${escapeHtml(c.id)}" ${selected} ${clientOptionData(c)}>${escapeHtml(c.firstName)} ${escapeHtml(c.lastName)}${escapeHtml(pref)} — ${escapeHtml(c.phone)}</option>`;
    }).join("");
  // Searchable picker instead of the plain dropdown (client-picker.js); relation chips below.
  if (typeof enhanceClientSelect === "function") enhanceClientSelect(selectEl);
  if (typeof addRelationChips === "function") addRelationChips(document.getElementById("linkRelationType"));
}

// data-* for the searchable client picker rows
function clientOptionData(c) {
  const name = `${c.firstName || ""} ${c.lastName || ""}`.trim();
  return `data-name="${escapeHtml(name)}" data-phone="${escapeHtml(c.phone || "")}" data-nick="${escapeHtml(c.preferredName || "")}" data-initials="${escapeHtml(getClientInitials(c))}"`;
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
  if (pn && !pn.value.trim()) setPhoneFieldValue(pn, presetLinkParentCustomer.phone || "");
  if (addr && !addr.value.trim()) addr.value = presetLinkParentCustomer.address || "";
  const city = document.getElementById("city");
  const state = document.getElementById("state");
  if (city && !city.value.trim()) city.value = presetLinkParentCustomer.city || "";
  if (state && !state.value.trim()) state.value = presetLinkParentCustomer.state || "";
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

// Adding a client: more than one family member. Each extra row (client + relation) becomes
// its own link when the client is saved, like the first one above it.
let extraFamilyLinkSeq = 0;
async function addExtraFamilyLinkRow(containerId = "extraFamilyLinks", excludeCustomerId = editingCustomerId) {
  const box = document.getElementById(containerId);
  if (!box) return;
  const customers = (await getActiveCustomers()).filter(c => c.id !== excludeCustomerId);
  const n = ++extraFamilyLinkSeq;
  const row = document.createElement("div");
  row.className = "family-link-grid extra-family-link";
  row.innerHTML = `
    <div class="floating-field">
      <label for="xlinkSel_${n}">${escapeHtml(t("lblLinkCustomer"))}</label>
      <select id="xlinkSel_${n}" class="lux-input extra-link-select" data-client-picker="1">
        <option value="">${escapeHtml(t("noneOption"))}</option>
        ${customers.map(c => `<option value="${escapeHtml(c.id)}" ${clientOptionData(c)}>${escapeHtml(c.firstName)} ${escapeHtml(c.lastName)}${c.preferredName ? ` (${escapeHtml(c.preferredName)})` : ""} — ${escapeHtml(c.phone || "")}</option>`).join("")}
      </select>
    </div>
    <div class="floating-field">
      <label for="xlinkRel_${n}">${escapeHtml(t("lblRelation"))}</label>
      <input type="text" id="xlinkRel_${n}" class="lux-input extra-link-relation" placeholder="${escapeHtml(t("phRelation"))}" oninput="clearFieldHighlight(this)" />
    </div>
    <button type="button" class="extra-link-remove" aria-label="${escapeHtml(t("btnRemoveFamilyLink"))}" title="${escapeHtml(t("btnRemoveFamilyLink"))}"
            onclick="this.closest('.extra-family-link').remove()">✕</button>`;
  box.appendChild(row);
  if (typeof enhanceClientSelect === "function") enhanceClientSelect(row.querySelector("select"));
  if (typeof addRelationChips === "function") addRelationChips(row.querySelector(".extra-link-relation"));
}
function clearExtraFamilyLinks() {
  const box = document.getElementById("extraFamilyLinks");
  if (box) box.innerHTML = "";
}
// [{ id, relation, relEl }] for every extra row with a client chosen
function readExtraFamilyLinks(containerId = "extraFamilyLinks") {
  return Array.from(document.querySelectorAll(`#${containerId} .extra-family-link`)).map(row => {
    const relEl = row.querySelector(".extra-link-relation");
    return { id: row.querySelector(".extra-link-select")?.value || "", relation: (relEl?.value || "").trim(), relEl };
  }).filter(l => l.id);
}

async function startAddFamilyMemberForClient(parentCustomerId) {
  const parentCust = await db.customers.get(parentCustomerId);
  if (!parentCust) return;
  await openNewEntry({ linkToCustomer: parentCust });
}

// One "+ Add" button for family: a pop-up asks whether the relative is a new person or a
// client already saved, then hands over to the matching flow.
async function openAddFamilyChooser(baseCustomerId) {
  const baseCust = await db.customers.get(baseCustomerId);
  if (!baseCust) return;
  const name = `${baseCust.firstName || ""} ${baseCust.lastName || ""}`.trim();

  // Nobody else to link to yet: skip the question and go straight to adding a new person.
  const others = (await getActiveCustomers()).filter(c => c.id !== baseCustomerId);
  if (others.length === 0) return startAddFamilyMemberForClient(baseCustomerId);

  const option = (value, title, desc) => `
    <button type="button" class="family-choice" onclick="closeDialog('${value}')">
      <span class="family-choice-text">
        <strong>${escapeHtml(title)}</strong>
        <span>${escapeHtml(desc)}</span>
      </span>
      <span class="family-choice-chev" aria-hidden="true">›</span>
    </button>`;

  const choice = await showDialog({
    title: t("familyChooserTitle", { name }),
    badgeText: t("linkedMembersTitle"),
    bodyHtml: `
      <div class="family-choice-list">
        ${option("new", t("familyChoiceNewTitle"), t("familyChoiceNewDesc"))}
        ${option("link", t("familyChoiceLinkTitle"), t("familyChoiceLinkDesc"))}
      </div>`,
    buttons: [{ label: t("btnNoCancel"), value: false, primary: false }]
  });

  if (choice === "new") await startAddFamilyMemberForClient(baseCustomerId);
  else if (choice === "link") await openLinkExistingCustomerDialog(baseCustomerId);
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

  const optionsHtml = `<option value="" selected></option>` + candidates.map(c => {
    const pref = c.preferredName ? ` (${c.preferredName})` : "";
    return `<option value="${escapeHtml(c.id)}" ${clientOptionData(c)}>${escapeHtml(c.firstName)} ${escapeHtml(c.lastName)}${escapeHtml(pref)} — ${escapeHtml(c.phone)}</option>`;
  }).join("");

  const dialogDone = showDialog({
    title: t("linkExistingDialogTitle"),
    bodyHtml: `
      <p>${escapeHtml(t("linkExistingDialogBody", { client: `${baseCust.firstName} ${baseCust.lastName}` }))}</p>
      <div class="floating-field" style="margin-top:14px;">
        <label for="modalLinkCustomerSelect">${escapeHtml(t("lblLinkCustomer"))}</label>
        <select id="modalLinkCustomerSelect" class="lux-input">${optionsHtml}</select>
      </div>
      <div class="floating-field" style="margin-top:14px;">
        <label for="modalLinkRelationInput">${escapeHtml(t("lblRelation"))}</label>
        <input type="text" id="modalLinkRelationInput" class="lux-input" placeholder="${escapeHtml(t("phRelation"))}" />
      </div>
    `,
    badgeType: "info",
    buttons: [
      { label: t("btnSaveLink"), value: "save", primary: true },
      { label: t("btnNoCancel"), value: "cancel", primary: false }
    ]
  });
  // Searchable list (with a ✓ on the chosen client) and one-tap relations, inside the pop-up
  enhanceClientSelect(document.getElementById("modalLinkCustomerSelect"), { inline: true });
  addRelationChips(document.getElementById("modalLinkRelationInput"));
  const saved = await dialogDone;

  if (saved !== "save") return;
  const targetId = document.getElementById("modalLinkCustomerSelect")?.value;
  const relText = (document.getElementById("modalLinkRelationInput")?.value || "").trim() || "Relative";
  if (!targetId) {
    await showDialog({ title: t("linkExistingDialogTitle"), bodyHtml: `<p>${escapeHtml(t("pickClientRequired"))}</p>`, badgeType: "warn" });
    return openLinkExistingCustomerDialog(baseCustomerId);
  }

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

// ================= EMAIL CHECK =================
// One check for every email box (client forms, the client's own form, staff accounts). Stricter than
// "something@something.something": a trailing dot ("name@gmail.com."), double dots or odd characters
// passed before, and Zoho then refused to send the invoice ("Invalid value passed for to_mail_ids").
const EMAIL_PATTERN = /^(?!\.)(?!.*\.\.)(?!.*\.@)[A-Za-z0-9._%+'-]+@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,24}$/;
function isValidEmail(value) {
  return EMAIL_PATTERN.test(String(value || "").trim());
}
window.isValidEmail = isValidEmail;

// ================= NUMERIC & UNIT HELPERS =================
// Money and quantity boxes (<input data-amount>, e.g. invoice rate, discount, quantity, payment):
// only digits and one decimal point, at most 2 decimals. Letters, ₹, spaces and other characters
// are dropped as they are typed or pasted. Commas are thousands separators in India (1,500 or
// 1,50,000), so they are dropped too, never read as a decimal point. The cursor stays in place.
// Runs before the box's own listeners (capture), so they always see the cleaned value.
function cleanAmountText(text, decimals = 2) {
  let v = String(text).replace(/[^0-9.]/g, "");
  const dot = v.indexOf(".");
  if (dot >= 0) v = v.slice(0, dot + 1) + v.slice(dot + 1).replace(/\./g, "").slice(0, decimals);
  return v;
}
document.addEventListener("input", (e) => {
  const el = e.target;
  if (!(el instanceof HTMLInputElement) || !el.hasAttribute("data-amount")) return;
  const before = el.value;
  const clean = cleanAmountText(before, Number(el.dataset.amount) || 2);
  if (clean === before) return;
  const caret = el.selectionStart ?? before.length;
  const keptBeforeCaret = cleanAmountText(before.slice(0, caret), 99).length;
  el.value = clean;
  try { el.setSelectionRange(Math.min(keptBeforeCaret, clean.length), Math.min(keptBeforeCaret, clean.length)); } catch (_) { /* not focused */ }
}, true);
// Phone typed freely (My profile): digits, one leading "+", spaces, brackets and dashes only
function sanitizePhoneInput(inputEl) {
  if (!inputEl) return;
  inputEl.value = inputEl.value.replace(/[^\d+\s()-]/g, "").replace(/(?!^)\+/g, "");
}

function sanitizeDigitsOnly(inputEl) {
  if (!inputEl) return;
  inputEl.value = inputEl.value.replace(/\D+/g, "");
  clearFieldHighlight(inputEl);
}

function sanitizeDecimalInput(inputEl, scopeSelector = "#dynamicSheetWrap") {
  let cleaned = inputEl.value.replace(/,/g, ".").replace(/[^0-9.]/g, ""); // a decimal comma counts as a point
  const parts = cleaned.split(".");
  if (parts.length > 2) cleaned = parts[0] + "." + parts.slice(1).join("");
  inputEl.value = cleaned;
  clearFieldHighlight(inputEl);
  pendingCautionBypassKey = "";
  pendingEmptyBypassKey = "";
  updateSheetFilledCounter(scopeSelector);
}

function sanitizeCustomNumericValueInput(inputEl, listContainerId = "customRowsList") {
  let cleaned = inputEl.value.replace(/,/g, ".").replace(/[^0-9.]/g, "");
  const parts = cleaned.split(".");
  if (parts.length > 2) cleaned = parts[0] + "." + parts.slice(1).join("");
  inputEl.value = cleaned;
  clearFieldHighlight(inputEl);
  pendingEmptyBypassKey = "";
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

function updateSheetFilledCounter(scopeSelector = "#dynamicSheetWrap") {
  const counterEl = document.querySelector(`${scopeSelector} #sheetFilledCounter`) || document.getElementById("sheetFilledCounter");
  if (!counterEl) return;
  const cells = Array.from(document.querySelectorAll(`${scopeSelector} .measure-cell[data-field]`));
  if (cells.length === 0) return;
  const filled = cells.filter(cell => {
    const val = (cell.querySelector("input[data-input='true'], select[data-input='true']")?.value || "").trim();
    if (!val) return false;
    if (cell.dataset.field === "Pant Style") return true;
    const num = Number(val);
    return Number.isFinite(num) && num > 0;
  }).length;
  counterEl.textContent = t("sheetFilledOf", { filled, total: cells.length });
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

function setMeasurementUnit(newUnit, scopeSelector = "#dynamicSheetWrap") {
  if (newUnit === currentUnit) return;
  const factor = newUnit === "cm" ? 2.54 : 1 / 2.54;
  currentUnit = newUnit;

  document.querySelectorAll(`${scopeSelector} .unit-btn, .unit-btn`).forEach(btn => {
    btn.classList.toggle("active", btn.dataset.unit === newUnit);
  });
  document.querySelectorAll(`${scopeSelector} .unit-suffix`).forEach(el => {
    el.textContent = newUnit;
  });
  document.querySelectorAll(`${scopeSelector} .measure-cell[data-field]`).forEach(cell => {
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
      oninput="clearFieldHighlight(this); pendingEmptyBypassKey = ''; maybeAutoAppendBlankCustomRow('${listContainerId}'); updateCustomFieldCounter('${listContainerId}', '${counterId}');"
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

async function handleCancelFitting() {
  const hasStaged = Object.keys(stagedFittingRecords).length > 0;
  if (hasStaged) {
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
  stagedFittingRecords = {};
  clearFittingDraft();
  await leaveFittingView();
}

// ================= NEW / EDIT FITTING =================
// What the fitting page is currently being used for. The page doubles as
// "new client", "add measurements to a client" and "edit client", so the
// header, back target and nav highlight have to follow this, not the view id.
let fittingViewContext = { mode: "new", customer: null, measurement: null };

function fittingClientName(cust) {
  return cust ? `${cust.firstName || ""} ${cust.lastName || ""}`.trim() : "";
}

function fittingReturnsToClient() {
  return fittingViewContext.mode !== "new" && Boolean(fittingViewContext.customer);
}

function renderFittingHeader() {
  const { mode, customer, measurement } = fittingViewContext;
  const name = fittingClientName(customer);
  const heading = document.getElementById("formHeading");
  const sub = document.getElementById("formSubheading");
  const backBtn = document.getElementById("fittingBackBtn");
  const stepBadge = document.getElementById("fittingGarmentStep");
  const saveBtn = document.getElementById("saveFittingBtn");
  const summary = document.getElementById("fittingClientSummary");
  if (!heading) return;

  if (mode === "editMeasurement") {
    heading.textContent = `${garmentName(measurement.garmentType)} — ${name}`;
    sub.textContent = `${t("lastEditedLabel")}: ${formatDateTime(measurement.updatedAt || measurement.createdAt)}`;
  } else if (mode === "editProfile") {
    heading.textContent = `${t("editProfile")} — ${name}`;
    sub.textContent = `${t("lastEditedLabel")}: ${formatDateTime(customer.updatedAt)}`;
  } else if (mode === "addToClient") {
    heading.textContent = t("addMeasurementTitle");
    sub.textContent = t("addMeasurementSub", { name });
  } else {
    heading.textContent = t("newFittingCardTitle");
    sub.textContent = t("formSubheading");
  }

  const backToClient = fittingReturnsToClient();
  backBtn.textContent = backToClient
    ? t("btnBackToClient", { name: customer.preferredName || customer.firstName || name })
    : t("btnBackHub");

  const isAdding = mode === "addToClient";
  const stillCompact = document.getElementById("newView").classList.contains("is-adding-to-client");
  stepBadge.textContent = isAdding && stillCompact ? t("stepChooseGarment") : t("stepGarment");
  saveBtn.textContent = isAdding || mode === "editMeasurement" ? t("btnSaveMeasurements") : t("btnSaveRecord");

  summary.hidden = !(isAdding && stillCompact);
  if (!summary.hidden) {
    const avatar = document.getElementById("fcsAvatar");
    if (customer.photoUrl) {
      avatar.style.backgroundImage = `url("${String(customer.photoUrl).replace(/"/g, "%22")}")`;
      avatar.textContent = "";
    } else {
      avatar.style.backgroundImage = "";
      avatar.textContent = getClientInitials(customer);
    }
    document.getElementById("fcsName").textContent =
      customer.preferredName ? `${name} (${customer.preferredName})` : name;
    document.getElementById("fcsMeta").textContent = customer.phone || "";
    document.getElementById("fcsEditBtn").textContent = t("editProfile");
  }

  updateMeasurementLock();

  // Just-created client: confirm the save and make step 2 explicit.
  const justCreated = mode === "addToClient" && fittingViewContext.justCreated;
  const banner = document.getElementById("fittingSavedBanner");
  if (banner) {
    banner.hidden = !justCreated;
    if (justCreated) {
      document.getElementById("fsbTitle").textContent =
        t("clientSavedTitle", { name: customer.preferredName || customer.firstName || name });
      document.getElementById("fsbSub").textContent = t("clientSavedSub");
    }
  }
  // Adding garments to a saved client: each garment is saved from its own pop-up, so the page
  // has one button, Done. (With the client's details opened for editing, Save is back for them.)
  const cancelBtn = document.getElementById("fittingCancelBtn");
  const onlyDone = isAdding && stillCompact;
  saveBtn.hidden = onlyDone;
  if (cancelBtn) {
    cancelBtn.textContent = onlyDone ? t("btnDone") : mode === "addToClient" ? t("btnDoneForNow") : t("btnCancel");
    cancelBtn.classList.toggle("btn-couture", onlyDone);
    cancelBtn.classList.toggle("icon-btn", !onlyDone);
  }

  // Adding to an existing client is part of the client records area — except right
  // after creating the client, where the user is still in the "Add client" flow.
  if (backToClient) {
    const navView = justCreated ? "newView" : "archiveView";
    document.querySelectorAll(".nav-tab, .mobile-nav-btn").forEach(tab => {
      tab.classList.toggle("active", tab.dataset.view === navView);
    });
  }
}

function expandFittingClientDetails() {
  document.getElementById("newView").classList.remove("is-adding-to-client");
  renderFittingHeader();
  document.getElementById("firstName")?.focus();
}

// ================= FITTING DRAFT (survives reloads / iPad tab discards) =================
// While a New fitting / Add measurements form is open, its state is copied to
// localStorage about a second after every change (including half-typed values in
// an open garment pop-up). On the next visit the user is asked whether to
// continue or start fresh. Saving or cancelling the fitting deletes the draft.
const FITTING_DRAFT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const FITTING_DRAFT_PHOTO_MAX_CHARS = 1500000; // skip very large photos (localStorage is ~5 MB)
let fittingDraftTimer = null;
let fittingDraftSuppressed = true; // off until a fitting form is actually open

function fittingDraftKey() {
  return `fitfolio.fittingDraft.v1:${(activeUser && activeUser.email) || "local"}`;
}

function loadFittingDraft() {
  try {
    const d = JSON.parse(localStorage.getItem(fittingDraftKey()) || "null");
    if (!d || !d.savedAt || Date.now() - d.savedAt > FITTING_DRAFT_MAX_AGE_MS) return null;
    return d;
  } catch (_) {
    return null;
  }
}

function clearFittingDraft() {
  if (fittingDraftTimer) { clearTimeout(fittingDraftTimer); fittingDraftTimer = null; }
  fittingDraftSuppressed = true;
  try { localStorage.removeItem(fittingDraftKey()); } catch (_) { /* storage blocked */ }
}

function isFittingFormOpen() {
  return document.getElementById("newView")?.classList.contains("active")
    && (fittingViewContext.mode === "new" || fittingViewContext.mode === "addToClient");
}

function captureOpenGarmentPopup() {
  const std = document.getElementById("popupStandardFittingForm");
  if (std && document.getElementById("editEntityModalBackdrop")?.classList.contains("open")) {
    const values = {};
    std.querySelectorAll(".measure-cell[data-field]").forEach(cell => {
      const inp = cell.querySelector("input[data-input='true'], select[data-input='true']");
      if (inp && inp.value.trim()) values[cell.dataset.field] = inp.value.trim();
    });
    return {
      type: "standard",
      garment: document.getElementById("selectedGarment")?.value || "",
      unit: std.querySelector(".unit-btn.active")?.dataset.unit || currentUnit,
      values,
      notes: readNotesField("popupGarmentNotes")
    };
  }
  const custom = document.getElementById("popupCustomFittingForm");
  if (custom && document.getElementById("editEntityModalBackdrop")?.classList.contains("open")) {
    const rows = Array.from(custom.querySelectorAll("#popupCustomRowsList .custom-row")).map(r => ({
      name: (r.querySelector(".custom-field-name")?.value || "").trim(),
      value: (r.querySelector(".custom-field-value")?.value || "").trim()
    })).filter(r => r.name || r.value);
    return { type: "custom", title: (document.getElementById("popupCustomTitle")?.value || "").trim(), rows, notes: readNotesField("popupGarmentNotes") };
  }
  return null;
}

function collectFittingDraft() {
  const val = id => (document.getElementById(id)?.value || "").trim();
  const fields = {
    firstName: val("firstName"),
    lastName: val("lastName"),
    phone: getPhoneFieldValue(document.getElementById("phone")),
    preferredName: val("preferredName"),
    gender: val("clientGender"),
    age: val("clientAge"),
    email: val("email"),
    zipCode: val("zipCode"),
    address: val("address"),
    city: val("city"),
    state: val("state"),
    clientNotes: val("clientNotes"),
    linkCustomerId: val("linkExistingCustomerSelect"),
    linkRelation: val("linkRelationType"),
    copyFamilyContact: Boolean(document.getElementById("copyFamilyContactCheck")?.checked)
  };
  const popup = captureOpenGarmentPopup();
  const photo = newClientPhotoDataUrl && newClientPhotoDataUrl.length <= FITTING_DRAFT_PHOTO_MAX_CHARS
    ? newClientPhotoDataUrl : "";
  const customer = fittingViewContext.customer;

  // Only keep a draft when the user actually entered something new.
  const typedSomething = fittingViewContext.mode === "new"
    ? ["firstName", "lastName", "phone", "preferredName", "gender", "age", "email", "zipCode", "address", "city", "state", "linkRelation"].some(k => fields[k])
    : false;
  const hasPopupValues = popup && (popup.notes || (popup.type === "standard"
    ? Object.keys(popup.values).length > 0
    : (popup.title || popup.rows.length > 0)));
  const hasWork = typedSomething
    || Object.keys(stagedFittingRecords).length > 0
    || hasPopupValues
    || (fittingViewContext.mode === "new" && photo);
  if (!hasWork) return null;

  return {
    v: 1,
    savedAt: Date.now(),
    mode: fittingViewContext.mode,
    customerId: customer ? customer.id : null,
    customerName: customer ? fittingClientName(customer) : `${fields.firstName} ${fields.lastName}`.trim(),
    detailsExpanded: !document.getElementById("newView").classList.contains("is-adding-to-client"),
    linkParentId: presetLinkParentCustomer ? presetLinkParentCustomer.id : null,
    fields,
    photo: fittingViewContext.mode === "new" ? photo : "",
    staged: stagedFittingRecords,
    currentUnit,
    popup: hasPopupValues ? popup : null
  };
}

function saveFittingDraftNow() {
  if (fittingDraftTimer) { clearTimeout(fittingDraftTimer); fittingDraftTimer = null; }
  if (fittingDraftSuppressed || !isFittingFormOpen()) return;
  const draft = collectFittingDraft();
  try {
    if (draft) localStorage.setItem(fittingDraftKey(), JSON.stringify(draft));
    else localStorage.removeItem(fittingDraftKey());
  } catch (_) {
    // Probably the photo pushed us over the storage limit — retry without it.
    try {
      if (draft) { draft.photo = ""; localStorage.setItem(fittingDraftKey(), JSON.stringify(draft)); }
    } catch (__) { /* give up quietly */ }
  }
}

function scheduleFittingDraftSave() {
  if (fittingDraftSuppressed) return;
  if (fittingDraftTimer) clearTimeout(fittingDraftTimer);
  fittingDraftTimer = setTimeout(saveFittingDraftNow, 700);
}

["input", "change", "click"].forEach(evt =>
  document.addEventListener(evt, () => { if (isFittingFormOpen()) scheduleFittingDraftSave(); }, true));
// iPad Safari can kill a background tab without warning: flush when the page is hidden.
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") saveFittingDraftNow(); });
window.addEventListener("pagehide", saveFittingDraftNow);

function describeFittingDraft(d) {
  const garments = Object.values(d.staged || {}).map(r =>
    r.garmentType === "Custom" ? (r.customTitle || garmentName("Custom")) : garmentName(r.garmentType));
  if (d.popup && d.popup.type === "standard" && d.popup.garment && !d.staged?.[d.popup.garment]) {
    garments.push(garmentName(d.popup.garment));
  } else if (d.popup && d.popup.type === "custom" && !d.staged?.Custom) {
    garments.push(d.popup.title || garmentName("Custom"));
  }
  return {
    who: d.customerName || t("draftUnnamedClient"),
    what: garments.length ? garments.join(", ") : t("draftClientDetailsOnly"),
    when: formatDateTime(new Date(d.savedAt).toISOString())
  };
}

// Ask, and restore if the user wants to. Returns true when a draft was restored.
async function offerFittingDraftRestore() {
  const draft = loadFittingDraft();
  if (!draft) return false;
  const info = describeFittingDraft(draft);
  const choice = await showDialog({
    title: t("draftTitle"),
    bodyHtml: `
      <p>${escapeHtml(t("draftBody"))}</p>
      <div style="margin-top:12px; padding:14px 16px; background:var(--bg-blush); border:1px solid var(--border); border-radius:12px;">
        <div style="font-weight:700;">${escapeHtml(info.who)}</div>
        <div style="margin-top:4px;">${escapeHtml(info.what)}</div>
        <div class="timestamp-tag" style="margin-top:6px;">${escapeHtml(t("draftLastChanged", { when: info.when }))}</div>
      </div>
    `,
    badgeType: "warn",
    buttons: [
      { label: t("draftContinue"), value: "continue", primary: true },
      { label: t("draftStartFresh"), value: "fresh", primary: false }
    ]
  });
  if (choice === "fresh") {
    clearFittingDraft();
    return false;
  }
  if (choice !== "continue") return false; // closed some other way: keep the draft for next time
  await restoreFittingDraft(draft);
  return true;
}

async function restoreFittingDraft(d) {
  const customer = d.customerId ? await db.customers.get(d.customerId) : null;
  const linkParent = d.linkParentId ? await db.customers.get(d.linkParentId) : null;
  const addingToClient = d.mode === "addToClient" && customer && !customer.deletedAt;

  await openNewEntry({
    prefillCustomer: addingToClient ? customer : null,
    linkToCustomer: !addingToClient ? linkParent : null
  });
  fittingDraftSuppressed = true; // don't overwrite the draft while we refill the form

  const f = d.fields || {};
  if (!addingToClient || d.detailsExpanded) {
    const setVal = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.value = v; };
    setVal("firstName", f.firstName);
    setVal("lastName", f.lastName);
    setPhoneFieldValue(document.getElementById("phone"), f.phone || "");
    setVal("preferredName", f.preferredName);
    setVal("clientGender", f.gender);
    setVal("clientAge", f.age);
    setVal("email", f.email);
    setVal("zipCode", f.zipCode);
    setVal("address", f.address);
    setVal("city", f.city);
    setVal("state", f.state);
    setVal("clientNotes", f.clientNotes);
    setVal("linkRelationType", f.linkRelation);
    const linkSel = document.getElementById("linkExistingCustomerSelect");
    if (linkSel && f.linkCustomerId && !linkParent) linkSel.value = f.linkCustomerId;
    const copyChk = document.getElementById("copyFamilyContactCheck");
    if (copyChk && linkParent) copyChk.checked = Boolean(f.copyFamilyContact);
    document.getElementById("zipCode")._pinCheck?.();
    if (typeof refreshClientCardInitials === "function") refreshClientCardInitials();
  }
  if (addingToClient && d.detailsExpanded) expandFittingClientDetails();

  if (!addingToClient && d.photo) {
    newClientPhotoDataUrl = d.photo;
    renderPhotoCardState("newClientPhotoCard", "newClientPhotoImg", "newClientPhotoInitials",
      "removeNewClientPhotoBtn", d.photo, getClientInitials({ firstName: f.firstName, lastName: f.lastName }));
  }

  stagedFittingRecords = d.staged || {};
  currentUnit = d.currentUnit || currentUnit;
  await refreshGarmentCardBadges(addingToClient ? customer.id : null, null);
  renderStagedFittingsSummary();
  updateMeasurementLock();

  // Re-open the garment pop-up that was open, with what had been typed.
  const p = d.popup;
  if (p && p.type === "standard" && p.garment) {
    await selectGarment(p.garment, {}, false);
    const form = document.getElementById("popupStandardFittingForm");
    if (form) {
      const shownUnit = form.querySelector(".unit-btn.active")?.dataset.unit || currentUnit;
      if (p.unit && p.unit !== shownUnit) {
        currentUnit = shownUnit;
        setMeasurementUnit(p.unit, "#popupStandardFittingForm");
      }
      form.querySelectorAll(".measure-cell[data-field]").forEach(cell => {
        const inp = cell.querySelector("input[data-input='true'], select[data-input='true']");
        if (inp) inp.value = p.values[cell.dataset.field] ?? "";
      });
      updateSheetFilledCounter("#popupStandardFittingForm");
      const notesEl = document.getElementById("popupGarmentNotes");
      if (notesEl && p.notes !== undefined) notesEl.value = p.notes;
    }
  } else if (p && p.type === "custom") {
    await selectGarment("Custom", {}, false);
    const titleEl = document.getElementById("popupCustomTitle");
    const list = document.getElementById("popupCustomRowsList");
    if (titleEl) titleEl.value = p.title || "";
    if (list) {
      list.innerHTML = "";
      [...(p.rows || []), { name: "", value: "" }].forEach(r => addCustomFieldRow(r.name, r.value, "popupCustomRowsList"));
      updateCustomFieldCounter("popupCustomRowsList", "popupCustomFieldCounter");
    }
    const notesEl = document.getElementById("popupGarmentNotes");
    if (notesEl && p.notes !== undefined) notesEl.value = p.notes;
  }

  fittingDraftSuppressed = false;
  saveFittingDraftNow();
}

// Entry point for "New fitting" buttons: offer an unfinished draft first.
async function startNewFitting() {
  if (await offerFittingDraftRestore()) return;
  await openNewEntry();
}

async function leaveFittingView() {
  if (fittingReturnsToClient()) {
    await jumpToCustomer(fittingViewContext.customer.id);
  } else {
    await pageBack();
  }
}

async function openNewEntry(options = {}) {
  const {
    prefillCustomer = null,
    existingMeasurement = null,
    forcedGarment = null,
    editCustomerOnly = false,
    linkToCustomer = null
  } = options || {};

  pendingCautionBypassKey = "";
  pendingEmptyBypassKey = "";
  stagedFittingRecords = {};
  clearAllHighlights();
  document.getElementById("fittingForm").reset();
  setPhoneFieldValue(document.getElementById("phone"), "");
  delete document.getElementById("address").dataset.autoSuffix;
  ["city", "state"].forEach(id => { const el = document.getElementById(id); if (el) delete el.dataset.autoValue; });
  if (typeof invalidateClientSuggestCache === "function") invalidateClientSuggestCache();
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
  clearExtraFamilyLinks();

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
    setPhoneFieldValue(document.getElementById("phone"), prefillCustomer.phone || "");
    document.getElementById("clientGender").value = GENDER_VALUES.includes(prefillCustomer.gender) ? prefillCustomer.gender : "";
    document.getElementById("clientAge").value = ageFromBirthYear(prefillCustomer.birthYear);
    document.getElementById("preferredName").value = prefillCustomer.preferredName || "";
    document.getElementById("email").value = prefillCustomer.email || "";
    document.getElementById("address").value = prefillCustomer.address || "";
    document.getElementById("city").value = prefillCustomer.city || "";
    document.getElementById("state").value = prefillCustomer.state || "";
    document.getElementById("clientNotes").value = prefillCustomer.notes || "";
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

  document.getElementById("zipCode")._pinCheck?.();

  // "Last updated" only means something for a client that already exists.
  const updatedField = document.querySelector("#newView .ff-updated");
  if (updatedField) {
    updatedField.hidden = !prefillCustomer;
    updatedField.parentElement.classList.toggle("no-updated", !prefillCustomer);
  }

  await refreshGarmentCardBadges(prefillCustomer ? prefillCustomer.id : null, existingMeasurement);
  renderStagedFittingsSummary();

  if (existingMeasurement) currentUnit = existingMeasurement.unit || "in";

  fittingViewContext = {
    mode: existingMeasurement
      ? "editMeasurement"
      : (editCustomerOnly && prefillCustomer)
        ? "editProfile"
        : prefillCustomer
          ? "addToClient"
          : "new",
    customer: prefillCustomer,
    measurement: existingMeasurement
  };
  document.getElementById("newView")
    .classList.toggle("is-adding-to-client", fittingViewContext.mode === "addToClient");

  fittingViewContext.forced = Boolean(forcedGarment);

  // Opening a garment's sheet straight away (from a client's profile): put the pop-up's dimmed
  // backdrop up first, so the Add measurements page isn't seen bare for a moment before the sheet
  // fades in over it. The page changes underneath; the sheet then appears as usual.
  const opensSheet = Boolean(existingMeasurement || forcedGarment);
  const sheetBackdrop = document.getElementById("editEntityModalBackdrop");
  if (opensSheet && sheetBackdrop && !sheetBackdrop.classList.contains("open")) sheetBackdrop.classList.add("is-veiled");

  try {
  await switchView("newView");
  renderFittingHeader();

  if (existingMeasurement) {
    const parsedExistingValues = parseMeasurementMap(existingMeasurement.values);
    if (existingMeasurement.isCustomRecord || existingMeasurement.garmentType === "Custom") {
      const rows = Object.entries(parsedExistingValues).map(([name, value]) => ({ name, value }));
      await selectGarment("Custom", {
        title: existingMeasurement.customTitle || garmentName("Custom"),
        rows,
        unit: existingMeasurement.unit || "in",
        notes: existingMeasurement.notes || ""
      }, false);
    } else {
      await selectGarment(existingMeasurement.garmentType,
        { ...parsedExistingValues, __notes: existingMeasurement.notes || "" }, false);
    }
  } else if (forcedGarment) {
    await selectGarment(forcedGarment, {}, false);
  }
  } finally {
    // The sheet is open (its backdrop takes over), or something stopped it: drop the veil either way
    if (sheetBackdrop) requestAnimationFrame(() => sheetBackdrop.classList.remove("is-veiled"));
  }
  fittingDraftSuppressed = false;
}

// Add client: show the garments for the selected gender (women's for Female, men's for Male,
// everything when no gender is chosen). "All measurements" and "Custom" always show, and a
// garment that already has measurements staged stays visible whatever the gender.
function applyGarmentCardGenderFilter() {
  const gender = document.getElementById("clientGender")?.value || "";
  const allowed = gender === "male" ? MEN_GARMENTS : gender === "female" ? WOMEN_GARMENTS : null;
  document.querySelectorAll("#garmentCardsGrid .garment-option[data-garment]").forEach(card => {
    const g = card.dataset.garment;
    const always = g === "All" || g === "Custom" || card.classList.contains("selected");
    card.hidden = !(always || !allowed || allowed.includes(g));
  });
}
document.addEventListener("change", (e) => { if (e.target?.id === "clientGender") applyGarmentCardGenderFilter(); });

async function refreshGarmentCardBadges(customerId, currentEditingMeasurement = null) {
  applyGarmentCardGenderFilter();
  const existingSheets = customerId
    ? (await db.measurements.where("customerId").equals(customerId).toArray()).filter(m => !m.deletedAt)
    : [];

  ["Frock", "Blouse", "Dress", "Pant", "Lehanga", "Tops", "CropTop", "Kurta", "Pancha", "All", "Custom"].forEach(type => {
    const card = document.querySelector(`.garment-option[data-garment="${type}"]`);
    const badge = document.getElementById(`badge-${type}`);
    if (!card || !badge) return;

    const isStaged = Boolean(stagedFittingRecords[type]);
    card.classList.toggle("selected", isStaged);

    if (type === "Custom") {
      badge.textContent = isStaged ? t("badgeReadyInSheet") : t("badgeCustomSheet");
      return;
    }

    const match = existingSheets.find(m => m.garmentType === type);
    const isEditingThisOne = currentEditingMeasurement && match && currentEditingMeasurement.id === match.id;
    if (isStaged) {
      card.classList.remove("locked-existing");
      badge.textContent = t("badgeReadyInSheet");
    } else if (match && !isEditingThisOne) {
      card.classList.add("locked-existing");
      badge.textContent = t("badgeAlreadySaved");
    } else {
      card.classList.remove("locked-existing");
      badge.textContent = t("badgeOnePerClient");
    }
  });
}

function getClientDraftNameForPopup() {
  const fn = (document.getElementById("firstName")?.value || "").trim();
  const ln = (document.getElementById("lastName")?.value || "").trim();
  const full = `${fn} ${ln}`.trim();
  return full || t("newFittingCardTitle");
}

function renderStagedFittingsSummary() {
  const wrap = document.getElementById("dynamicSheetWrap");
  if (!wrap) return;

  const entries = Object.values(stagedFittingRecords);
  if (entries.length === 0) {
    wrap.innerHTML = "";
    return;
  }

  wrap.innerHTML = `
    <div class="atelier-sheet">
      <div class="atelier-sheet-head">
        <div>
          <h3>${escapeHtml(t("stepGarment"))}</h3>
          <span class="atelier-sheet-sub">${escapeHtml(t("formSubheading"))}</span>
        </div>
        <span class="sheet-count-pill tabular-nums">${entries.length} ${escapeHtml(t("statFittings"))}</span>
      </div>
      <div class="spec-tags">
        ${entries.map(rec => {
          const titleText = rec.garmentType === "Custom"
            ? `${garmentName("Custom")}${rec.customTitle ? ` — ${rec.customTitle}` : ""}`
            : garmentName(rec.garmentType);
          const count = Object.keys(rec.values || {}).length;
          return `
            <div class="spec-tag" style="flex-direction:column; align-items:stretch; gap:10px; padding:14px 16px;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <strong style="color:var(--ink); font-size:0.95rem;">${escapeHtml(titleText)}</strong>
                <span class="client-mini-pref tabular-nums">${escapeHtml(t("sheetMeasureCount", { n: count }))}</span>
              </div>
              <div style="display:flex; gap:8px; justify-content:flex-end;">
                <button type="button" class="icon-btn" style="padding:6px 12px; font-size:0.78rem;" onclick="selectGarment('${escapeJsSingle(rec.garmentType)}', {}, false)">
                  ${escapeHtml(t("editRecord"))}
                </button>
                <button type="button" class="remove-row-btn" style="padding:6px 10px; font-size:0.78rem;" onclick="removeStagedFitting('${escapeJsSingle(rec.garmentType)}')">
                  ${escapeHtml(t("btnRemoveRow"))}
                </button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

async function removeStagedFitting(garmentType) {
  delete stagedFittingRecords[garmentType];
  if (document.getElementById("selectedGarment")?.value === garmentType) {
    document.getElementById("selectedGarment").value = "";
  }
  await refreshGarmentCardBadges(editingCustomerId, null);
  renderStagedFittingsSummary();
  scheduleFittingDraftSave();
}

// Age is entered in years but stored as a birth year, so it stays correct over time.
function ageFromBirthYear(birthYear) {
  const y = Number(birthYear);
  if (!Number.isInteger(y) || y < 1900) return "";
  const age = new Date().getFullYear() - y;
  return age >= 0 && age <= 120 ? age : "";
}
// Returns { birthYear } (null when blank) or { error } for an impossible age.
function birthYearFromAgeInput(raw) {
  const s = String(raw || "").trim();
  if (!s) return { birthYear: null };
  const age = Number(s);
  if (!Number.isInteger(age) || age < 1 || age > 120) return { error: true };
  return { birthYear: new Date().getFullYear() - age };
}
const GENDER_VALUES = ["female", "male", "other"];
function genderLabel(g) {
  return g === "female" ? t("genderFemale") : g === "male" ? t("genderMale") : g === "other" ? t("genderOther") : "";
}

// Notes box shown under every garment's measurements (pop-ups and edit screens).
function garmentNotesFieldHtml(id, value) {
  return `
    <div class="floating-field garment-notes-field">
      <label for="${id}">${escapeHtml(t("garmentNotesLabel"))}</label>
      <textarea id="${id}" class="lux-input" rows="2" maxlength="1000" placeholder="${escapeHtml(t("garmentNotesPh"))}">${escapeHtml(value || "")}</textarea>
    </div>`;
}
const readNotesField = id => (document.getElementById(id)?.value || "").trim();

// ================= POPUP SHEET FOR CHOOSING A FITTING OPTION =================
// The add-measurements page edits one saved record only when it was opened for that record
// ("Edit measurements"). Opening a saved garment from the cards switches to that record for the
// sheet; if the sheet is closed WITHOUT saving, switch back, or the card lost its "Saved" state and
// the next garment opened empty (it was treated as part of the abandoned edit).
function garmentEditingBase() {
  const m = fittingViewContext.mode === "editMeasurement" ? fittingViewContext.measurement : null;
  return { record: m || null, id: m?.id || null, isCustom: Boolean(m?.isCustomRecord) };
}
async function restoreGarmentEditingBase() {
  const base = garmentEditingBase();
  if (editingMeasurementId === base.id && editingIsCustomRecord === base.isCustom) return;
  editingMeasurementId = base.id;
  editingIsCustomRecord = base.isCustom;
  await refreshGarmentCardBadges(editingCustomerId, base.record);
}

async function selectGarment(garment, presetData = {}, checkExistingDuplicate = true) {
  if (checkExistingDuplicate && garment !== "Custom" && editingCustomerId && !editingMeasurementId) {
    const existingForType = await findLatestMeasurementForType(editingCustomerId, garment);

    if (existingForType) {
      // Already saved for this client: open it with its values to edit (the sheet's subtitle says
      // so). No confirmation pop-up first. Closing without saving puts everything back.
      editingMeasurementId = existingForType.id;
      editingIsCustomRecord = false;
      await refreshGarmentCardBadges(editingCustomerId, existingForType);
      return selectGarment(garment, {
        ...parseMeasurementMap(existingForType.values),
        __notes: existingForType.notes || "",
        __savedAt: existingForType.updatedAt || existingForType.createdAt
      }, false);
    }
  }

  document.getElementById("selectedGarment").value = garment;
  const clientLabel = getClientDraftNameForPopup();
  // Closing this sheet without saving must leave the page exactly as it was (see restoreGarmentEditingBase)
  queueMicrotask(() => { if (isEditModalOpen()) editModalOnClose = restoreGarmentEditingBase; });
  const stagedExisting = stagedFittingRecords[garment];
  const popupUnit = stagedExisting?.unit || (typeof presetData === "object" && presetData?.unit) || currentUnit || "in";

  if (garment === "Custom") {
    const title = stagedExisting?.customTitle || (typeof presetData === "object" && presetData?.title) || "";
    const rowsFromPreset = Array.isArray(presetData)
      ? presetData
      : (Array.isArray(presetData?.rows) ? presetData.rows : []);
    const stagedRows = stagedExisting?.values
      ? Object.entries(parseMeasurementMap(stagedExisting.values)).map(([name, value]) => ({ name, value }))
      : rowsFromPreset;
    const initialRows = stagedRows.length > 0
      ? [...stagedRows, { name: "", value: "" }]
      : [{ name: fieldLabel("Full Length"), value: "" }, { name: fieldLabel("Front Neck"), value: "" }, { name: "", value: "" }];

    openEditEntityModal({
      badgeText: garmentName("Custom"),
      title: `${garmentName("Custom")} — ${clientLabel}`,
      subtitle: t("customSheetSub"),
      bodyHtml: `
        <form id="popupCustomFittingForm" onsubmit="savePopupCustomFitting(event)">
          <div class="floating-field" style="margin-bottom:14px;">
            <label for="popupCustomTitle">${escapeHtml(fieldLabel("Custom Title"))}</label>
            <input
              type="text"
              id="popupCustomTitle"
              class="lux-input"
              value="${escapeHtml(title)}"
              placeholder="e.g., Anarkali / Bridal Blouse Extra Measures"
              oninput="clearFieldHighlight(this); pendingEmptyBypassKey = '';"
            />
          </div>

          <div class="custom-builder-toolbar">
            <div class="preset-chips">
              ${CUSTOM_PRESET_FIELDS.map(pf => `
                <button type="button" class="preset-chip" onclick="addPresetCustomField('${escapeHtml(pf)}', 'popupCustomRowsList')">
                  + ${escapeHtml(fieldLabel(pf))}
                </button>
              `).join("")}
            </div>
            <span class="sheet-count-pill tabular-nums" id="popupCustomFieldCounter"></span>
          </div>

          <div class="custom-rows-list" id="popupCustomRowsList" style="margin-bottom:20px;"></div>

          ${garmentNotesFieldHtml("popupGarmentNotes", stagedExisting?.notes ?? (presetData && !Array.isArray(presetData) && presetData.notes) ?? "")}

          <div class="modal-actions">
            <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(t("btnCancel"))}</button>
            <button type="submit" class="btn-couture" style="padding:11px 22px; font-size:0.86rem;">${escapeHtml(t("btnSavePopupRecord"))}</button>
          </div>
        </form>
      `
    });

    initialRows.forEach(r => addCustomFieldRow(r.name, r.value, "popupCustomRowsList"));
    updateCustomFieldCounter("popupCustomRowsList", "popupCustomFieldCounter");
    return;
  }

  const fields = GARMENT_TEMPLATES[garment] || [];
  const dataSource = stagedExisting?.values
    ? parseMeasurementMap(stagedExisting.values)
    : (typeof presetData === "object" && !Array.isArray(presetData) ? parseMeasurementMap(presetData) : {});

  openEditEntityModal({
    badgeText: garmentName(garment),
    title: `${garmentName(garment)} — ${clientLabel}`,
    subtitle: presetData && !Array.isArray(presetData) && presetData.__savedAt
      ? tx("Already saved (last updated {stamp}). Your changes will update it.").replace("{stamp}", formatDateTime(presetData.__savedAt))
      : t("sheetSub"),
    bodyHtml: `
      <form id="popupStandardFittingForm" onsubmit="savePopupStandardFitting(event, '${escapeJsSingle(garment)}', '${escapeJsSingle(popupUnit)}')">
        <div class="sheet-head-controls" style="justify-content:space-between; margin-bottom:16px;">
          <span class="sheet-count-pill tabular-nums" id="sheetFilledCounter">${escapeHtml(t("sheetFilledOf", { filled: 0, total: fields.length }))}</span>
          <div class="unit-toggle" role="group" aria-label="Measurement Unit">
            <button type="button" class="unit-btn ${popupUnit === "in" ? "active" : ""}" data-unit="in" onclick="setMeasurementUnit('in', '#popupStandardFittingForm')">Inches (in)</button>
            <button type="button" class="unit-btn ${popupUnit === "cm" ? "active" : ""}" data-unit="cm" onclick="setMeasurementUnit('cm', '#popupStandardFittingForm')">Centimeters (cm)</button>
          </div>
        </div>

        ${measureSectionsHtml(garment, (f, i) => {
            const resolvedVal = resolveMeasurementValue(dataSource, f, garment);
            const presetVal = resolvedVal !== undefined ? resolvedVal : "";
            const minVal = getMinThresholdForField(f, popupUnit);
            const displayField = fieldLabel(f);

            if (f === "Pant Style") {
              return `
                <div class="measure-cell" data-field="${escapeHtml(f)}">
                  <label for="pmf_${i}">${escapeHtml(displayField)}</label>
                  <select
                    data-input="true"
                    id="pmf_${i}"
                    class="lux-input"
                    style="padding:8px 10px; font-size:0.95rem;"
                    onchange="clearFieldHighlight(this); pendingEmptyBypassKey = ''; updateSheetFilledCounter('#popupStandardFittingForm');"
                  >
                    <option value="" ${presetVal === "" ? "selected" : ""}>— Select —</option>
                    <option value="Dress" ${presetVal === "Dress" ? "selected" : ""}>Dress</option>
                    <option value="Gare" ${presetVal === "Gare" ? "selected" : ""}>Gare</option>
                    <option value="Loose" ${presetVal === "Loose" ? "selected" : ""}>Loose</option>
                  </select>
                  <div class="measure-min-hint">${escapeHtml(t("reqFieldHint"))}</div>
                </div>
              `;
            }

            return `
              <div class="measure-cell" data-field="${escapeHtml(f)}">
                <label for="pmf_${i}">${escapeHtml(displayField)}</label>
                <div class="measure-input-row">
                  <input
                    type="text"
                    data-input="true"
                    inputmode="decimal"
                    id="pmf_${i}"
                    class="tabular-nums"
                    value="${escapeHtml(presetVal)}"
                    placeholder="0.0"
                    oninput="sanitizeDecimalInput(this, '#popupStandardFittingForm')"
                  />
                  <span class="unit-suffix">${popupUnit}</span>
                </div>
                <div class="measure-min-hint tabular-nums">
                  ${escapeHtml(typeof minVal === "number"
                    ? t("minHint", { min: minVal, unit: popupUnit })
                    : t("reqFieldHint"))}
                </div>
              </div>
            `;
          })}

        ${garmentNotesFieldHtml("popupGarmentNotes", stagedExisting?.notes ?? (presetData && presetData.__notes) ?? "")}

        <div class="modal-actions">
          <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(t("btnCancel"))}</button>
          <button type="submit" class="btn-couture" style="padding:11px 22px; font-size:0.86rem;">${escapeHtml(t("btnSavePopupRecord"))}</button>
        </div>
      </form>
    `
  });

  updateSheetFilledCounter("#popupStandardFittingForm");
}

async function savePopupStandardFitting(e, garmentType, fallbackUnit = "in") {
  e.preventDefault();
  const activeUnitBtn = document.querySelector("#popupStandardFittingForm .unit-btn.active");
  const chosenUnit = activeUnitBtn?.dataset.unit || fallbackUnit || currentUnit;
  currentUnit = chosenUnit;

  const cells = Array.from(document.querySelectorAll("#popupStandardFittingForm .measure-cell[data-field]"));
  const values = {};
  const emptyFields = [];
  const invalidFields = [];
  const lowValueCautions = [];

  for (const cell of cells) {
    const fieldName = cell.dataset.field;
    const inp = cell.querySelector("input[data-input='true'], select[data-input='true']");
    const rawStr = (inp ? inp.value : "").trim();

    if (!rawStr) {
      emptyFields.push(fieldLabel(fieldName));
      continue;
    }

    if (fieldName === "Pant Style") {
      values[fieldName] = rawStr;
      continue;
    }

    const numVal = Number(rawStr);
    if (!Number.isFinite(numVal) || numVal < 0) {
      cell.classList.add("field-error");
      invalidFields.push(`${garmentName(garmentType)}: ${fieldLabel(fieldName)}`);
      continue;
    }

    if (numVal > 0) {
      values[fieldName] = numVal;

      const minLimit = getMinThresholdForField(fieldName, chosenUnit);
      if (typeof minLimit === "number" && numVal < minLimit) {
        cell.classList.add("field-caution");
        lowValueCautions.push({
          fieldName: fieldLabel(fieldName),
          entered: `${numVal} ${chosenUnit}`,
          minRecommended: `${minLimit} ${chosenUnit}`
        });
      }
    } else {
      emptyFields.push(fieldLabel(fieldName));
    }
  }

  if (invalidFields.length > 0) {
    await showDialog({
      title: t("missingFieldsTitle"),
      bodyHtml: `<ul>${invalidFields.map(f => `<li>${escapeHtml(f)}</li>`).join("")}</ul>`,
      badgeType: "err"
    });
    return;
  }

  // Adding a garment: one question when fields are empty or values look unusually small.
  // "Save anyway" is final — the save that follows never asks again.
  if (emptyFields.length > 0 || lowValueCautions.length > 0) {
    const proceed = await showDialog({
      title: lowValueCautions.length ? t("cautionTitle") : t("emptyMeasurementsTitle"),
      bodyHtml: `
        ${lowValueCautions.length ? `<p>${escapeHtml(t("cautionBody"))}</p>
        <ul>${lowValueCautions.map(c => `<li>${escapeHtml(t("cautionItem", { field: c.fieldName, entered: c.entered, minVal: c.minRecommended }))}</li>`).join("")}</ul>` : ""}
        ${emptyFields.length ? `<p>${escapeHtml(t("emptyMeasurementsBody", { summary: t("emptyFieldsCountLabel", { n: emptyFields.length }) }))}</p>` : ""}`,
      badgeType: "warn",
      buttons: [
        { label: t("btnConfirmSave"), value: true, primary: true },
        { label: t("btnNoCancel"), value: false, primary: false }
      ]
    });
    if (!proceed) return;
  }

  pendingCautionBypassKey = "";
  pendingEmptyBypassKey = "";
  stagedFittingRecords[garmentType] = {
    garmentType,
    customTitle: "",
    unit: chosenUnit,
    values,
    notes: readNotesField("popupGarmentNotes"),
    emptyCount: emptyFields.length,
    emptyConfirmed: true // asked above (if needed): the final save won't ask again
  };
  document.getElementById("selectedGarment").value = garmentType;
  editModalOnClose = null; // saving, not abandoning: keep the record being edited
  closeEditEntityModal();
  if (await commitQuickAddIfDirect()) return;
  await refreshGarmentCardBadges(editingCustomerId, null);
  renderStagedFittingsSummary();
  scheduleFittingDraftSave();
}

// Adding garments to a client who is already saved (from their page, or right after creating
// them): the pop-up's Save is the save. No second "Save measurements" step, no second question,
// and "Done for now" afterwards has nothing unsaved to warn about.
// On the "add measurements" page the page always stays open after a garment is saved (also
// "Save anyway" and edits of an already-saved garment), so the next one can be added or edited;
// "Back" / "Done" leave it. (Before, a page opened from a "+ garment" chip went back to the client.)
async function commitQuickAddIfDirect() {
  if (fittingViewContext.mode !== "addToClient" || !editingCustomerId) return false;
  quickAddCommitting = true;
  quickAddStay = true;
  try { await handleSaveFitting({ preventDefault() {} }); }
  finally { quickAddCommitting = false; quickAddStay = false; }
  return true;
}
let quickAddCommitting = false;
let quickAddStay = false;

async function savePopupCustomFitting(e) {
  e.preventDefault();
  const titleInput = document.getElementById("popupCustomTitle");
  const customTitle = (titleInput?.value || "").trim();
  const invalidFields = [];

  const rowEls = Array.from(document.querySelectorAll("#popupCustomRowsList .custom-row"));
  const nonEmptyRows = rowEls.filter(rowEl => {
    const n = (rowEl.querySelector(".custom-field-name")?.value || "").trim();
    const v = (rowEl.querySelector(".custom-field-value")?.value || "").trim();
    return n.length > 0 || v.length > 0;
  });

  if (nonEmptyRows.length > 0 && !customTitle) {
    titleInput?.classList.add("field-error");
    invalidFields.push(`${t("garmentCustom")}: ${fieldLabel("Custom Title")}`);
  }

  const values = {};
  const seenKeys = new Set();
  const emptyFieldLabels = [];

  for (let idx = 0; idx < nonEmptyRows.length; idx++) {
    const rowEl = nonEmptyRows[idx];
    const nameInp = rowEl.querySelector(".custom-field-name");
    const valInp = rowEl.querySelector(".custom-field-value");
    const fName = (nameInp?.value || "").trim();
    const fVal = (valInp?.value || "").trim();

    if (!fName && !fVal) continue;

    if (!fName) {
      rowEl.classList.add("field-error");
      invalidFields.push(`${t("garmentCustom")} #${idx + 1} (${t("phCustomFieldName")})`);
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

    if (!fVal) {
      emptyFieldLabels.push(fName);
      continue;
    }

    const numVal = Number(fVal);
    if (!Number.isFinite(numVal) || numVal <= 0) {
      rowEl.classList.add("field-error");
      invalidFields.push(`${t("garmentCustom")}: ${fName}`);
      continue;
    }

    values[fName] = numVal;
  }

  if (invalidFields.length > 0) {
    await showDialog({
      title: t("missingFieldsTitle"),
      bodyHtml: `<ul>${invalidFields.map(f => `<li>${escapeHtml(f)}</li>`).join("")}</ul>`,
      badgeType: "err"
    });
    return;
  }

  const hasNoValues = Object.keys(values).length === 0;
  // Adding a custom garment: one question if rows are empty; "Save anyway" is final
  if (emptyFieldLabels.length > 0 || hasNoValues) {
    const okEmpty = await showDialog({
      title: t("emptyMeasurementsTitle"),
      bodyHtml: `<p>${escapeHtml(t("emptyMeasurementsBody", { summary: hasNoValues ? (customTitle || garmentName("Custom")) : emptyFieldLabels.join(", ") }))}</p>`,
      badgeType: "warn",
      buttons: [
        { label: t("btnConfirmEmptySave"), value: true, primary: true },
        { label: t("btnNoCancel"), value: false, primary: false }
      ]
    });
    if (!okEmpty) return;
  }

  pendingEmptyBypassKey = "";
  stagedFittingRecords["Custom"] = {
    garmentType: "Custom",
    customTitle: customTitle || garmentName("Custom"),
    unit: currentUnit,
    values,
    notes: readNotesField("popupGarmentNotes"),
    emptyCount: emptyFieldLabels.length + (hasNoValues ? 1 : 0),
    emptyConfirmed: true
  };
  document.getElementById("selectedGarment").value = "Custom";
  editModalOnClose = null; // saving, not abandoning
  closeEditEntityModal();
  if (await commitQuickAddIfDirect()) return;
  await refreshGarmentCardBadges(editingCustomerId, null);
  renderStagedFittingsSummary();
  scheduleFittingDraftSave();
}

// Looks for an existing client that matches what was typed, and says how strongly:
//   "exact"   — same name AND same phone        → almost certainly the same person
//   "name"    — same name, different phone      → maybe the same person, maybe not
//   "contact" — different name, same phone/email → often a family member (or a typo)
// When the user is already linking the new client to a relative, shared phone/email
// is expected, so "contact" matches are skipped.
async function findPotentialDuplicateCustomer(firstName, lastName, phone, email = "", ignoreCustomerId = null, opts = {}) {
  const norm = v => String(v || "").trim().toLowerCase();
  const normFirst = norm(firstName);
  const normLast = norm(lastName);
  const normPhone = phoneKey(phone);
  const normEmail = norm(email);
  const skipContact = Boolean(opts.skipContactMatches);

  let best = null;
  const rank = { exact: 3, name: 2, contact: 1 };
  const active = await getActiveCustomers();
  for (const c of active) {
    if (ignoreCustomerId && c.id === ignoreCustomerId) continue;
    const nameMatches = Boolean(normFirst && normLast && norm(c.firstName) === normFirst && norm(c.lastName) === normLast);
    const phoneMatches = Boolean(normPhone.length >= 6 && phoneKey(c.phone) === normPhone);
    const emailMatches = Boolean(normEmail && norm(c.email) === normEmail);

    let kind = null;
    if (nameMatches && phoneMatches) kind = "exact";
    else if (nameMatches) kind = "name";
    else if ((phoneMatches || emailMatches) && !skipContact) kind = "contact";
    if (!kind) continue;
    if (!best || rank[kind] > rank[best.kind]) best = { customer: c, kind, nameMatches, phoneMatches, emailMatches };
    if (kind === "exact") break;
  }
  return best;
}

function duplicateCardHtml(c) {
  return `
    <div style="margin-top:12px; padding:14px; background:var(--bg-blush); border:1px solid var(--border); border-radius:12px;">
      <div><strong>${escapeHtml(c.firstName)} ${escapeHtml(c.lastName)}</strong> ${c.preferredName ? `(${escapeHtml(c.preferredName)})` : ""}</div>
      <div class="tabular-nums">${escapeHtml(c.phone || "")}${c.email ? ` · ${escapeHtml(c.email)}` : ""}</div>
      <div class="timestamp-tag">${escapeHtml(t("lastEditedLabel"))}: ${escapeHtml(formatDateTime(c.updatedAt))}</div>
    </div>`;
}

async function openExistingClient(c) {
  activeCustomerId = c.id;
  await jumpToCustomer(c.id);
}

// Asks the user what to do about a match. Returns:
//   { action: "stop" }                        — don't save (opened existing / going back)
//   { action: "proceed" }                     — save as a separate client
//   { action: "link", relation }              — save, linked to dup.customer as family
async function resolveDuplicateBeforeSave(dup, { newName = "", allowFamilyLink = false } = {}) {
  const c = dup.customer;
  const existingName = `${c.firstName || ""} ${c.lastName || ""}`.trim();

  if (dup.kind === "exact") {
    const choice = await showDialog({
      title: t("dupExactTitle"),
      bodyHtml: `<p>${escapeHtml(t("dupExactBody"))}</p>${duplicateCardHtml(c)}`,
      badgeType: "err",
      buttons: [
        { label: t("btnOpenExisting"), value: "open", primary: true },
        { label: t("btnGoBackFix"), value: "back", primary: false }
      ]
    });
    if (choice === "open") await openExistingClient(c);
    return { action: "stop" };
  }

  if (dup.kind === "name") {
    const choice = await showDialog({
      title: t("dupNameTitle"),
      bodyHtml: `<p>${escapeHtml(t("dupNameBody"))}</p>${duplicateCardHtml(c)}`,
      badgeType: "warn",
      buttons: [
        { label: t("btnOpenExisting"), value: "open", primary: true },
        { label: t("btnDifferentPersonSave"), value: "save", primary: false },
        { label: t("btnGoBackFix"), value: "back", primary: false }
      ]
    });
    if (choice === "open") { await openExistingClient(c); return { action: "stop" }; }
    return choice === "save" ? { action: "proceed" } : { action: "stop" };
  }

  // "contact": same phone and/or email, different name
  const titleKey = dup.phoneMatches && dup.emailMatches ? "dupContactTitleBoth" : (dup.phoneMatches ? "dupContactTitlePhone" : "dupContactTitleEmail");
  const buttons = [];
  if (allowFamilyLink) buttons.push({ label: t("btnLinkFamily"), value: "link", primary: true });
  buttons.push({ label: t("btnNotRelatedSave"), value: "save", primary: !allowFamilyLink });
  buttons.push({ label: t("btnGoBackFix"), value: "back", primary: false });
  const choice = await showDialog({
    title: t(titleKey, { name: existingName }),
    bodyHtml: `<p>${escapeHtml(t(allowFamilyLink ? "dupContactBody" : "dupContactBodyEdit", { name: existingName }))}</p>${duplicateCardHtml(c)}`,
    badgeType: "warn",
    buttons
  });
  if (choice === "save") return { action: "proceed" };
  if (choice !== "link") return { action: "stop" };

  const relations = ["Mother", "Father", "Wife", "Husband", "Daughter", "Son", "Sister", "Brother", "Relative"];
  const relation = await showDialog({
    title: t("relationAskTitle", { name: existingName }),
    bodyHtml: `<p>${escapeHtml(t("relationAskBody", { newName: newName || t("newClientLabel"), name: existingName }))}</p>`,
    badgeType: "info",
    buttons: [
      ...relations.map(r => ({ label: t(`rel${r}`), value: r, primary: false })),
      { label: t("btnNoCancel"), value: "", primary: false }
    ]
  });
  return relation ? { action: "link", relation } : { action: "stop" };
}

async function promptRemainingMeasurementsDialog(customerId, clientDisplayName, savedGarmentType, stampText) {
  const existingStandard = (await db.measurements.where("customerId").equals(customerId).toArray()).filter(m => !m.deletedAt);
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
    if (quickAddCommitting || fittingReturnsToClient()) openMobileClientDetail();
  }
}

// "Save client details" button under the client form: saves the client without asking about
// measurements. Anything already added below is still saved with it, so nothing is lost.
let clientOnlySaveRequested = false;
let clientJustSavedId = null;
async function saveClientOnly() {
  clientOnlySaveRequested = true;
  clientJustSavedId = null;
  try {
    await handleSaveFitting({ preventDefault() {} });
  } finally {
    clientOnlySaveRequested = false;
  }
  if (!clientJustSavedId) return; // not saved (missing fields, duplicate, ...)
  const saved = await db.customers.get(clientJustSavedId);
  clientJustSavedId = null;
  if (!saved) return;
  // Step 2: the same page, now for this client, with measurements unlocked.
  await openNewEntry({ prefillCustomer: saved });
  fittingViewContext.justCreated = true;
  renderFittingHeader();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// New client: measurements stay greyed out until the client has been saved.
function updateMeasurementLock() {
  const view = document.getElementById("newView");
  if (!view) return;
  const locked = fittingViewContext.mode === "new" && !fittingViewContext.forced
    && Object.keys(stagedFittingRecords || {}).length === 0;
  view.classList.toggle("measurements-locked", locked);
  const quickSave = document.getElementById("clientQuickSave");
  if (quickSave) quickSave.style.display = locked ? "" : "none";
}

async function handleSaveFitting(e) {
  e.preventDefault();
  if (!clientOnlySaveRequested && document.getElementById("newView")?.classList.contains("measurements-locked")) {
    saveClientOnly();
    return;
  }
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
  const phone = getPhoneFieldValue(pnInput);
  const preferredName = prefInput.value.trim();
  const email = emailInput.value.trim();
  const address = addrInput.value.trim();
  const city = (document.getElementById("city")?.value || "").trim();
  const state = (document.getElementById("state")?.value || "").trim();
  const zipCode = zipInput.value.replace(/\D+/g, "").trim();
  zipInput.value = zipCode;
  const genderVal = document.getElementById("clientGender")?.value || "";
  const gender = GENDER_VALUES.includes(genderVal) ? genderVal : "";
  const ageInput = document.getElementById("clientAge");
  const ageParsed = birthYearFromAgeInput(ageInput?.value);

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
  const extraLinks = readExtraFamilyLinks();
  extraLinks.filter(l => !l.relation).forEach((l, i) => {
    l.relEl?.classList.add("field-error");
    if (i === 0 && !(linkedParentId && !linkRelation)) missingFields.push(t("missingRelationError"));
  });
  if (ageParsed.error) {
    ageInput?.classList.add("field-error");
    missingFields.push(t("ageInvalid"));
  }

  if (missingFields.length > 0) {
    if (document.getElementById("newView")?.classList.contains("is-adding-to-client")) {
      expandFittingClientDetails();
    }
    await showDialog({
      title: t("missingFieldsTitle"),
      bodyHtml: `<ul>${missingFields.map(f => `<li>${escapeHtml(f)}</li>`).join("")}</ul>`,
      badgeType: "err"
    });
    return;
  }

  const phoneError = validatePhoneField(pnInput);
  if (phoneError) {
    pnInput.classList.add("field-error");
    if (document.getElementById("newView")?.classList.contains("is-adding-to-client")) {
      expandFittingClientDetails();
    }
    await showDialog({
      title: t("phoneInvalidTitle"),
      bodyHtml: `<p>${escapeHtml(phoneError)}</p>`,
      badgeType: "err"
    });
    return;
  }

  // Optional, but if given it must be a real address (Zoho Invoice rejects malformed ones)
  if (email && !isValidEmail(email)) {
    emailInput.classList.add("field-error");
    if (document.getElementById("newView")?.classList.contains("is-adding-to-client")) {
      expandFittingClientDetails();
    }
    await showDialog({
      title: t("emailInvalidTitle"),
      bodyHtml: `<p>${escapeHtml(t("emailInvalidBody"))}</p>`,
      badgeType: "err"
    });
    return;
  }

  if (!editingCustomerId) {
    const dup = await findPotentialDuplicateCustomer(firstName, lastName, phone, email, null,
      { skipContactMatches: Boolean(linkedParentId) });
    if (dup) {
      if (dup.nameMatches) {
        fnInput.classList.add("field-error");
        lnInput.classList.add("field-error");
      }
      if (dup.phoneMatches) pnInput.classList.add("field-error");
      if (dup.emailMatches) emailInput.classList.add("field-error");
      const decision = await resolveDuplicateBeforeSave(dup, {
        newName: `${firstName} ${lastName}`.trim(),
        allowFamilyLink: !linkedParentId
      });
      if (decision.action === "stop") return;
      clearAllHighlights();
      if (decision.action === "link") {
        // Fill in the family-link fields and save again (now as a linked relative).
        const linkSel = document.getElementById("linkExistingCustomerSelect");
        if (linkSel) {
          linkSel.value = dup.customer.id;
          await handleLinkCustomerSelectChange();
        }
        const relEl = document.getElementById("linkRelationType");
        if (relEl) relEl.value = decision.relation;
        return handleSaveFitting(e);
      }
    }
  }

  const stagedList = Object.values(stagedFittingRecords);
  // Pressing Save means save: empty fields are fine, so there's no "some fields are empty" question.
  const isBrandNewCustomer = !editingCustomerId;
  // Pressing Save is the confirmation: warnings above ask when something looks off,
  // otherwise there's no extra "Save changes?" question.

  pendingCautionBypassKey = "";
  pendingEmptyBypassKey = "";
  const now = new Date().toISOString();
  const customerId = editingCustomerId || crypto.randomUUID();
  const existingCustomer = editingCustomerId ? await db.customers.get(customerId) : null;

  await db.transaction("rw", db.customers, db.measurements, db.customMeasurements, db.customerLinks, async () => {
    await db.customers.put({
      ...(existingCustomer || {}),
      id: customerId,
      firstName,
      lastName,
      preferredName,
      phone,
      email,
      address,
      city,
      state,
      zipCode,
      gender,
      birthYear: ageParsed.birthYear,
      notes: readNotesField("clientNotes"),
      photoUrl: newClientPhotoDataUrl || "",
      createdAt: existingCustomer?.createdAt || now,
      updatedAt: now,
      deletedAt: null,
      syncStatus: "pending"
    });

    for (const rec of stagedList) {
      if (rec.garmentType === "Custom") {
        const targetRecordId = editingMeasurementId && editingIsCustomRecord
          ? editingMeasurementId
          : crypto.randomUUID();
        const existingCustom = editingMeasurementId && editingIsCustomRecord
          ? await db.customMeasurements.get(targetRecordId)
          : null;

        await db.customMeasurements.put({
          id: targetRecordId,
          customerId,
          title: rec.customTitle,
          unit: rec.unit || currentUnit,
          fields: rec.values || {},
          notes: rec.notes !== undefined ? rec.notes : (existingCustom?.notes || ""),
          createdAt: existingCustom?.createdAt || now,
          updatedAt: now,
          syncStatus: "pending"
        });
      } else {
        const existingForType = await findLatestMeasurementForType(customerId, rec.garmentType, { includeDeleted: true });
        const revived = Boolean(existingForType?.deletedAt); // re-adding a garment that was in the trash
        const targetRecordId = existingForType ? existingForType.id : crypto.randomUUID();

        await db.measurements.put({
          id: targetRecordId,
          customerId,
          garmentType: rec.garmentType,
          recordKey: `${customerId}:${rec.garmentType}`,
          unit: rec.unit || currentUnit,
          // keep older / extra saved values (not on the current sheet) unless the garment was trashed
          values: { ...(revived ? {} : extraMeasurementValues(rec.garmentType, existingForType?.values)), ...(rec.values || {}) },
          notes: rec.notes !== undefined ? rec.notes : (revived ? "" : (existingForType?.notes || "")),
          createdAt: existingForType?.createdAt || now,
          updatedAt: now,
          deletedAt: null,
          syncStatus: "pending"
        });
      }
    }

    if (linkedParentId && linkedParentId !== customerId) {
      await upsertCustomerLink(linkedParentId, customerId, linkRelation || "Relative");
    }
    // More family members (each relative once)
    const linkedIds = new Set([customerId, linkedParentId].filter(Boolean));
    for (const l of extraLinks) {
      if (linkedIds.has(l.id)) continue;
      linkedIds.add(l.id);
      await upsertCustomerLink(l.id, customerId, l.relation || "Relative");
    }
  });

  const firstSavedGarment = stagedList[0]?.garmentType || null;
  clearFittingDraft();
  stagedFittingRecords = {};
  activeCustomerId = customerId;
  if (clientOnlySaveRequested) {
    clientJustSavedId = customerId;
    await updateQueueStatus();
    scheduleBackgroundSync(100);
    return;
  }
  // Garment saved from its pop-up on the add-measurements page: stay here for the next one
  if (quickAddStay) {
    editingMeasurementId = null;
    editingIsCustomRecord = false;
    await refreshGarmentCardBadges(customerId, null);
    renderStagedFittingsSummary();
    renderFittingHeader();
    await updateQueueStatus();
    scheduleBackgroundSync(100);
    const g = stagedList[0];
    if (g) showAppToast(t("garmentSavedToast", { garment: g.garmentType === "Custom" ? (g.customTitle || garmentName("Custom")) : garmentName(g.garmentType) }), "info", 3500);
    return;
  }
  editingCustomerId = null;
  editingMeasurementId = null;
  editingIsCustomRecord = false;
  presetLinkParentCustomer = null;

  await updateQueueStatus();
  scheduleBackgroundSync(100);

  if (isBrandNewCustomer && firstSavedGarment) {
    await promptRemainingMeasurementsDialog(
      customerId,
      `${firstName} ${lastName}`,
      firstSavedGarment,
      formatDateTime(now)
    );
  } else {
    await switchView("archiveView");
  }
}

// ================= ARCHIVE & FLOATING EDIT MODAL =================
// Client records order: "recent" (last updated, default) | "nameAZ" | "nameZA" | "newest" | "oldest"
const ARCHIVE_SORT_KEY = "fitfolio_archive_sort";
let archiveSort = (() => { try { return localStorage.getItem(ARCHIVE_SORT_KEY) || "recent"; } catch { return "recent"; } })();
async function setArchiveSort(value) {
  archiveSort = ["recent", "nameAZ", "nameZA", "newest", "oldest"].includes(value) ? value : "recent";
  try { localStorage.setItem(ARCHIVE_SORT_KEY, archiveSort); } catch { /* storage blocked */ }
  await renderArchiveDirectory();
  revealActiveClientInList();
}
// After a re-sort or filter the selected client may have moved out of sight in the list: scroll
// the list (only the list's own scroll box, never the page) just enough to show it again.
function revealActiveClientInList() {
  const list = document.getElementById("clientDirectory");
  const item = list?.querySelector(".dir-item.active");
  if (!list || !item) return;
  if (getComputedStyle(list).overflowY === "visible" || list.scrollHeight <= list.clientHeight + 1) return; // phones: the list is the page
  const margin = 8;
  const pos = item.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;   // inside the list
  if (pos < list.scrollTop + margin) list.scrollTo({ top: Math.max(0, pos - margin), behavior: "smooth" });
  else if (pos + item.offsetHeight > list.scrollTop + list.clientHeight - margin)
    list.scrollTo({ top: pos + item.offsetHeight - list.clientHeight + margin, behavior: "smooth" });
}
function sortClients(list) {
  const name = (c) => `${c.firstName || ""} ${c.lastName || ""}`.trim();
  const added = (c) => tsValue(c.createdAt || c.updatedAt);
  const byName = (a, b) => name(a).localeCompare(name(b), undefined, { sensitivity: "base" });
  const out = [...list];
  if (archiveSort === "nameAZ") out.sort(byName);
  else if (archiveSort === "nameZA") out.sort((a, b) => byName(b, a));
  else if (archiveSort === "newest") out.sort((a, b) => added(b) - added(a));
  else if (archiveSort === "oldest") out.sort((a, b) => added(a) - added(b));
  return out; // "recent": already newest-updated first
}

// Client records filter: "all" | "measured" (has at least one garment) | "unmeasured"
let archiveFilter = "all";

async function openArchive(selectCustomerId = null) {
  if (selectCustomerId) {
    activeCustomerId = selectCustomerId;
    window.currentSelectedCustomerId = selectCustomerId;
    archiveFilter = "all"; // make sure the client being opened is in the list
  }
  syncArchiveFilterChips();
  await switchView("archiveView");
  if (selectCustomerId) openMobileClientDetail(); // phones: go straight to that client's details
}

// Used by the Home stat cards and navigation: open Client records with a filter.
async function openArchiveFiltered(filter = "all") {
  archiveFilter = ["all", "measured", "unmeasured"].includes(filter) ? filter : "all";
  await openArchive();
}

function syncArchiveFilterChips() {
  document.querySelectorAll(".archive-filter-chip").forEach(chip => {
    chip.setAttribute("aria-pressed", String(chip.dataset.filter === archiveFilter));
  });
}

async function setArchiveFilter(filter) {
  archiveFilter = filter;
  syncArchiveFilterChips();
  await renderArchiveDirectory();
  revealActiveClientInList();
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

async function renderArchiveDirectory({ forceDetail = false } = {}) {
  const query = (document.getElementById("liveSearchInput")?.value || "").trim().toLowerCase();
  const allActive = await getActiveCustomers();
  let measuredIds = null;
  if (archiveFilter !== "all") {
    const [std, custom] = await Promise.all([db.measurements.toArray(), db.customMeasurements.toArray()]);
    measuredIds = new Set([...std, ...custom].filter(r => !r.deletedAt).map(r => r.customerId));
  }

  const sortSel = document.getElementById("archiveSortSelect");
  if (sortSel && sortSel.value !== archiveSort) sortSel.value = archiveSort;
  const filtered = sortClients(allActive).filter(c => {
    if (archiveFilter === "measured" && !measuredIds.has(c.id)) return false;
    if (archiveFilter === "unmeasured" && measuredIds.has(c.id)) return false;
    if (!query) return true;
    const full = `${c.firstName || ""} ${c.lastName || ""}`.toLowerCase();
    const pref = (c.preferredName || "").toLowerCase();
    const phone = (c.phone || "").toLowerCase();
    const queryDigits = query.replace(/\D+/g, "");
    const phoneDigitsMatch = queryDigits.length >= 3 && phoneKey(c.phone).includes(queryDigits);
    const zip = (c.zipCode || "").toLowerCase();
    const addr = [c.address, c.city, c.state].filter(Boolean).join(" ").toLowerCase();
    return (
      full.includes(query) ||
      pref.includes(query) ||
      phone.includes(query) ||
      phoneDigitsMatch ||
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
    if (mobileDetailCustomerId) closeMobileClientDetail();
    replaceContentSmoothly(dirEl, `<p style="color:var(--muted); font-size:0.9rem;">${escapeHtml(t("noMatchingClients"))}</p>`);
    replaceContentSmoothly(detailEl, `
      <h3 style="margin-bottom:8px;">${escapeHtml(t("noClientSelected"))}</h3>
      <p style="color:var(--muted);">${escapeHtml(t("selectClientPrompt"))}</p>
    `);
    delete detailEl.dataset.customerId;   // the next client shown counts as newly picked
    return;
  }

  if (!activeCustomerId || !filtered.some(c => c.id === activeCustomerId)) {
    activeCustomerId = filtered[0].id;
  }
  // Phones: the client shown full screen is gone (deleted, or filtered out): back to the list.
  if (mobileDetailCustomerId && mobileDetailCustomerId !== activeCustomerId) closeMobileClientDetail();

  // Re-sorting / filtering / picking a client keeps the page and the list where they are
  const pageY = window.scrollY;
  const listY = dirEl.scrollTop;
  const sameClient = detailEl.dataset.customerId === activeCustomerId;
  replaceContentSmoothly(dirEl, filtered.map(c => {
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
  }).join(""));
  if (dirEl.scrollTop !== listY) dirEl.scrollTop = listY;

  await renderClientDetail(activeCustomerId, { force: forceDetail });
  // A different client may scroll to its details on purpose; otherwise the page must not move
  if (sameClient && Math.abs(window.scrollY - pageY) > 1) window.scrollTo({ top: pageY, behavior: "instant" });
}

async function selectClientInArchive(customerId) {
  activeCustomerId = customerId;
  rememberSelectedClientInHistory(customerId);
  await renderArchiveDirectory();
  openMobileClientDetail();
}
// The history entry for Client records remembers which client is selected, so anything that
// steps back through history (closing a pop-up, the back button) returns to this same client
// instead of whichever client was selected when the page was first opened.
function rememberSelectedClientInHistory(customerId) {
  whenHistoryReady(() => {
    const st = history.state;
    if (!st || st.viewId !== "archiveView" || st.customerId === customerId) return;
    history.replaceState({ ...st, customerId }, "", location.hash || "#archiveView");
  });
}

// ---------- Phones: client details open as a full-screen view over the list ----------
// On wide screens list and details sit side by side and none of this applies.
// Opening adds a history entry, so the phone's back button/gesture returns to the list.
function isPhoneLayout() {
  return window.matchMedia("(max-width: 719px)").matches;
}
let mobileDetailCustomerId = null;

let mobileDetailCloseTimer = null;

function setMobileDetailOpen(open) {
  const view = document.getElementById("archiveView");
  if (!view) return;
  const show = Boolean(open) && isPhoneLayout() && currentViewId === "archiveView";
  const wasOpen = view.classList.contains("detail-open") && !view.classList.contains("detail-closing");
  clearTimeout(mobileDetailCloseTimer);
  mobileDetailCustomerId = show ? activeCustomerId : null;

  // Closing a visible full-screen view: let it slide out first (skipped when motion is reduced
  // or when leaving Client records altogether).
  const animateOut = !show && wasOpen && currentViewId === "archiveView" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (animateOut) {
    view.classList.add("detail-closing");
    mobileDetailCloseTimer = setTimeout(() => {
      view.classList.remove("detail-open", "detail-closing");
      document.documentElement.classList.remove("no-page-scroll");
    }, 200);
    return;
  }

  view.classList.remove("detail-closing");
  view.classList.toggle("detail-open", show);
  document.documentElement.classList.toggle("no-page-scroll", show);
  if (show) {
    const pane = document.getElementById("clientDetailPane");
    pane.scrollTop = 0;
    pane.querySelector(".detail-mobile-back")?.focus({ preventScroll: true });
  }
}

function openMobileClientDetail() {
  if (!isPhoneLayout() || currentViewId !== "archiveView" || !activeCustomerId) return;
  setMobileDetailOpen(true);
  const customerId = activeCustomerId;
  whenHistoryReady(() => {
    if (!history.state?.clientDetail) {
      history.pushState({ viewId: "archiveView", customerId, clientDetail: true }, "", "#archiveView");
    }
  });
}

function closeMobileClientDetail() {
  if (history.state?.clientDetail) history.back(); // popstate closes it
  else setMobileDetailOpen(false);
}

// Rotating or resizing into the two-pane layout: drop the full-screen view.
window.matchMedia("(max-width: 719px)").addEventListener("change", (e) => {
  if (!e.matches) setMobileDetailOpen(false);
});

// Measurements in the standard tailoring order for the garment (custom records keep theirs).
// A garment's fields in its sections, each with a small heading. renderCell(field, index)
// returns one field's HTML. Garments without sections (or a given field list) render as one grid.
function measureSectionsHtml(garmentType, renderCell, fallbackFields = null) {
  const sections = GARMENT_SECTIONS[garmentType];
  let i = 0;
  if (!sections) {
    const list = fallbackFields || GARMENT_TEMPLATES[garmentType] || [];
    return `<div class="measure-grid" style="margin-bottom:20px;">${list.map(f => renderCell(f, i++)).join("")}</div>`;
  }
  return sections.map(([key, fields]) => `
    <section class="measure-section">
      <h5 class="measure-section-title">${escapeHtml(t(key))}</h5>
      <div class="measure-grid">${fields.map(f => renderCell(f, i++)).join("")}</div>
    </section>`).join("");
}

function orderedMeasurementEntries(m) {
  const vals = parseMeasurementMap(m.values);
  const template = GARMENT_TEMPLATES[m.garmentType] || [];
  const seen = new Set();
  const out = [];
  template.forEach(f => {
    const key = resolveMeasurementKey(vals, f, m.garmentType);
    if (key) { out.push([f, vals[key]]); seen.add(key); }
  });
  // Anything else that was saved (older names, extra fields) after the sheet's own fields
  Object.entries(vals).forEach(([k, v]) => { if (!seen.has(k) && v !== "" && v !== null && v !== undefined) out.push([k, v]); });
  return out;
}

// "n of total measured". Total = the garment's standard fields plus any extra fields that were
// actually recorded (e.g. from a client's link form), so it can never read "7 of 5".
function measuredCounts(m, entries = orderedMeasurementEntries(m)) {
  const isCustom = Boolean(m.isCustomRecord || m.garmentType === "Custom");
  if (isCustom) return { n: entries.length, total: entries.length, isCustom };
  const template = GARMENT_TEMPLATES[m.garmentType] || [];
  const extras = entries.filter(([k]) => !template.includes(k)).length;
  return { n: entries.length, total: template.length + extras, isCustom };
}
const measuredCountText = (c) => c.isCustom ? t("measuredCountCustom", { n: c.n }) : t("measuredCount", { n: c.n, total: c.total });

// Garment line icons (24×24, drawn with the text colour)
const GARMENT_ICON_PATHS = {
  Frock:   '<path d="M9.5 3h5l.8 3.4L13.6 8l5.4 12.5H5L10.4 8 8.7 6.4z"/><path d="M10.4 8h3.2"/>',
  Blouse:  '<path d="M8.5 4 4 7l2 3.4 2.2-1.1V19h7.6V9.3l2.2 1.1L20 7l-4.5-3c-.8 1.4-2 2.1-3.5 2.1S9.3 5.4 8.5 4z"/>',
  Dress:   '<path d="M8.5 3 5 6l2 3 1.5-1V21h7V8L17 9l2-3-3.5-3c-.8 1.3-2 2-3.5 2s-2.7-.7-3.5-2z"/><path d="M12 14v7"/>',
  Pant:    '<path d="M7 3h10l1.2 18h-4.4L12 10.5 10.2 21H5.8z"/><path d="M7 6h10"/>',
  Lehanga: '<path d="M8.5 4h7v3l5.5 13.5H3L8.5 7z"/><path d="M8.5 7h7M10.5 7 8.5 20.5M13.5 7l2 13.5M12 7v13.5"/>',
  Tops:    '<path d="M8 5 4 7.6l1.8 3.2 2-1V16h8.4V9.8l2 1 1.8-3.2L16 5c-.9 1.2-2.3 1.9-4 1.9S8.9 6.2 8 5z"/>',
  Custom:  '<path d="M3.5 16.5 16.5 3.5l4 4-13 13z"/><path d="M7 13l1.8 1.8M9.8 10.2l1.8 1.8M12.6 7.4l1.8 1.8"/>',
  CropTop: '<path d="M8 6 4 8.4l1.8 3.1 2-1V14h8.4v-3.5l2 1L20 8.4 16 6c-.9 1.1-2.3 1.7-4 1.7S8.9 7.1 8 6z"/>',
  Kurta:   '<path d="M9.2 4.2h5.6l5.2 2.6-1.8 4-2-.9V21H7.8V9.9l-2 .9-1.8-4z"/><path d="M9.6 4.2V2.8h4.8v1.4"/><path d="M12 4.2v6.3"/><path d="M7.8 17.2l1 3.8M16.2 17.2l-1 3.8"/>',
  Pancha:  '<path d="M6 3h12l1 18h-4.5L12 9.5 9.5 21H5z"/><path d="M6 6.5h12"/>',
  All:     '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'
};
const garmentIconSvg = (type) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${GARMENT_ICON_PATHS[type] || GARMENT_ICON_PATHS.Custom}</svg>`;
const NOTE_ICON = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7M9 7h4"/></svg>';
// A top with a measuring line across it: opens the garment's measurement diagram
const DIAGRAM_ICON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3.5h6l4.5 3.2-2 3.3-2-1V20.5h-7V9l-2 1-2-3.3z"/><path d="M10 13.5h4" stroke-dasharray="1.5 2.2"/></svg>';
const EDIT_ICON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
// Unit written out ("in" alone read like a LinkedIn badge)
const unitWord = (u) => u === "cm"
  ? (currentLang === "te" ? "సెంటీమీటర్లు" : "centimetres")
  : (currentLang === "te" ? "అంగుళాలు" : "inches");

// Date only, with year: "Dec 4, 2026" (the exact time is shown on hover)
function formatDateOnly(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString(currentLang === "te" ? "te-IN" : "en-US", { year: "numeric", month: "short", day: "numeric" });
}

// Short date for compact tiles: "Dec 4, 12:38 AM"
function formatShortDateTime(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString(currentLang === "te" ? "te-IN" : "en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

const CLIENT_ICON = {
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.5 15.5 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm8 7.2L4.9 7.5v.1L12 12.6l7.1-5V7.5z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7zm0 4.5A2.5 2.5 0 1 0 12 11.5 2.5 2.5 0 0 0 12 6.5z"/></svg>'
};

const clientContactListHtml = (cust) => {
  // Older addresses were typed with the city and state inside them: don't show those twice
  const street = cust.address || "";
  const extra = [cust.city, cust.state].filter(p => p && !street.toLowerCase().includes(p.toLowerCase()));
  const addressText = [[street, ...extra].filter(Boolean).join(", "), cust.zipCode].filter(Boolean).join(" — ");
  return `<ul class="detail-contact">
    ${cust.phone ? `<li>${CLIENT_ICON.phone}<span class="tabular-nums">${escapeHtml(cust.phone)}</span></li>` : ""}
    ${cust.email ? `<li>${CLIENT_ICON.mail}<span class="detail-email">${escapeHtml(cust.email).replace("@", "@<wbr>")}</span></li>` : ""}
    ${addressText ? `<li>${CLIENT_ICON.pin}<span>${escapeHtml(addressText)}</span></li>` : ""}
  </ul>`;
};

// Client notes: overall reminders for this client (separate from each garment's notes).
function clientNotesCardHtml(cust) {
  if (!cust.notes) {
    return `<button type="button" class="client-notes-add" onclick="openClientNotesEditor('${cust.id}')">${escapeHtml(t("btnAddClientNotes"))}</button>`;
  }
  return `
    <section class="client-notes-card" aria-label="${escapeHtml(t("lblClientNotes"))}">
      <div class="client-notes-head">
        <h4><span aria-hidden="true">📝</span> ${escapeHtml(t("lblClientNotes"))}</h4>
        <button type="button" class="client-notes-edit" onclick="openClientNotesEditor('${cust.id}')">${escapeHtml(t("btnEditNotes"))}</button>
      </div>
      <p class="client-notes-text">${escapeHtml(cust.notes)}</p>
    </section>`;
}

async function openClientNotesEditor(customerId) {
  const cust = await db.customers.get(customerId);
  if (!cust) return;
  const name = `${cust.firstName || ""} ${cust.lastName || ""}`.trim();
  openEditEntityModal({
    badgeText: t("lblClientNotes"),
    title: t("clientNotesEditorTitle", { name }),
    subtitle: t("clientNotesHint"),
    bodyHtml: `
      <form onsubmit="saveClientNotes(event, '${cust.id}')">
        <div class="floating-field client-notes-field">
          <label for="quickClientNotes">${escapeHtml(t("lblClientNotes"))}</label>
          <textarea id="quickClientNotes" class="lux-input client-notes-input" rows="5" maxlength="2000" placeholder="${escapeHtml(t("phClientNotes"))}">${escapeHtml(cust.notes || "")}</textarea>
        </div>
        <div class="modal-actions" style="margin-top:16px;">
          <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(t("btnNoCancel"))}</button>
          <button type="submit" class="btn-couture" style="padding:11px 22px; font-size:0.86rem;">${escapeHtml(t("btnYesSaveChanges"))}</button>
        </div>
      </form>`
  });
  requestAnimationFrame(() => {
    const ta = document.getElementById("quickClientNotes");
    if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
  });
}

async function saveClientNotes(e, customerId) {
  e.preventDefault();
  const cust = await db.customers.get(customerId);
  if (!cust) return;
  const notes = readNotesField("quickClientNotes");
  if (notes !== (cust.notes || "")) {
    await db.customers.put({ ...cust, notes, updatedAt: new Date().toISOString(), syncStatus: "pending" });
    await updateQueueStatus();
    scheduleBackgroundSync(100);
  }
  closeEditEntityModal();
  await renderClientDetail(customerId);
}

// A client's avatar. With a photo it is a button that opens the photo large (photo viewer);
// with initials only it stays a plain circle.
function clientAvatarHtml(cust, innerHtml, cls = "client-avatar-thumb lg") {
  if (!cust.photoUrl) return `<div class="${cls}">${innerHtml}</div>`;
  const name = `${cust.firstName || ""} ${cust.lastName || ""}`.trim();
  return `<button type="button" class="${cls} is-zoomable" aria-label="${escapeHtml(tx("View photo"))}: ${escapeHtml(name)}"
            onclick="event.stopPropagation(); openClientPhoto('${cust.id}')">${innerHtml}</button>`;
}

async function openClientPhoto(customerId) {
  const cust = await db.customers.get(customerId);
  if (cust?.photoUrl) openPhotoViewer(cust.photoUrl, `${cust.firstName || ""} ${cust.lastName || ""}`.trim());
}

// Pinch to zoom a picture (measurement cards): two fingers to zoom, one finger to move around
// once zoomed, optional double-tap, Ctrl+wheel / trackpad pinch, and mouse drag.
// The app does this itself instead of relying on the browser's page zoom: over a pop-up the page
// is locked (blockPageScrollUnderPopup cancels its gestures), so a native pinch never got through.
//   opts.surface  element that listens for touches (default: the picture)
//   opts.bounds() rectangle the zoomed picture must keep covering (default: the picture's frame)
//   opts.enabled() return false to ignore gestures for now
//   opts.doubleTap double-tap (or double-click) zooms in at that spot / back out
//   opts.wheel    plain mouse wheel zooms too (otherwise only Ctrl+wheel and trackpad pinch)
// Returns { reset, isZoomed, justGestured } (justGestured: true right after a pinch or drag, so a
// click that ends a gesture can be ignored).
function enablePinchZoom(img, opts = {}) {
  if (!img) return null;
  if (img._pinchZoom) return img._pinchZoom;
  const MAX = opts.max || 6;
  const DOUBLE_TAP_SCALE = 2.5;
  const surface = opts.surface || img;
  const on = () => !opts.enabled || opts.enabled();
  let s = 1, tx = 0, ty = 0;
  let pinch = null, pan = null, lastTap = null, movedAt = 0, seqMoved = false, tapStart = null;

  const apply = () => {
    const zoomed = s > 1.01;
    img.style.transform = zoomed || tx || ty ? `translate(${tx}px, ${ty}px) scale(${s})` : "";
    img.classList.toggle("is-zoomed", zoomed);
    img.parentElement?.classList.toggle("has-zoomed-img", zoomed);
  };
  // The picture's box without our transform, in screen pixels (transform-origin is 0 0)
  const base = () => {
    const r = img.getBoundingClientRect();
    return { left: r.left - tx, top: r.top - ty, w: r.width / s, h: r.height / s };
  };
  const boundsRect = () => (opts.bounds ? opts.bounds() : (img.parentElement || img).getBoundingClientRect());
  function clamp(b) {
    const B = boundsRect();
    const fit = (t, start, size, bStart, bEnd) => {
      const scaled = size * s;
      if (scaled <= bEnd - bStart) return (size - scaled) / 2;              // smaller than the frame: keep it centred
      return Math.min(bStart - start, Math.max(bEnd - start - scaled, t));  // never pull an edge inside the frame
    };
    tx = fit(tx, b.left, b.w, B.left, B.right);
    ty = fit(ty, b.top, b.h, B.top, B.bottom);
  }
  // Zoom to newS keeping the point (fx, fy) under the same spot of the picture
  function zoomTo(newS, fx, fy, b = base()) {
    const ux = (fx - b.left - tx) / s, uy = (fy - b.top - ty) / s;
    s = Math.min(MAX, Math.max(1, newS));
    tx = fx - b.left - ux * s;
    ty = fy - b.top - uy * s;
    clamp(b);
    apply();
  }
  const dist = (a, c) => Math.hypot(a.clientX - c.clientX, a.clientY - c.clientY);
  const mid = (a, c) => ({ x: (a.clientX + c.clientX) / 2, y: (a.clientY + c.clientY) / 2 });
  const startPinch = (touches) => {
    const [a, c] = touches;
    const b = base(), m = mid(a, c);
    pinch = { b, d0: dist(a, c) || 1, s0: s, ux: (m.x - b.left - tx) / s, uy: (m.y - b.top - ty) / s };
    pan = null;
  };
  const startPan = (t) => { pan = { x: t.clientX, y: t.clientY, tx, ty, b: base() }; };

  surface.addEventListener("touchstart", (e) => {
    if (!on()) return;
    if (e.touches.length === 1) {
      seqMoved = false;
      const t = e.touches[0];
      tapStart = { x: t.clientX, y: t.clientY, onImg: img.contains(e.target) };
      if (s > 1.01) startPan(t);
    }
    if (e.touches.length === 2) {
      startPinch(e.touches);
      seqMoved = true;
      e.preventDefault(); // no native page zoom
    }
  }, { passive: false });

  surface.addEventListener("touchmove", (e) => {
    if (!on()) return;
    if (pinch && e.touches.length >= 2) {
      const [a, c] = e.touches, m = mid(a, c);
      s = Math.min(MAX, Math.max(1, pinch.s0 * dist(a, c) / pinch.d0));
      tx = m.x - pinch.b.left - pinch.ux * s;
      ty = m.y - pinch.b.top - pinch.uy * s;
      clamp(pinch.b);
      apply();
      movedAt = Date.now();
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
    } else if (pan && e.touches.length === 1) {
      const t = e.touches[0];
      if (Math.abs(t.clientX - pan.x) + Math.abs(t.clientY - pan.y) > 4) { seqMoved = true; movedAt = Date.now(); }
      tx = pan.tx + t.clientX - pan.x;
      ty = pan.ty + t.clientY - pan.y;
      clamp(pan.b);
      apply();
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
    } else if (tapStart && e.touches.length === 1) {
      const t = e.touches[0];
      if (Math.abs(t.clientX - tapStart.x) + Math.abs(t.clientY - tapStart.y) > 10) seqMoved = true;
    }
  }, { passive: false });

  const endTouch = (e) => {
    if (!on()) { pinch = pan = null; return; }
    if (e.touches.length === 1) {
      // One finger lifted from a pinch: keep moving with the other one
      pinch = null;
      if (s > 1.01) startPan(e.touches[0]); else pan = null;
      return;
    }
    if (e.touches.length > 0) return;
    const wasGesture = seqMoved;
    pinch = pan = null;
    if (wasGesture) {
      movedAt = Date.now();
      if (e.cancelable) e.preventDefault(); // the end of a pinch/drag is not a tap
      return;
    }
    if (!opts.doubleTap || !tapStart?.onImg || e.type !== "touchend") return;
    const now = Date.now();
    const t = e.changedTouches[0];
    if (lastTap && now - lastTap.at < 320 && Math.abs(t.clientX - lastTap.x) + Math.abs(t.clientY - lastTap.y) < 30) {
      lastTap = null;
      if (s > 1.01) zoomTo(1, t.clientX, t.clientY); else zoomTo(DOUBLE_TAP_SCALE, t.clientX, t.clientY);
      movedAt = now;
      if (e.cancelable) e.preventDefault(); // no click, no browser double-tap zoom
    } else {
      lastTap = { at: now, x: t.clientX, y: t.clientY };
    }
  };
  surface.addEventListener("touchend", endTouch, { passive: false });
  surface.addEventListener("touchcancel", endTouch, { passive: false });
  // iPhone/iPad Safari: its own pinch gesture would zoom the whole page
  surface.addEventListener("gesturestart", (e) => { if (on()) e.preventDefault(); });

  surface.addEventListener("wheel", (e) => {
    if (!on() || (!e.ctrlKey && !opts.wheel)) return;
    e.preventDefault();
    zoomTo(s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), e.clientX, e.clientY);
  }, { passive: false });

  // Mouse: drag to move a zoomed picture, double-click to zoom
  img.addEventListener("pointerdown", (e) => {
    if (!on() || e.pointerType !== "mouse" || e.button !== 0 || s <= 1.01) return;
    e.preventDefault();
    const start = { x: e.clientX, y: e.clientY, tx, ty, b: base() };
    const move = (ev) => {
      if (Math.abs(ev.clientX - start.x) + Math.abs(ev.clientY - start.y) > 3) movedAt = Date.now();
      tx = start.tx + ev.clientX - start.x;
      ty = start.ty + ev.clientY - start.y;
      clamp(start.b);
      apply();
    };
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  });
  img.addEventListener("dblclick", (e) => {
    if (!on() || !opts.doubleTap) return;
    e.preventDefault();
    zoomTo(s > 1.01 ? 1 : DOUBLE_TAP_SCALE, e.clientX, e.clientY);
    movedAt = Date.now();
  });
  img.addEventListener("dragstart", (e) => e.preventDefault());

  const api = {
    reset() { s = 1; tx = 0; ty = 0; pinch = pan = lastTap = null; apply(); },
    isZoomed: () => s > 1.01,
    justGestured: () => Date.now() - movedAt < 400
  };
  // Rotating the device changes the layout: start again from the whole picture. A picture that was
  // removed (the preview is redrawn often) drops its listener.
  const onResize = () => { if (!img.isConnected) window.removeEventListener("resize", onResize); else api.reset(); };
  window.addEventListener("resize", onResize);
  img._pinchZoom = api;
  return api;
}
window.enablePinchZoom = enablePinchZoom;

// Full-screen photo viewer. Sits above pop-ups, so it also works from the edit pop-up.
// Closes on the ✕, a tap anywhere, Escape, or the phone's back button.
let photoViewerOpen = false;
let photoViewerSwallowPop = false; // our own history.back() on close shouldn't re-route the app
// opts.card: a measurement card — fitted to the screen; pinch, double-tap or Ctrl+wheel to zoom
// and drag to move around. Tapping the card itself doesn't close it, only ✕, a tap outside it,
// Escape or Back.
function openPhotoViewer(src, caption = "", opts = {}) {
  if (!src) return;
  let viewer = document.getElementById("photoViewer");
  if (!viewer) {
    viewer = document.createElement("div");
    viewer.id = "photoViewer";
    viewer.className = "photo-viewer";
    viewer.setAttribute("role", "dialog");
    viewer.setAttribute("aria-modal", "true");
    viewer.innerHTML = `
      <button type="button" class="photo-viewer-close" aria-label="${escapeHtml(t("btnClose"))}">✕</button>
      <figure class="photo-viewer-figure">
        <img class="photo-viewer-img" alt="" />
        <figcaption class="photo-viewer-caption"></figcaption>
      </figure>`;
    const viewerImg = viewer.querySelector(".photo-viewer-img");
    // Every picture here can be pinched, double-tapped or Ctrl+wheeled to zoom, and dragged once
    // zoomed (client photos too, not only measurement cards). Gestures anywhere on the dark
    // backdrop zoom it, so fingers don't have to be on the picture.
    viewer._zoom = enablePinchZoom(viewerImg, {
      surface: viewer,
      bounds: () => ({ left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight }),
      doubleTap: true,
      wheel: true
    });
    viewer.addEventListener("click", (e) => {
      if (viewer._zoom?.justGestured()) return;             // the end of a pinch/drag, not a tap
      if (e.target.closest(".photo-viewer-img")) {
        // A card stays open when tapped; a photo closes on a tap, unless it is zoomed in
        if (viewer.classList.contains("is-card") || viewer._zoom?.isZoomed()) return;
      }
      closePhotoViewer();
    });
    document.body.appendChild(viewer);
  }
  viewer.classList.toggle("is-card", Boolean(opts.card));
  viewer._zoom?.reset();
  viewer.scrollTop = 0;
  viewer.querySelector(".photo-viewer-img").src = src;
  viewer.querySelector(".photo-viewer-img").alt = caption;
  viewer.querySelector(".photo-viewer-caption").textContent = caption;
  viewer.setAttribute("aria-label", caption || tx("Profile photo"));
  photoViewerOpen = true;
  holdBrowserScroll();
  history.pushState({ ...(history.state || {}), photoViewer: true }, "", location.hash || "#");
  requestAnimationFrame(() => viewer.classList.add("open"));
  viewer.querySelector(".photo-viewer-close").focus({ preventScroll: true });
}

function closePhotoViewer(fromPopstate = false) {
  const viewer = document.getElementById("photoViewer");
  if (!viewer || !photoViewerOpen) return;
  photoViewerOpen = false;
  viewer.classList.remove("open");
  setTimeout(() => { if (!photoViewerOpen) viewer._zoom?.reset(); }, 300); // after the fade-out
  if (!fromPopstate && history.state?.photoViewer) { photoViewerSwallowPop = true; history.back(); }
}

// Escape closes only the viewer (not the pop-up underneath); back button closes it too.
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && photoViewerOpen) { e.stopImmediatePropagation(); closePhotoViewer(); }
}, true);
window.addEventListener("popstate", (e) => {
  if (photoViewerSwallowPop) { photoViewerSwallowPop = false; e.stopImmediatePropagation(); releaseBrowserScroll(); return; }
  if (photoViewerOpen && !e.state?.photoViewer) { e.stopImmediatePropagation(); closePhotoViewer(true); releaseBrowserScroll(); }
}, true);

// Add-client and edit pop-up photo previews: tap the photo to see it large
// (on the Add-client card an empty circle opens the file picker instead).
function openPhotoFromPreview(imgId, inputId) {
  const img = document.getElementById(imgId);
  const inModal = imgId.startsWith("modal");
  const name = [document.getElementById(inModal ? "modalEditFirstName" : "firstName")?.value,
                document.getElementById(inModal ? "modalEditLastName" : "lastName")?.value].filter(Boolean).join(" ");
  if (img && img.style.display !== "none" && img.getAttribute("src")) openPhotoViewer(img.src, name);
  else if (inputId) document.getElementById(inputId)?.click();
}

// Tapping anywhere on the client card opens the full profile — except on its own buttons
// (Share measurement link, Edit details, Delete client), which keep their actions.
function handleClientHeroClick(e, customerId) {
  if (e.target.closest("button, a, input, select, textarea")) return;
  if (window.getSelection && String(window.getSelection()).length > 0) return; // selecting text, e.g. to copy a phone number
  openClientProfileView(customerId);
}

// Keyboard support for the clickable header / garment cards (Enter or Space on the card itself).
function activateOnKey(e, fn) {
  if (e.target !== e.currentTarget) return;
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); }
}

// ---------------- Garment order (client profile) ----------------
// A–Z by the garment's name (custom sheets by their title), or Recent (last updated first).
// The choice is remembered on this device.
const GARMENT_SORT_KEY = "fitfolio_garment_sort";
function garmentSortMode() {
  try { return localStorage.getItem(GARMENT_SORT_KEY) === "recent" ? "recent" : "az"; } catch { return "az"; }
}
function garmentDisplayName(m) {
  const isCustom = Boolean(m.isCustomRecord || m.garmentType === "Custom");
  return isCustom ? (m.customTitle || garmentName("Custom")) : garmentName(m.garmentType);
}
function sortGarmentsForDisplay(list) {
  const when = (m) => new Date(m.updatedAt || m.createdAt || 0).getTime();
  const copy = [...list];
  if (garmentSortMode() === "recent") return copy.sort((a, b) => when(b) - when(a));
  const lang = currentLang === "te" ? "te" : "en";
  return copy.sort((a, b) =>
    garmentDisplayName(a).localeCompare(garmentDisplayName(b), lang, { sensitivity: "base", numeric: true }) || when(b) - when(a));
}
function garmentSortToggleHtml(customerId) {
  const mode = garmentSortMode();
  const btn = (value, label) => `<button type="button" class="garment-sort-btn${mode === value ? " active" : ""}" aria-pressed="${mode === value}"
      onclick="setGarmentSort('${value}', '${customerId}')">${escapeHtml(label)}</button>`;
  return `<span class="garment-sort" role="group" aria-label="${escapeHtml(tx("Sort garments"))}">${btn("az", tx("A–Z"))}${btn("recent", tx("Recent"))}</span>`;
}
function setGarmentSort(mode, customerId) {
  try { localStorage.setItem(GARMENT_SORT_KEY, mode === "recent" ? "recent" : "az"); } catch { /* storage blocked */ }
  if (!customerId) return;
  const chosen = mode === "recent" ? "recent" : "az";
  // Just move the garment tiles into the new order. Redrawing the whole client page made it
  // bounce: its height changed for a moment (the request cards are added back afterwards).
  document.querySelectorAll(".garment-sort-btn").forEach(b => {
    const on = b.getAttribute("onclick")?.includes(`'${chosen}'`);
    b.classList.toggle("active", Boolean(on));
    b.setAttribute("aria-pressed", String(Boolean(on)));
  });
  const pane = document.getElementById("clientDetailPane");
  const grid = pane?.querySelector(".gtile-grid");
  if (!grid || pane.dataset.customerId !== customerId) {
    if (typeof renderClientDetail === "function") renderClientDetail(customerId);
    return;
  }
  Promise.resolve(getAllRecordsForCustomer(customerId)).then(records => {
    const tiles = new Map([...grid.querySelectorAll(".gtile[data-mid]")].map(el => [el.dataset.mid, el]));
    const ordered = sortGarmentsForDisplay(records).map(m => tiles.get(String(m.id))).filter(Boolean);
    if (ordered.length !== tiles.size) { renderClientDetail(customerId); return; }   // out of date: draw it fresh
    const y = window.scrollY;
    ordered.forEach(el => grid.appendChild(el));    // moving keeps each tile as it is: same height, no flicker
    if (Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y, behavior: "instant" });
    document.querySelector(`.garment-sort-btn[onclick*="'${chosen}'"]`)?.focus({ preventScroll: true });
  });
}

// Pop-up: all of a client's family members at a glance (tap the Family members section on the
// client page). Each person shows relation, nickname, phone and garments; tapping one opens
// their full profile, and Back comes back here.
async function openFamilyOverview(customerId) {
  const cust = await db.customers.get(customerId);
  if (!cust || cust.deletedAt) return;
  const relatives = await getLinkedRelativesForCustomer(customerId);
  const name = `${cust.firstName || ""} ${cust.lastName || ""}`.trim();
  const rows = await Promise.all(relatives.map(async (r) => {
    const c = r.customer;
    const garments = (await getAllRecordsForCustomer(c.id)).length;
    const fullName = `${c.firstName || ""} ${c.lastName || ""}`.trim();
    return `<li><button type="button" class="family-overview-row" onclick="openClientProfileView('${c.id}', null, () => openFamilyOverview('${customerId}'))">
        <span class="fm-avatar" aria-hidden="true">${c.photoUrl ? `<img src="${c.photoUrl}" alt="" />` : escapeHtml(getClientInitials(c))}</span>
        <span class="fm-text">
          <span class="fm-name">${escapeHtml(fullName)}</span>
          <span class="fm-meta">
            <span class="fm-rel">${escapeHtml(r.relation)}</span>
            ${c.preferredName ? `<span class="fm-nick">${escapeHtml(c.preferredName)}</span>` : ""}
          </span>
          <span class="family-overview-details">
            ${c.phone ? `<span class="fm-phone tabular-nums">${CLIENT_ICON.phone}${escapeHtml(c.phone)}</span>` : ""}
            <span class="family-overview-garments tabular-nums">${garments} ${escapeHtml(t(garments === 1 ? "statGarmentOne" : "statGarmentMany"))}</span>
          </span>
        </span>
        <span class="profile-view-relative-go" aria-hidden="true">›</span>
      </button></li>`;
  }));
  openEditEntityModal({
    badgeText: t("linkedMembersTitle"),
    title: name,
    subtitle: relatives.length === 1 ? tx("1 family member") : tx("{n} family members").replace("{n}", relatives.length),
    bodyHtml: `
      ${relatives.length
        ? `<ul class="family-overview-list">${rows.join("")}</ul>`
        : `<p style="color:var(--muted);">${escapeHtml(t("noLinkedMembers"))}</p>`}
      <div class="modal-actions" style="margin-top:16px;">
        <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(t("btnClose"))}</button>
        <button type="button" class="btn-couture" style="padding:11px 22px; font-size:0.86rem;" onclick="closeEditEntityModal(); openAddFamilyChooser('${customerId}')">${escapeHtml(t("btnAddFamilyShort"))}</button>
      </div>`
  });
}

// Pop-up: one client's full profile (read-only, with Edit).
// fromProfileId: opened from another client's profile (a linked relative) — Close goes back there.
// onBack: optional, what Back/Close returns to (e.g. the Family members pop-up).
async function openClientProfileView(customerId, fromProfileId = null, onBack = null) {
  const cust = await db.customers.get(customerId);
  if (!cust || cust.deletedAt) return;
  const records = sortGarmentsForDisplay(await getAllRecordsForCustomer(customerId)); // same order as the client page
  const relatives = await getLinkedRelativesForCustomer(customerId);
  const name = `${cust.firstName || ""} ${cust.lastName || ""}`.trim();
  const age = ageFromBirthYear(cust.birthYear);
  const demographics = [genderLabel(cust.gender), age !== "" ? t("ageYears", { n: age }) : ""].filter(Boolean).join(" · ");
  const avatar = cust.photoUrl
    ? `<img src="${cust.photoUrl}" alt="" />`
    : escapeHtml(getClientInitials(cust));

  openEditEntityModal({
    badgeText: t("clientProfileBadge"),
    title: name,
    titleClass: "is-client-name",
    subtitle: cust.preferredName ? `${t("preferredLabel")}: ${cust.preferredName}` : "",
    bodyHtml: `
      <div class="profile-view">
        <div class="profile-view-head">
          ${clientAvatarHtml(cust, avatar, "profile-view-avatar")}
          <div class="profile-view-info">
            ${demographics ? `<div class="detail-demographics">${escapeHtml(demographics)}</div>` : ""}
            ${clientContactListHtml(cust)}
          </div>
        </div>

        ${cust.notes ? `
        <section class="profile-view-section">
          <h4>${escapeHtml(t("lblClientNotes"))}</h4>
          <p class="client-notes-text profile-notes-text">${escapeHtml(cust.notes)}</p>
        </section>` : ""}

        <section class="profile-view-section">
          <h4>${escapeHtml(t("garmentsHeading"))}</h4>
          ${records.length === 0
            ? `<p class="profile-view-empty">${escapeHtml(t("noGarmentsYet"))}</p>`
            : `<div class="profile-view-garments">
                ${records.map(m => {
                  const isCustom = Boolean(m.isCustomRecord || m.garmentType === "Custom");
                  const title = isCustom ? `${garmentName("Custom")}${m.customTitle ? ` — ${m.customTitle}` : ""}` : garmentName(m.garmentType);
                  const n = orderedMeasurementEntries(m).length;
                  return `<button type="button" class="profile-view-garment" onclick="openGarmentView('${m.id}', ${isCustom}, '${cust.id}')">
                    <strong>${escapeHtml(title)}</strong>
                    <span>${escapeHtml(measuredCountText(measuredCounts(m)))}</span>
                    <span>${escapeHtml(formatDateTime(m.updatedAt || m.createdAt))}</span>
                  </button>`;
                }).join("")}
              </div>`}
        </section>

        ${relatives.length ? `
        <section class="profile-view-section">
          <h4>${escapeHtml(t("linkedMembersTitle"))}</h4>
          <ul class="profile-view-family">
            ${relatives.map(r => `<li><button type="button" class="profile-view-relative" onclick="openClientProfileView('${r.customer.id}', '${cust.id}')">
              <span class="linked-rel-pill">${escapeHtml(r.relation)}</span>
              <span>${escapeHtml(`${r.customer.firstName || ""} ${r.customer.lastName || ""}`.trim())}</span>
              <span class="profile-view-relative-go" aria-hidden="true">›</span>
            </button></li>`).join("")}
          </ul>
        </section>` : ""}

        <p class="profile-view-meta tabular-nums">
          ${escapeHtml(t("clientSinceLabel"))}: ${escapeHtml(formatDateTime(cust.createdAt))} ·
          ${escapeHtml(t("profileLastEditedLabel"))}: ${escapeHtml(formatDateTime(cust.updatedAt))}
        </p>

        <div class="modal-actions profile-view-actions">
          <button type="button" class="detail-delete-btn" onclick="deleteClientFromProfileView('${cust.id}')">${escapeHtml(t("deleteCustomer"))}</button>
          <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(onBack ? tx("← Back") : fromProfileId ? `← ${t("btnBackToProfile")}` : t("btnClose"))}</button>
          ${cust.id !== window.currentSelectedCustomerId ? `<button type="button" class="icon-btn" onclick="openClientFromProfileView('${cust.id}')">${escapeHtml(t("btnOpenClient"))}</button>` : ""}
          <button type="button" class="icon-btn" onclick="downloadClientProfilePdf('${cust.id}', this)">${escapeHtml(t("btnDownloadProfile"))}</button>
          <button type="button" class="btn-couture" style="padding:11px 22px; font-size:0.86rem;" onclick="editClientFromProfileView('${cust.id}', ${fromProfileId ? `'${fromProfileId}'` : "null"})">${escapeHtml(t("editProfile"))}</button>
        </div>
      </div>`
  });
  if (onBack) setEditModalBack(onBack);
  else if (fromProfileId) setEditModalBack(() => openClientProfileView(fromProfileId));
}

// "Open client" from a relative's pop-up: close it and select that client in the list.
async function openClientFromProfileView(customerId) {
  closeEditEntityModal();
  await jumpToCustomer(customerId);
}

async function editClientFromProfileView(customerId, fromProfileId = null) {
  await startEditClientProfile(customerId);
  setEditModalBack(() => openClientProfileView(customerId, fromProfileId));
}

// Delete from the profile pop-up: same confirmation as everywhere; close the pop-up if deleted.
async function deleteClientFromProfileView(customerId) {
  await deleteCustomer(customerId);
  const after = await db.customers.get(customerId);
  if (!after || after.deletedAt) closeEditEntityModal();
}

// Pop-up: one garment's measurements, large and easy to read (read-only, with Edit).
async function openGarmentView(measurementId, isCustom = false, fromProfileId = null) {
  let rec = isCustom ? await db.customMeasurements.get(measurementId) : await db.measurements.get(measurementId);
  if (!rec && !isCustom) { rec = await db.customMeasurements.get(measurementId); isCustom = Boolean(rec); }
  if (!rec) return;
  const cust = await db.customers.get(rec.customerId);
  const name = cust ? `${cust.firstName || ""} ${cust.lastName || ""}`.trim() : "";
  const m = isCustom
    ? { garmentType: "Custom", values: parseMeasurementMap(rec.fields || rec.values), unit: rec.unit, notes: rec.notes, customTitle: rec.title }
    : { ...rec, values: parseMeasurementMap(rec.values) };
  const garmentLabel = isCustom ? (rec.title || garmentName("Custom")) : garmentName(rec.garmentType);
  const entries = orderedMeasurementEntries(m);
  const unit = rec.unit || "in";
  const counts = measuredCounts({ ...m, isCustomRecord: isCustom }, entries);

  openEditEntityModal({
    badgeText: garmentLabel,
    title: t("viewingGarmentTitle", { garment: garmentLabel, name }),
    subtitle: `${t("lastEditedLabel")}: ${formatDateTime(rec.updatedAt || rec.createdAt)}`,
    bodyHtml: `
      <div class="garment-view">
        <div class="garment-card-meta tabular-nums" style="margin-bottom:12px;">
          <span class="garment-pill">${escapeHtml(measuredCountText(counts))}</span>
          <span class="garment-pill">${escapeHtml(unit)}</span>
        </div>
        ${entries.length === 0
          ? `<p class="profile-view-empty">${escapeHtml(t("noMeasurementValues"))}</p>`
          : `<dl class="measure-list is-large">
              ${entries.map(([k, v]) => `<div class="measure-row"><dt>${escapeHtml(fieldLabel(k))}</dt><dd class="tabular-nums">${escapeHtml(typeof v === "number" ? `${v} ${unit}` : String(v))}</dd></div>`).join("")}
            </dl>`}
        ${rec.notes ? `<div class="record-notes"><span>${escapeHtml(t("recordNotesLabel"))}</span>${escapeHtml(rec.notes)}</div>` : ""}
        <div class="modal-actions garment-view-actions" style="margin-top:18px;">
          <button type="button" class="garment-trash-btn" onclick="trashGarmentRecord('${rec.id}', ${isCustom})">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/></svg>
            ${escapeHtml(t("btnTrashGarment"))}</button>
          <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(fromProfileId ? `← ${t("btnBackToProfile")}` : t("btnClose"))}</button>
          ${!isCustom && entries.length && window.garmentHasDiagram?.(rec.garmentType) ? `<button type="button" class="icon-btn placard-open-btn" onclick="openGarmentDiagram('${rec.id}', () => openGarmentView('${rec.id}', false, ${fromProfileId ? `'${fromProfileId}'` : "null"}))">
            ${DIAGRAM_ICON.replace('width="15" height="15"', 'width="16" height="16"')}
            ${escapeHtml(t("btnViewDiagram"))}</button>` : ""}
          ${entries.length ? `<button type="button" class="icon-btn placard-open-btn" onclick="openPlacard('${rec.id}', ${isCustom}, ${fromProfileId ? `'${fromProfileId}'` : "null"})">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v13"/></svg>
            ${escapeHtml(t("btnShareCard"))}</button>` : ""}
          <button type="button" class="btn-couture" style="padding:11px 22px; font-size:0.86rem;"
                  onclick="editGarmentFromView('${rec.id}', ${isCustom}, ${fromProfileId ? `'${fromProfileId}'` : "null"})">${escapeHtml(t("editRecord"))}</button>
        </div>
      </div>`
  });
  if (fromProfileId) setEditModalBack(() => openClientProfileView(fromProfileId));
}

// The "Notes" badge on a garment tile: open the garment with its notes in view
async function openGarmentNotes(recordId, isCustom) {
  await openGarmentView(recordId, isCustom);
  const notes = document.querySelector("#editEntityModalBody .record-notes");
  if (!notes) return;
  notes.scrollIntoView({ behavior: "smooth", block: "center" });
  notes.classList.remove("is-flash"); void notes.offsetWidth; notes.classList.add("is-flash");
}

// Move one garment's measurements to the trash (recoverable: the record is only marked deleted,
// syncs to every device, and the cloud keeps it). An Undo notice appears for a few seconds.
async function trashGarmentRecord(recordId, isCustom) {
  const table = isCustom ? db.customMeasurements : db.measurements;
  const rec = await table.get(recordId);
  if (!rec) return;
  const cust = await db.customers.get(rec.customerId);
  const name = cust ? `${cust.firstName || ""} ${cust.lastName || ""}`.trim() : "";
  const garment = isCustom ? (rec.title || garmentName("Custom")) : garmentName(rec.garmentType);
  const ok = await showDialog({
    title: t("trashGarmentTitle", { garment }),
    bodyHtml: `<p>${escapeHtml(t("trashGarmentBody", { name }))}</p>`,
    badgeType: "warn",
    buttons: [
      { label: t("btnTrashGarment"), value: true, primary: true },
      { label: t("btnNoCancel"), value: false, primary: false }
    ]
  });
  if (!ok) return;
  const setDeleted = async (deletedAt) => {
    const cur = await table.get(recordId);
    if (!cur) return;
    await table.put({ ...cur, deletedAt, updatedAt: new Date().toISOString(), syncStatus: "pending" });
    await updateQueueStatus();
    scheduleBackgroundSync(100);
    if (document.getElementById("archiveView")?.classList.contains("active")) await renderClientDetail(rec.customerId);
  };
  closeEditEntityModal();
  await setDeleted(new Date().toISOString());
  showUndoToast(t("trashedToast", { garment }), async () => {
    await setDeleted(null);
    showUndoToast(t("restoredToast", { garment }));
  });
}

// Small notice at the bottom of the screen, optionally with an Undo button.
let undoToastTimer = null;
function showUndoToast(message, onUndo = null, ms = 7000) {
  let toast = document.getElementById("undoToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "undoToast";
    toast.className = "undo-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span>${escapeHtml(message)}</span>${onUndo ? `<button type="button" class="undo-toast-btn">${escapeHtml(t("btnUndo"))}</button>` : ""}`;
  const hide = () => toast.classList.remove("show");
  if (onUndo) toast.querySelector(".undo-toast-btn").addEventListener("click", () => { clearTimeout(undoToastTimer); hide(); onUndo(); }, { once: true });
  requestAnimationFrame(() => toast.classList.add("show"));
  clearTimeout(undoToastTimer);
  undoToastTimer = setTimeout(hide, onUndo ? ms : 3000);
}

// Edit from the garment pop-up: Cancel comes back to the garment view (and from there to the profile).
async function editGarmentFromView(measurementId, isCustom, fromProfileId) {
  await startEditMeasurement(measurementId, isCustom);
  setEditModalBack(() => openGarmentView(measurementId, isCustom, fromProfileId));
}

// Redraw a part of the page without flicker or the page jumping:
//  - nothing changed → the page is left alone;
//  - otherwise the new content goes in, but photos already on screen are kept (same picture →
//    same, already decoded <img>). New <img> elements have no height until decoded, so the part
//    briefly shrank: the photos blinked and the browser pulled the page up.
// The content as drawn, leaving out what other features add afterwards (marked data-injected,
// e.g. the measurement-link button and pending-request cards), which stay when nothing changed.
function drawnContent(el) {
  const copy = el.cloneNode(true);
  copy.querySelectorAll("[data-injected]").forEach(n => n.remove());
  copy.querySelectorAll("[data-remote-hooked]").forEach(n => n.removeAttribute("data-remote-hooked"));
  return copy.innerHTML;
}
function replaceContentSmoothly(el, html, force = false) {
  if (!el) return false;
  // Skip only if the same content was drawn AND nothing has changed it since (inline editors etc.).
  // force: redraw anyway, e.g. so the added pending-request cards are fetched again.
  if (!force && el._renderedHtml === html && drawnContent(el) === el._renderedDom) return false;
  const keep = new Map();
  el.querySelectorAll("img").forEach(img => {
    const src = img.getAttribute("src");
    if (!src) return;
    if (!keep.has(src)) keep.set(src, []);
    keep.get(src).push(img);
  });
  el.innerHTML = html;
  el._renderedHtml = html;
  if (keep.size) {
    el.querySelectorAll("img").forEach(fresh => {
      const old = keep.get(fresh.getAttribute("src"))?.shift();
      if (!old) return;
      [...old.attributes].forEach(a => old.removeAttribute(a.name));
      [...fresh.attributes].forEach(a => old.setAttribute(a.name, a.value));
      fresh.replaceWith(old);
    });
  }
  el._renderedDom = drawnContent(el);
  return true;
}

async function renderClientDetail(customerId, { force = false } = {}) {
  const pane = document.getElementById("clientDetailPane");
  const switchedClient = pane.dataset.customerId !== customerId;
  pane.dataset.customerId = customerId;
  window.currentSelectedCustomerId = customerId;
  const cust = await db.customers.get(customerId);
  if (!cust || cust.deletedAt) {
    replaceContentSmoothly(pane, `<p style="color:var(--muted);">${escapeHtml(t("noClientSelected"))}</p>`);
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
    <div class="linked-members-section${linkedRelatives.length ? " is-clickable" : ""}"
         ${linkedRelatives.length ? `role="button" tabindex="0" aria-label="${escapeHtml(tx("See all family members"))}"
         onclick="if (!event.target.closest('button, .linked-member-card')) openFamilyOverview('${cust.id}')"
         onkeydown="if (event.target === this) activateOnKey(event, () => openFamilyOverview('${cust.id}'))"` : ""}>
      <div class="linked-members-head">
        <h4>${escapeHtml(t("linkedMembersTitle"))}</h4>
        <button type="button" class="icon-btn" style="padding:7px 14px; font-size:0.82rem;" onclick="openAddFamilyChooser('${cust.id}')">
          ${escapeHtml(t("btnAddFamilyShort"))}
        </button>
      </div>
      ${linkedRelatives.length === 0
        ? `<p style="color:var(--muted); font-size:0.86rem;">${escapeHtml(t("noLinkedMembers"))}</p>`
        : `<div class="linked-member-grid">
            ${linkedRelatives.map(item => {
              const relCust = item.customer;
              const relFullName = `${relCust.firstName} ${relCust.lastName}`;
              return `
                <div class="linked-member-card fm-card is-clickable" role="button" tabindex="0"
                     aria-label="${escapeHtml(t("viewProfileAria", { name: relFullName }))}"
                     onclick="if (!event.target.closest('button')) openClientProfileView('${relCust.id}')"
                     onkeydown="activateOnKey(event, () => openClientProfileView('${relCust.id}'))">
                  <span class="fm-avatar" aria-hidden="true">${relCust.photoUrl ? `<img src="${relCust.photoUrl}" alt="" />` : escapeHtml(getClientInitials(relCust))}</span>
                  <span class="fm-text">
                    <span class="fm-name">${escapeHtml(relFullName)}</span>
                    <span class="fm-meta">
                      <span class="fm-rel">${escapeHtml(item.relation)}</span>
                      ${relCust.preferredName ? `<span class="fm-nick">${escapeHtml(relCust.preferredName)}</span>` : ""}
                    </span>
                    ${relCust.phone ? `<span class="fm-phone tabular-nums">${CLIENT_ICON.phone}${escapeHtml(relCust.phone)}</span>` : ""}
                  </span>
                  <button type="button" class="fm-unlink"
                          title="${escapeHtml(t("btnUnlink"))}"
                          onclick="removeCustomerLink('${item.linkId}', '${cust.id}', '${escapeJsSingle(relFullName)}')">${escapeHtml(t("btnUnlink"))}</button>
                </div>
              `;
            }).join("")}
          </div>`
      }
    </div>
  `;


  const savedGarments = new Set(measurements.filter(m => !m.isCustomRecord && m.garmentType !== "Custom").map(m => m.garmentType));
  const lastUpdated = measurements.length ? measurements[0].updatedAt || measurements[0].createdAt : null;

  // Saved garments as tiles (2–3 per row): garment icon, name, unit, notes, how complete, when.
  // Tapping a tile opens the measurements; the ✎ button opens them straight in edit mode.
  const measurementsHtml = measurements.length === 0
    ? `<div class="detail-empty">${escapeHtml(t("noFittingsForClient"))}</div>`
    : `<div class="gtile-grid">${sortGarmentsForDisplay(measurements).map(m => {
        const entries = orderedMeasurementEntries(m);
        const c = measuredCounts(m, entries);
        const isCustom = c.isCustom;
        const headingText = isCustom ? (m.customTitle || garmentName("Custom")) : garmentName(m.garmentType);
        const pct = c.total ? Math.round((c.n / c.total) * 100) : 100;
        const when = m.updatedAt || m.createdAt;
        const open = `openGarmentView('${m.id}', ${isCustom})`;
        return `
          <div class="gtile${pct >= 100 ? " is-complete" : ""}" data-mid="${escapeHtml(String(m.id))}" role="button" tabindex="0"
               aria-label="${escapeHtml(`${t("viewingGarmentTitle", { garment: headingText, name: clientFullName })} · ${measuredCountText(c)}`)}"
               title="${escapeHtml(`${measuredCountText(c)} · ${formatDateTime(when)}`)}"
               onclick="if (!event.target.closest('button')) ${open}"
               onkeydown="activateOnKey(event, () => ${open})">
            <span class="gtile-top">
              <span class="gtile-icon" aria-hidden="true">${garmentIconSvg(isCustom ? "Custom" : m.garmentType)}</span>
              <span class="gtile-ring" style="--p:${Math.min(100, pct)}" aria-hidden="true">
                <span class="tabular-nums">${pct >= 100 ? "✓" : (isCustom ? c.n : `${c.n}/${c.total}`)}</span>
              </span>
            </span>
            <span class="gtile-name">${escapeHtml(headingText)}</span>
            <span class="gtile-meta">
              <span>${escapeHtml(unitWord(m.unit))}</span>
              ${m.notes ? `<button type="button" class="gtile-notes" title="${escapeHtml(t("recordNotesLabel"))}" aria-label="${escapeHtml(`${t("recordNotesLabel")}: ${headingText}`)}"
                      onclick="event.stopPropagation(); openGarmentNotes('${m.id}', ${isCustom})">${NOTE_ICON}${escapeHtml(t("recordNotesLabel"))}</button>` : ""}
            </span>
            <span class="gtile-foot">
              <span class="gtile-date tabular-nums">${escapeHtml(formatShortDateTime(when))}</span>
              <span class="gtile-actions">
                ${!isCustom && entries.length && window.garmentHasDiagram?.(m.garmentType) ? `<button type="button" class="gtile-edit gtile-diagram" aria-label="${escapeHtml(`${t("btnViewDiagram")}: ${headingText}`)}" title="${escapeHtml(t("btnViewDiagram"))}"
                      onclick="event.stopPropagation(); openGarmentDiagram('${m.id}')">${DIAGRAM_ICON}</button>` : ""}
                <button type="button" class="gtile-edit" aria-label="${escapeHtml(`${t("editRecord")}: ${headingText}`)}" title="${escapeHtml(t("editRecord"))}"
                      onclick="event.stopPropagation(); startEditMeasurement('${m.id}', ${isCustom})">${EDIT_ICON}</button>
              </span>
            </span>
          </div>
        `;
      }).join("")}</div>`;

  // Quick-add chips only for garments this client doesn't have yet (saved ones are the rows above).
  const garmentChip = (g) => `<button type="button" class="garment-chip" onclick="startQuickAddGarment('${cust.id}', '${g}')"
              title="${escapeHtml(t("chipAddNew"))}"><span aria-hidden="true">+</span> ${escapeHtml(garmentName(g))}</button>`;
  const garmentsForClient = cust.gender === "male" ? MEN_GARMENTS
    : cust.gender === "female" ? WOMEN_GARMENTS
    : [...WOMEN_GARMENTS, ...MEN_GARMENTS];
  const unsavedGarments = [...garmentsForClient, "All"].filter(g => !savedGarments.has(g));

  // The same client redrawn: keep the measurement-link button and request cards (added by
  // remote-intake.js after drawing) where they are until their fresh data arrives, so the page
  // never gets shorter for a moment (which made it jump, e.g. when a pop-up closed).
  const carryShare = !switchedClient ? pane.querySelector(".detail-share-btn") : null;
  const carryInbox = !switchedClient ? pane.querySelector(".remote-inbox-wrap") : null;
  const redrawn = replaceContentSmoothly(pane, `
    <div class="detail-mobile-bar">
      <button type="button" class="detail-mobile-back" onclick="closeMobileClientDetail()">
        <span aria-hidden="true">‹</span> ${escapeHtml(t("backToClients"))}
      </button>
    </div>
    <div class="detail-top-bar detail-hero is-clickable" onclick="handleClientHeroClick(event, '${cust.id}')">
      <div class="detail-hero-main">
        ${clientAvatarHtml(cust, detailLgThumb)}
        <div class="detail-hero-text">
          <h3>${escapeHtml(clientFullName)}</h3>
          ${cust.preferredName ? `<span class="client-mini-pref">${escapeHtml(t("preferredLabel"))}: ${escapeHtml(cust.preferredName)}</span>` : ""}
          ${(() => {
            const bits = [genderLabel(cust.gender), ageFromBirthYear(cust.birthYear) !== "" ? t("ageYears", { n: ageFromBirthYear(cust.birthYear) }) : ""].filter(Boolean);
            return bits.length ? `<div class="detail-demographics">${escapeHtml(bits.join(" · "))}</div>` : "";
          })()}
          <div class="detail-meta-line tabular-nums">${escapeHtml(cust.phone || "")}</div>
          ${clientContactListHtml(cust)}
          <button type="button" class="detail-view-hint" onclick="openClientProfileView('${cust.id}')"
                  aria-label="${escapeHtml(t("viewProfileAria", { name: clientFullName }))}">${escapeHtml(t("viewFullProfile"))} ›</button>
        </div>
      </div>
      <div class="detail-hero-stats hero-stats tabular-nums">
        <div class="hero-stat">
          <span class="hero-stat-value">${measurements.length}</span>
          <span class="hero-stat-label">${escapeHtml(t(measurements.length === 1 ? "statGarmentOne" : "statGarmentMany"))}</span>
        </div>
        <div class="hero-stat" title="${escapeHtml(lastUpdated ? formatDateTime(lastUpdated) : "")}">
          <span class="hero-stat-value is-date">${escapeHtml(lastUpdated ? formatDateOnly(lastUpdated) : "—")}</span>
          <span class="hero-stat-label">${escapeHtml(t("statLastFitting"))}</span>
        </div>
        <div class="hero-stat" title="${escapeHtml(formatDateTime(cust.updatedAt))}">
          <span class="hero-stat-value is-date">${escapeHtml(formatDateOnly(cust.updatedAt))}</span>
          <span class="hero-stat-label">${escapeHtml(t("statUpdated"))}</span>
        </div>
      </div>
      <div class="hero-danger-row">
        <button type="button" class="detail-delete-btn" onclick="event.stopPropagation(); deleteCustomer('${cust.id}')">${escapeHtml(t("deleteCustomer"))}</button>
      </div>
      <div class="detail-actions-row">
        <button type="button" class="icon-btn" onclick="startEditClientProfile('${cust.id}')">${escapeHtml(t("editProfile"))}</button>
        <button type="button" class="icon-btn" onclick="downloadClientProfilePdf('${cust.id}', this)">${escapeHtml(t("btnDownloadProfile"))}</button>
        <button type="button" class="icon-btn needs-billing" onclick="openClientInvoices('${cust.id}')">${escapeHtml(tx("Billing"))}</button>
      </div>
    </div>

    ${linkedMembersHtml}

    ${clientNotesCardHtml(cust)}

    <section class="detail-section">
      <div class="detail-section-head">
        <h4>${escapeHtml(t("garmentsHeading"))}</h4>
        ${measurements.length > 1 ? garmentSortToggleHtml(cust.id) : ""}
        ${measurements.length ? `<button type="button" class="section-share-btn" onclick="openClientPlacards('${cust.id}')">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v13"/></svg>
          ${escapeHtml(t("btnShareCards"))}</button>` : ""}
      </div>
      ${measurementsHtml}
      <div class="garment-add-block">
        <span class="garment-add-label">${escapeHtml(t("addGarmentLabel"))}</span>
        <div class="quick-add-row">
          ${unsavedGarments.map(garmentChip).join("")}
          ${garmentChip("Custom")}
        </div>
      </div>
    </section>
  `, force);
  if (redrawn) {
    if (carryShare) pane.querySelector(".detail-actions-row")?.prepend(carryShare);
    if (carryInbox) (pane.querySelector(".linked-members-section") || pane.querySelector(".detail-top-bar"))?.after(carryInbox);
  }
  // A newly picked client is shown from the top: if the page is scrolled past the top of
  // the details, bring it back just under the sticky header. A refresh of the same client keeps its place.
  // A different client: soft crossfade of the details (not on background refreshes of the same client).
  if (switchedClient) {
    pane.classList.remove("is-switching");
    void pane.offsetWidth; // restart the animation
    pane.classList.add("is-switching");
    // Drop the class once done, so later redraws of the same client (sync) don't replay it.
    clearTimeout(pane._switchTimer);
    pane._switchTimer = setTimeout(() => pane.classList.remove("is-switching"), 500);
  }
  if (switchedClient && isPhoneLayout()) {
    pane.scrollTop = 0; // phones: the details are a full-screen view with their own scroll
  } else if (switchedClient) {
    const headerH = document.querySelector(".site-header")?.offsetHeight || 0;
    const paneTop = pane.getBoundingClientRect().top;
    if (paneTop < headerH) window.scrollTo({ top: window.scrollY + paneTop - headerH - 16, behavior: "smooth" });
  }
}

// ================= FLOATING MODAL EDITING FOR CLIENT PROFILE & MEASUREMENTS =================
// When a pop-up is opened from another pop-up (profile → garment → edit), closing it goes
// back one step instead of closing everything. Set right after opening the inner pop-up.
let editModalBack = null;
function setEditModalBack(fn) { editModalBack = typeof fn === "function" ? fn : null; }

// The phone's back button (and the browser's) works on pop-ups too: an open pop-up has one
// history entry, so Back steps back through pop-ups (diagram → garment → profile) and then
// closes the last one, instead of changing the page underneath while the pop-up stays open.
// Closing a pop-up with its own buttons removes that entry again. History changes made while
// our own removal is still in flight wait for it (history.back() is asynchronous), so a
// close-then-navigate never undoes the navigation.
// While a pop-up is open the page behind it stays exactly where it was. The page's overflow is
// never changed (Safari jumps to the top when it is hidden); scroll gestures that would reach the
// page are ignored instead. Closing a pop-up steps back one history entry; some browsers then
// scroll to the address's #section (= the top of the page), so the position from before is put
// back once that step has finished (and again a moment later, in case the browser scrolls late).
let popupLockY = null;
let restoreYAfterPop = null;

// Scroll tracer (for finding what moves the page): off unless turned on in the browser console with
//   localStorage.fitfolioTraceScroll = "1"   then reload; turn off with  delete localStorage.fitfolioTraceScroll
// Logs every page scroll with its position, and who called scrollTo / scrollIntoView / focus.
(function scrollTracer() {
  let on = false;
  try { on = localStorage.getItem("fitfolioTraceScroll") === "1"; } catch { /* storage blocked */ }
  if (!on) return;
  const t0 = performance.now();
  const ms = () => `${Math.round(performance.now() - t0)}ms`;
  const caller = () => (new Error().stack || "").split("\n").slice(3, 7).map(s => s.trim()).join(" ← ");
  let lastY = window.scrollY;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    console.log(`[scroll] ${ms()} y=${Math.round(y)} (${y > lastY ? "+" : ""}${Math.round(y - lastY)})`);
    lastY = y;
  }, { passive: true });
  const wrap = (obj, name, label) => {
    const orig = obj[name];
    obj[name] = function (...args) {
      console.log(`[${label}] ${ms()}`, args[0] ?? "", "|", caller());
      return orig.apply(this, args);
    };
  };
  wrap(window, "scrollTo", "scrollTo");
  wrap(window, "scrollBy", "scrollBy");
  wrap(Element.prototype, "scrollIntoView", "scrollIntoView");
  const focus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function (opts) {
    if (!opts || !opts.preventScroll) console.log(`[focus] ${ms()}`, this, "|", caller());
    return focus.call(this, opts);
  };
  const back = history.back.bind(history);
  history.back = () => { console.log(`[history.back] ${ms()} y=${Math.round(window.scrollY)}`); back(); };
  window.addEventListener("popstate", () => console.log(`[popstate] ${ms()} y=${Math.round(window.scrollY)}`), true);
  console.log("[scroll tracer] on");
})();
function restorePageScroll(y) {
  const put = () => { if (Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y, behavior: "instant" }); };
  put();
  requestAnimationFrame(put);
  setTimeout(put, 80);
  setTimeout(put, 250);
}
function syncPopupScrollLock() {
  const open = isEditModalOpen() || isAppDialogOpen();
  if (open && popupLockY === null) {
    popupLockY = window.scrollY;
    holdBrowserScroll();
  } else if (!open && popupLockY !== null) {
    const y = popupLockY;
    popupLockY = null;
    if (modalPopPending) restoreYAfterPop = y; // put back after our history step
    else { restorePageScroll(y); releaseBrowserScroll(); }
  }
}
// Scroll gestures over a pop-up scroll the pop-up (or whatever list is under the finger), never the page.
// A tap is left alone: an Apple Pencil (and sometimes a finger) moves a pixel or two while tapping,
// and cancelling that tiny touchmove made iPad Safari drop the tap — buttons in pop-ups did nothing
// with the Pencil. Only movement past a small tap distance counts as a scroll gesture.
const TAP_SLOP_PX = 10;
let touchStartPoint = null;
document.addEventListener("touchstart", (e) => {
  const t = e.touches[0];
  touchStartPoint = e.touches.length === 1 && t ? { x: t.clientX, y: t.clientY } : null;
}, { passive: true, capture: true });
function blockPageScrollUnderPopup(e) {
  if (popupLockY === null) return;
  if (e.type === "touchmove" && touchStartPoint && e.touches.length === 1) {
    const t = e.touches[0];
    if (Math.abs(t.clientX - touchStartPoint.x) < TAP_SLOP_PX && Math.abs(t.clientY - touchStartPoint.y) < TAP_SLOP_PX) return; // still a tap
  }
  for (let el = e.target; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
    const cs = getComputedStyle(el);
    const oy = cs.overflowY, ox = cs.overflowX;
    if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1) return; // it can scroll itself
    if ((ox === "auto" || ox === "scroll") && el.scrollWidth > el.clientWidth + 1) return;   // sideways too (several share cards)
  }
  if (e.cancelable) e.preventDefault();
}
document.addEventListener("wheel", blockPageScrollUnderPopup, { passive: false });
document.addEventListener("touchmove", blockPageScrollUnderPopup, { passive: false });
function keepPopupScroll() {
  const y = restoreYAfterPop !== null ? restoreYAfterPop : popupLockY;
  restoreYAfterPop = null;
  if (y !== null) restorePageScroll(y);
  releaseBrowserScroll();
}
// While a pop-up (or the photo viewer) has its own history entry, the browser must not apply its
// own saved scroll position when that entry is removed (Chrome did, so the page moved for a moment
// before being put back). The app keeps the position itself; normal page navigation is unchanged.
function holdBrowserScroll() {
  clearTimeout(holdBrowserScroll._timer);
  document.documentElement.classList.add("popup-scroll-hold");
  try { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; } catch { /* not supported */ }
}
function releaseBrowserScroll() {
  clearTimeout(holdBrowserScroll._timer);
  holdBrowserScroll._timer = setTimeout(() => {
    if (modalHistoryEntry || history.state?.editModal || history.state?.photoViewer) return;   // another one is open
    if (popupLockY !== null) return;                                                          // a dialog is still open
    document.documentElement.classList.remove("popup-scroll-hold");
    try { if ("scrollRestoration" in history) history.scrollRestoration = "auto"; } catch { /* not supported */ }
  }, 400);
}

let modalHistoryEntry = false;
let modalPopPending = false;
const afterModalPop = [];
function whenHistoryReady(fn) { if (modalPopPending) afterModalPop.push(fn); else fn(); }
function ensureModalHistoryEntry() {
  whenHistoryReady(() => {
    if (modalHistoryEntry || !isEditModalOpen() || !window.history?.pushState) return;
    holdBrowserScroll();
    history.pushState({ ...(history.state || {}), editModal: true }, "", location.hash || "#");
    modalHistoryEntry = true;
  });
}
function dropModalHistoryEntry() {
  if (!modalHistoryEntry) return;
  modalHistoryEntry = false;
  if (history.state?.editModal) {
    modalPopPending = true;
    history.back();
    // Safety net: never leave navigation waiting if the browser doesn't report the step back
    setTimeout(() => { if (modalPopPending) { modalPopPending = false; keepPopupScroll(); afterModalPop.splice(0).forEach(fn => fn()); } }, 1000);
  }
}
function isAppDialogOpen() { return Boolean(document.getElementById("appDialogBackdrop")?.classList.contains("open")); }
window.addEventListener("popstate", (e) => {
  if (modalPopPending) { // our own removal of the pop-up's entry: nothing else to do
    modalPopPending = false; e.stopImmediatePropagation();
    keepPopupScroll();
    afterModalPop.splice(0).forEach(fn => fn());
    return;
  }
  const dialogOpen = isAppDialogOpen();
  if (dialogOpen) closeDialog(false); // Back answers an open question with "Cancel"
  if (modalHistoryEntry && isEditModalOpen() && !e.state?.editModal) {
    e.stopImmediatePropagation();
    modalHistoryEntry = false;
    keepPopupScroll();
    if (dialogOpen) { ensureModalHistoryEntry(); return; } // only the question closes; the pop-up stays
    dismissEditModal(); // one step back (re-adds the entry if a pop-up opens again), or close
  }
}, true);
function dismissEditModal() {
  if (editModalBack) {
    const back = editModalBack;
    editModalBack = null;
    back();
  } else {
    closeEditEntityModal();
  }
}

function openEditEntityModal({ badgeText = "Edit", title = "", subtitle = "", bodyHtml = "", titleClass = "" }) {
  editModalBack = null;
  editModalOnClose = null; // a new pop-up replaces the old one's close action
  if (modalCloseTimer) {
    clearTimeout(modalCloseTimer);
    modalCloseTimer = null;
  }
  const backdrop = document.getElementById("editEntityModalBackdrop");
  const card = backdrop.querySelector(".modal-card");
  const wasOpen = backdrop.classList.contains("open");
  document.getElementById("editEntityModalBadge").textContent = badgeText;
  const titleEl = document.getElementById("editEntityModalTitle");
  titleEl.textContent = title;
  titleEl.className = `modal-title${titleClass ? ` ${titleClass}` : ""}`;   // e.g. the client's name, larger
  document.getElementById("editEntityModalSub").textContent = subtitle;
  document.getElementById("editEntityModalBody").innerHTML = bodyHtml;
  // New content starts at its top (not where the previous pop-up was scrolled to)
  if (card) card.scrollTop = 0;
  backdrop.scrollTop = 0;
  // One pop-up replacing another (garment → diagram → back): a quick cross-fade, not a jump
  if (wasOpen && card) {
    card.classList.remove("is-swapping"); void card.offsetWidth; card.classList.add("is-swapping");
    clearTimeout(card._swapTimer);
    card._swapTimer = setTimeout(() => card.classList.remove("is-swapping"), 260);
  }
  backdrop.classList.add("open");
  syncPopupScrollLock();
  ensureModalHistoryEntry();
}

// Set when cloud changes arrived while a pop-up was open, so the list is redrawn once it closes.
let archiveRedrawPending = false;

// Runs once when the pop-up closes (by any route: ✕, Close, Back, Escape, tapping outside).
// Set right after opening; cleared by a save that closes the pop-up itself.
let editModalOnClose = null;
function closeEditEntityModal() {
  editModalBack = null;
  const onClose = editModalOnClose;
  editModalOnClose = null;
  if (onClose) { try { onClose(); } catch (err) { console.warn(err); } }
  const backdrop = document.getElementById("editEntityModalBackdrop");
  backdrop.classList.remove("open");
  dropModalHistoryEntry();
  syncPopupScrollLock();
  if (archiveRedrawPending) {
    archiveRedrawPending = false;
    if (document.getElementById("archiveView")?.classList.contains("active")) {
      const y = window.scrollY;
      // forceDetail: what changed may be the pending-request cards, which only a full redraw fetches again
      renderArchiveDirectory({ forceDetail: true }).then(() => { if (Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y, behavior: "instant" }); });
    }
  }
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
  // The visible thumbnail holds both the photo and the initials, so choosing a new photo
  // (or removing it) shows straight away — before Save.
  const hasPhoto = Boolean(modalClientPhotoDataUrl);
  const thumbHtml = `<img id="modalClientPhotoImg" alt="" ${hasPhoto ? `src="${modalClientPhotoDataUrl}"` : ""} style="display:${hasPhoto ? "block" : "none"};" />`
    + `<span id="modalClientPhotoInitials" style="display:${hasPhoto ? "none" : "block"};">${escapeHtml(getClientInitials(cust))}</span>`;

  openEditEntityModal({
    badgeText: t("editProfile"),
    title: `${cust.firstName} ${cust.lastName}`,
    subtitle: `${t("lastEditedLabel")}: ${formatDateTime(cust.updatedAt)}`,
    bodyHtml: `
      <form id="modalEditProfileForm" novalidate onsubmit="saveModalClientProfile(event, '${cust.id}')">
        <div style="display:flex; align-items:center; gap:14px; margin-bottom:18px; padding:12px 14px; background:var(--bg-blush); border:1px solid var(--border); border-radius:14px;">
          <button type="button" class="client-avatar-thumb lg photo-preview-btn${hasPhoto ? " has-photo" : ""}" id="modalClientPhotoCard"
               aria-label="${escapeHtml(tx("View photo"))}" onclick="openPhotoFromPreview('modalClientPhotoImg', 'modalClientPhotoInput')">${thumbHtml}</button>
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
            <input type="text" id="modalEditFirstName" class="lux-input" data-suggest="firstName" value="${escapeHtml(cust.firstName || "")}" oninput="clearFieldHighlight(this)" />
          </div>
          <div class="floating-field">
            <label for="modalEditLastName">${escapeHtml(t("lblLastName"))}</label>
            <input type="text" id="modalEditLastName" class="lux-input" data-suggest="lastName" value="${escapeHtml(cust.lastName || "")}" oninput="clearFieldHighlight(this)" />
          </div>
          <div class="floating-field">
            <label for="modalEditPhone">${escapeHtml(t("lblPhone"))}</label>
            <input type="tel" id="modalEditPhone" class="lux-input tabular-nums" data-phone value="${escapeHtml(cust.phone || "")}" oninput="clearFieldHighlight(this)" />
          </div>
        </div>

        <div class="form-grid-3" style="margin-bottom:14px;">
          <div class="floating-field">
            <label for="modalEditPref">${escapeHtml(t("lblPreferredName"))}</label>
            <input type="text" id="modalEditPref" class="lux-input" value="${escapeHtml(cust.preferredName || "")}" />
          </div>
          <div class="floating-field">
            <label for="modalEditEmail">${escapeHtml(t("lblEmail"))}</label>
            <input type="email" id="modalEditEmail" class="lux-input" data-suggest="email" value="${escapeHtml(cust.email || "")}" />
          </div>
          <div class="floating-field">
            <label for="modalEditZip">${escapeHtml(t("lblZipCode"))}</label>
            <input type="text" id="modalEditZip" inputmode="numeric" pattern="[0-9]*" maxlength="10" class="lux-input tabular-nums" data-pin value="${escapeHtml(String(cust.zipCode || "").replace(/\D+/g, ""))}" oninput="sanitizeDigitsOnly(this)" />
          </div>
        </div>

        <div class="form-grid-2" style="margin-bottom:14px; grid-template-columns: 1fr 1fr;">
          <div class="floating-field">
            <label for="modalEditGender">${escapeHtml(t("lblGender"))}</label>
            <select id="modalEditGender" class="lux-input">
              <option value="">${escapeHtml(t("genderNone"))}</option>
              ${GENDER_VALUES.map(g => `<option value="${g}" ${cust.gender === g ? "selected" : ""}>${escapeHtml(genderLabel(g))}</option>`).join("")}
            </select>
          </div>
          <div class="floating-field">
            <label for="modalEditAge">${escapeHtml(t("lblAge"))}</label>
            <input type="text" id="modalEditAge" inputmode="numeric" maxlength="3" class="lux-input tabular-nums" placeholder="${escapeHtml(t("phAge"))}" value="${escapeHtml(String(ageFromBirthYear(cust.birthYear)))}" oninput="sanitizeDigitsOnly(this)" />
          </div>
        </div>

        <div class="floating-field" style="margin-bottom:14px;">
          <label for="modalEditAddress">${escapeHtml(t("lblAddress"))}</label>
          <input type="text" id="modalEditAddress" class="lux-input" data-suggest="address" placeholder="${escapeHtml(t("phAddress"))}" value="${escapeHtml(cust.address || "")}" />
        </div>

        <div class="form-grid-2" style="margin-bottom:20px; grid-template-columns: 1fr 1fr;">
          <div class="floating-field">
            <label for="modalEditCity">${escapeHtml(t("lblCity"))}</label>
            <input type="text" id="modalEditCity" class="lux-input" data-city data-suggest="city" autocomplete="address-level2" placeholder="${escapeHtml(t("phCity"))}" value="${escapeHtml(cust.city || "")}" />
          </div>
          <div class="floating-field">
            <label for="modalEditState">${escapeHtml(t("lblState"))}</label>
            <input type="text" id="modalEditState" class="lux-input" data-state data-suggest="state" autocomplete="address-level1" placeholder="${escapeHtml(t("phState"))}" value="${escapeHtml(cust.state || "")}" />
          </div>
        </div>

        <div class="floating-field client-notes-field" style="margin-bottom:20px;">
          <label for="modalEditClientNotes">${escapeHtml(t("lblClientNotes"))}</label>
          <textarea id="modalEditClientNotes" class="lux-input client-notes-input" rows="3" maxlength="2000" placeholder="${escapeHtml(t("phClientNotes"))}">${escapeHtml(cust.notes || "")}</textarea>
        </div>

        <div class="family-link-box modal-family-box">
          <div class="family-link-box-head"><span class="family-link-box-title">${escapeHtml(t("linkedMembersTitle"))}</span></div>
          <div id="modalFamilyExisting" class="modal-family-existing"></div>
          <div id="modalExtraFamilyLinks"></div>
          <button type="button" class="family-add-link-btn" onclick="addExtraFamilyLinkRow('modalExtraFamilyLinks', '${cust.id}')">${escapeHtml(t("btnAddFamilyLink"))}</button>
        </div>

        <div class="modal-actions">
          <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(t("btnNoCancel"))}</button>
          <button type="submit" class="btn-couture" style="padding:11px 22px; font-size:0.86rem;">${escapeHtml(t("btnYesSaveChanges"))}</button>
        </div>
      </form>
    `
  });
  modalPendingUnlinks = new Set();
  renderModalFamilyExisting(cust.id);
}

// Edit details: the client's current family members. "Unlink" takes effect with Save Changes
// (until then the row says so and can be undone), like every other change in this window.
let modalPendingUnlinks = new Set();
async function renderModalFamilyExisting(customerId) {
  const box = document.getElementById("modalFamilyExisting");
  if (!box) return;
  const relatives = await getLinkedRelativesForCustomer(customerId);
  box.innerHTML = relatives.map(r => {
    const c = r.customer;
    const pending = modalPendingUnlinks.has(r.linkId);
    return `
      <div class="modal-family-row${pending ? " is-unlinking" : ""}">
        <span class="client-avatar-thumb">${c.photoUrl ? `<img src="${c.photoUrl}" alt="" />` : escapeHtml(getClientInitials(c))}</span>
        <span class="modal-family-text">
          <strong>${escapeHtml(`${c.firstName || ""} ${c.lastName || ""}`.trim())}</strong>
          <span>${escapeHtml(pending ? t("familyWillUnlink") : r.relation)}</span>
        </span>
        <button type="button" class="icon-btn modal-family-btn" onclick="toggleModalUnlink('${r.linkId}', '${customerId}')">${escapeHtml(pending ? t("btnUndo") : t("btnUnlink"))}</button>
      </div>`;
  }).join("");
}
function toggleModalUnlink(linkId, customerId) {
  if (modalPendingUnlinks.has(linkId)) modalPendingUnlinks.delete(linkId); else modalPendingUnlinks.add(linkId);
  renderModalFamilyExisting(customerId);
}

async function saveModalClientProfile(e, customerId) {
  e.preventDefault();
  const fnEl = document.getElementById("modalEditFirstName");
  const lnEl = document.getElementById("modalEditLastName");
  const pnEl = document.getElementById("modalEditPhone");

  const firstName = fnEl.value.trim();
  const lastName = lnEl.value.trim();
  const phone = getPhoneFieldValue(pnEl);
  const preferredName = document.getElementById("modalEditPref").value.trim();
  const email = document.getElementById("modalEditEmail").value.trim();
  const zipCode = document.getElementById("modalEditZip").value.replace(/\D+/g, "").trim();
  const address = document.getElementById("modalEditAddress").value.trim();
  const city = (document.getElementById("modalEditCity")?.value || "").trim();
  const state = (document.getElementById("modalEditState")?.value || "").trim();
  const genderVal = document.getElementById("modalEditGender")?.value || "";
  const gender = GENDER_VALUES.includes(genderVal) ? genderVal : "";
  const ageEl = document.getElementById("modalEditAge");
  const ageParsed = birthYearFromAgeInput(ageEl?.value);

  const missing = [];
  if (ageParsed.error) { ageEl.classList.add("field-error"); missing.push(t("ageInvalid")); }
  if (!firstName) { fnEl.classList.add("field-error"); missing.push(t("lblFirstName")); }
  if (!lastName) { lnEl.classList.add("field-error"); missing.push(t("lblLastName")); }
  if (!phone) { pnEl.classList.add("field-error"); missing.push(t("lblPhone")); }
  const newFamilyLinks = readExtraFamilyLinks("modalExtraFamilyLinks");
  newFamilyLinks.filter(l => !l.relation).forEach((l, i) => {
    l.relEl?.classList.add("field-error");
    if (i === 0) missing.push(t("missingRelationError"));
  });

  if (missing.length > 0) {
    await showDialog({
      title: t("missingFieldsTitle"),
      bodyHtml: `<ul>${missing.map(m => `<li>${escapeHtml(m)}</li>`).join("")}</ul>`,
      badgeType: "err"
    });
    return;
  }

  const phoneError = validatePhoneField(pnEl);
  if (phoneError) {
    pnEl.classList.add("field-error");
    await showDialog({
      title: t("phoneInvalidTitle"),
      bodyHtml: `<p>${escapeHtml(phoneError)}</p>`,
      badgeType: "err"
    });
    return;
  }

  // Optional, but if given it must be a real address (Zoho Invoice rejects malformed ones)
  if (email && !isValidEmail(email)) {
    const emailEl = document.getElementById("modalEditEmail");
    emailEl.classList.add("field-error");
    emailEl.addEventListener("input", () => emailEl.classList.remove("field-error"), { once: true });
    await showDialog({
      title: t("emailInvalidTitle"),
      bodyHtml: `<p>${escapeHtml(t("emailInvalidBody"))}</p>`,
      badgeType: "err"
    });
    return;
  }

  const dup = await findPotentialDuplicateCustomer(firstName, lastName, phone, email, customerId);
  if (dup) {
    const decision = await resolveDuplicateBeforeSave(dup, { allowFamilyLink: false });
    if (decision.action === "stop") return;
  }

  // Pressing Save is the confirmation: no extra "Save changes?" question when nothing is wrong.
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
    city,
    state,
    gender,
    birthYear: ageParsed.birthYear,
    notes: readNotesField("modalEditClientNotes"),
    photoUrl: modalClientPhotoDataUrl || "",
    updatedAt: now,
    syncStatus: "pending"
  });

  // Family members: unlink the ones marked, link the new rows (each relative once)
  for (const linkId of modalPendingUnlinks) {
    const linkRec = await db.customerLinks.get(linkId);
    if (linkRec && !linkRec.deletedAt) await db.customerLinks.put({ ...linkRec, deletedAt: now, updatedAt: now, syncStatus: "pending" });
  }
  modalPendingUnlinks = new Set();
  const alreadyLinked = new Set((await getLinkedRelativesForCustomer(customerId)).map(r => r.customer.id));
  for (const l of newFamilyLinks) {
    if (l.id === customerId || alreadyLinked.has(l.id)) continue;
    alreadyLinked.add(l.id);
    await upsertCustomerLink(l.id, customerId, l.relation || "Relative");
  }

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
    const parsedFields = parseMeasurementMap(rec.fields);
    const parsedValues = parseMeasurementMap(rec.values);
    const fieldMap = Object.keys(parsedFields).length > 0 ? parsedFields : parsedValues;
    const rows = Object.entries(fieldMap).map(([name, value]) => ({ name, value }));
    const initialRows = [...rows, { name: "", value: "" }];

    openEditEntityModal({
      badgeText: t("editRecord"),
      title: `${garmentName("Custom")} — ${clientLabel}`,
      subtitle: `${t("lastEditedLabel")}: ${formatDateTime(rec.updatedAt || rec.createdAt)}`,
      bodyHtml: `
        <form id="modalEditCustomForm" onsubmit="saveModalCustomMeasurement(event, '${rec.id}')">
          <div class="floating-field" style="margin-bottom:14px;">
            <label for="modalCustomTitle">${escapeHtml(fieldLabel("Custom Title"))}</label>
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
          ${garmentNotesFieldHtml("modalGarmentNotes", rec.notes)}
          <div class="modal-actions">
            <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(t("btnNoCancel"))}</button>
            <button type="submit" class="btn-couture" style="padding:11px 22px; font-size:0.86rem;">${escapeHtml(t("btnYesSaveChanges"))}</button>
          </div>
        </form>
      `
    });

    initialRows.forEach(r => addCustomFieldRow(r.name, r.value, "modalCustomRowsList"));
    updateCustomFieldCounter("modalCustomRowsList", "modalCustomFieldCounter");
    return;
  }

  const parsedValues = parseMeasurementMap(rec.values);
  const fields = GARMENT_TEMPLATES[rec.garmentType] || Object.keys(parsedValues);
  openEditEntityModal({
    badgeText: t("editRecord"),
    title: `${garmentName(rec.garmentType)} — ${clientLabel}`,
    subtitle: `${t("lastEditedLabel")}: ${formatDateTime(rec.updatedAt || rec.createdAt)}`,
    bodyHtml: `
      <form id="modalEditStandardForm" onsubmit="saveModalStandardMeasurement(event, '${rec.id}')">
        ${measureSectionsHtml(rec.garmentType, (f, idx) => {
            const resolvedVal = resolveMeasurementValue(parsedValues, f, rec.garmentType);
            const presetVal = resolvedVal !== undefined ? resolvedVal : "";
            const minVal = getMinThresholdForField(f, modalEditUnit);
            const displayField = fieldLabel(f);
            if (f === "Pant Style") {
              return `
                <div class="measure-cell" data-field="${escapeHtml(f)}">
                  <label for="mmf_${idx}">${escapeHtml(displayField)}</label>
                  <select data-input="true" id="mmf_${idx}" class="lux-input" style="padding:8px 10px;" onchange="clearFieldHighlight(this)">
                    <option value="" ${presetVal === "" ? "selected" : ""}>— Select —</option>
                    <option value="Dress" ${presetVal === "Dress" ? "selected" : ""}>Dress</option>
                    <option value="Gare" ${presetVal === "Gare" ? "selected" : ""}>Gare</option>
                    <option value="Loose" ${presetVal === "Loose" ? "selected" : ""}>Loose</option>
                  </select>
                </div>
              `;
            }
            return `
              <div class="measure-cell" data-field="${escapeHtml(f)}">
                <label for="mmf_${idx}">${escapeHtml(displayField)}</label>
                <div class="measure-input-row">
                  <input type="text" data-input="true" inputmode="decimal" id="mmf_${idx}" class="tabular-nums" value="${escapeHtml(presetVal)}" oninput="sanitizeDecimalInput(this, '#modalEditStandardForm')" />
                  <span class="unit-suffix">${modalEditUnit}</span>
                </div>
                <div class="measure-min-hint tabular-nums">
                  ${escapeHtml(typeof minVal === "number" ? t("minHint", { min: minVal, unit: modalEditUnit }) : t("reqFieldHint"))}
                </div>
              </div>
            `;
          }, fields)}
        ${garmentNotesFieldHtml("modalGarmentNotes", rec.notes)}
        <div class="modal-actions">
          <button type="button" class="icon-btn" onclick="dismissEditModal()">${escapeHtml(t("btnNoCancel"))}</button>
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

  const cells = Array.from(document.querySelectorAll("#modalEditStandardForm .measure-cell[data-field]"));
  const values = {};
  const emptyFields = [];
  const invalidFields = [];
  const cautions = [];

  for (const cell of cells) {
    const fieldName = cell.dataset.field;
    const inp = cell.querySelector("input[data-input='true'], select[data-input='true']");
    const rawStr = (inp ? inp.value : "").trim();
    if (!rawStr) {
      emptyFields.push(fieldLabel(fieldName));
      continue;
    }
    if (fieldName === "Pant Style") {
      values[fieldName] = rawStr;
      continue;
    }
    const numVal = Number(rawStr);
    if (!Number.isFinite(numVal) || numVal < 0) {
      cell.classList.add("field-error");
      invalidFields.push(`${garmentName(existing.garmentType)}: ${fieldLabel(fieldName)}`);
      continue;
    }
    if (numVal > 0) {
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
    } else {
      emptyFields.push(fieldLabel(fieldName));
    }
  }

  if (invalidFields.length > 0) {
    await showDialog({
      title: t("missingFieldsTitle"),
      bodyHtml: `<ul>${invalidFields.map(m => `<li>${escapeHtml(m)}</li>`).join("")}</ul>`,
      badgeType: "err"
    });
    return;
  }

  // Pressing Save means save: no question first. Unusually small values are pointed out after saving.

  const now = new Date().toISOString();
  const modalNotes = readNotesField("modalGarmentNotes");
  await db.transaction("rw", db.measurements, db.customers, async () => {
    await db.measurements.put({
      ...existing,
      unit: modalEditUnit,
      values: { ...extraMeasurementValues(existing.garmentType, existing.values), ...values },
      notes: modalNotes,
      updatedAt: now,
      syncStatus: "pending"
    });
    if (cust) {
      await db.customers.put({ ...cust, updatedAt: now, syncStatus: "pending" });
    }
  });

  activeCustomerId = existing.customerId;
  dismissEditModal(); // back to the garment view it was opened from (shows the saved values), else close
  noteSmallValues(cautions);
  await updateQueueStatus();
  await renderArchiveDirectory();
  scheduleBackgroundSync(100);
}

async function saveModalCustomMeasurement(e, customId) {
  e.preventDefault();
  const existing = await db.customMeasurements.get(customId);
  if (!existing) return;
  const cust = await db.customers.get(existing.customerId);

  const titleEl = document.getElementById("modalCustomTitle");
  const title = (titleEl?.value || "").trim() || garmentName("Custom");
  const invalidFields = [];

  const rowEls = Array.from(document.querySelectorAll("#modalCustomRowsList .custom-row"));
  const nonEmptyRows = rowEls.filter(r => {
    const n = (r.querySelector(".custom-field-name")?.value || "").trim();
    const v = (r.querySelector(".custom-field-value")?.value || "").trim();
    return n.length > 0 || v.length > 0;
  });

  const fields = {};
  const seenKeys = new Set();
  let emptyCount = 0;

  for (let i = 0; i < nonEmptyRows.length; i++) {
    const r = nonEmptyRows[i];
    const n = (r.querySelector(".custom-field-name")?.value || "").trim();
    const v = (r.querySelector(".custom-field-value")?.value || "").trim();
    if (!n && !v) continue;

    if (!n) {
      r.classList.add("field-error");
      invalidFields.push(`${t("garmentCustom")} #${i + 1} (${t("phCustomFieldName")})`);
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

    if (!v) {
      emptyCount++;
      continue;
    }

    const numVal = Number(v);
    if (!Number.isFinite(numVal) || numVal <= 0) {
      r.classList.add("field-error");
      invalidFields.push(`${t("garmentCustom")}: ${n}`);
      continue;
    }

    fields[n] = numVal;
  }

  if (invalidFields.length > 0) {
    await showDialog({
      title: t("missingFieldsTitle"),
      bodyHtml: `<ul>${invalidFields.map(m => `<li>${escapeHtml(m)}</li>`).join("")}</ul>`,
      badgeType: "err"
    });
    return;
  }

  // Pressing Save means save: empty rows are simply left out, no question first.

  const now = new Date().toISOString();
  const modalNotes = readNotesField("modalGarmentNotes");
  await db.transaction("rw", db.customMeasurements, db.customers, async () => {
    await db.customMeasurements.put({
      ...existing,
      title,
      fields,
      notes: modalNotes,
      updatedAt: now,
      syncStatus: "pending"
    });
    if (cust) {
      await db.customers.put({ ...cust, updatedAt: now, syncStatus: "pending" });
    }
  });

  activeCustomerId = existing.customerId;
  dismissEditModal(); // back to the garment view it was opened from (shows the saved values), else close
  await updateQueueStatus();
  await renderArchiveDirectory();
  scheduleBackgroundSync(100);
}

async function startQuickAddGarment(customerId, garmentType) {
  const cust = await db.customers.get(customerId);
  if (!cust) return;
  if (garmentType !== "Custom") {
    const existingForType = await findLatestMeasurementForType(customerId, garmentType);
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

  let state;
  if (!supabaseClient) {
    qEl.textContent = totalPending > 0 ? t("queued", { n: totalPending }) : t("localOnly");
    state = totalPending > 0 ? "pending" : "ok";
  } else if (!navigator.onLine) {
    qEl.textContent = totalPending > 0 ? `${t("offline")} · ${t("queued", { n: totalPending })}` : t("offline");
    state = "offline";
  } else if (isSyncing) {
    qEl.textContent = t("syncing");
    state = "syncing";
  } else if (lastSyncError) {
    qEl.textContent = t("syncError");
    state = "error";
  } else if (totalPending > 0) {
    qEl.textContent = t("queued", { n: totalPending });
    state = "pending";
  } else {
    qEl.textContent = t("synced");
    state = "ok";
  }
  // The status dot carries the state on its own (tablets show only the dot); the words are
  // in the tooltip and for screen readers.
  const pill = qEl.closest(".sync-pill");
  if (pill) pill.dataset.state = state;
  // The header's Sync button carries the same state in its dot
  const all = document.getElementById("syncAllBtn");
  if (all && !all.classList.contains("is-spinning")) {
    all.dataset.state = state;
    all.title = `${tx("Sync everything")} · ${qEl.textContent}`;
  }
}

// ----- Sync helpers -----
// Supabase returns at most 1000 rows per request by default, so every pull is paginated.
const SYNC_PAGE_SIZE = 1000;
// Incremental pulls re-read this much history to tolerate small clock differences between devices.
const SYNC_PULL_OVERLAP_MS = 10 * 60 * 1000;
// A complete (non-incremental) pull runs at least this often, and on every manual "Sync Now".
const SYNC_FULL_PULL_INTERVAL_MS = 15 * 60 * 1000;
const LAST_PULL_V2_KEY = "fitfolio_last_pull_v2";
const LAST_FULL_PULL_KEY = "fitfolio_last_full_pull_v2";
// Whose sign-in the last download was for. Another person on this device (or the same person after
// the owner approved them; a download before approval comes back empty) gets a full download, not
// just "changes since", which skipped every older client.
const LAST_PULL_USER_KEY = "fitfolio_last_pull_user";

let syncRequestedWhileBusy = false;
let syncRequestedFullPull = false;

function tsValue(iso) {
  const n = new Date(iso || 0).getTime();
  return Number.isFinite(n) ? n : 0;
}

function isUniqueViolation(error) {
  return !!error && (error.code === "23505" || /duplicate key|unique constraint/i.test(error.message || ""));
}

// Fetch every row of a table (optionally only rows changed since `sinceIso`), page by page.
async function fetchAllCloudRows(table, sinceIso) {
  const rows = [];
  for (let from = 0; ; from += SYNC_PAGE_SIZE) {
    let q = supabaseClient.from(table).select("*");
    if (sinceIso) q = q.gte("updated_at", sinceIso);
    const { data, error } = await q.order("id", { ascending: true }).range(from, from + SYNC_PAGE_SIZE - 1);
    if (error) throw error;
    const page = data || [];
    rows.push(...page);
    if (page.length < SYNC_PAGE_SIZE) break;
  }
  return rows;
}

// After a record has been pushed, mark it synced ONLY if nobody edited it locally while the
// upload was in flight. Otherwise the newer local edit stays "pending" and is sent next round.
// (Previously the stale snapshot was written back, silently discarding the newer edit.)
async function markSyncedIfUnchanged(table, snapshot, patch = {}) {
  let applied = false;
  await db.transaction("rw", table, async () => {
    const current = await table.get(snapshot.id);
    if (!current) return;
    if (current.syncStatus !== "pending") return;
    if ((current.updatedAt || "") !== (snapshot.updatedAt || "")) return;
    await table.put({ ...current, ...patch, syncStatus: "synced" });
    applied = true;
  });
  return applied;
}

// Apply cloud rows to a local table. Returns how many local records actually changed.
// `shouldKeepLocal(local, cloudRow)` decides whether a local record wins over the cloud copy.
async function applyCloudRows(table, cloudRows, mapRow, shouldKeepLocal) {
  if (!cloudRows.length) return 0;
  let changed = 0;
  for (let i = 0; i < cloudRows.length; i += 500) {
    const chunk = cloudRows.slice(i, i + 500);
    await db.transaction("rw", table, async () => {
      const locals = await table.bulkGet(chunk.map(r => r.id));
      const toPut = [];
      chunk.forEach((row, idx) => {
        const local = locals[idx];
        if (local && shouldKeepLocal(local, row)) return;
        const mapped = mapRow(row);
        // Skip identical records so we don't rewrite the whole database every 10 seconds.
        if (local && local.syncStatus === "synced" && (local.updatedAt || "") === (mapped.updatedAt || "") &&
            (!("deletedAt" in mapped) || (local.deletedAt || null) === (mapped.deletedAt || null))) {
          return;
        }
        toPut.push(local ? { ...local, ...mapped } : mapped);
      });
      if (toPut.length) {
        await table.bulkPut(toPut);
        changed += toPut.length;
      }
    });
  }
  return changed;
}

const keepLocalIfPendingAndNewer = (local, row) =>
  local.syncStatus === "pending" && tsValue(local.updatedAt) >= tsValue(row.updated_at);
// Measurements: never overwrite an unsent local measurement edit with a cloud copy.
const keepLocalIfPending = (local) => local.syncStatus === "pending";

function mapCloudUser(cu) {
  return {
    id: cu.id,
    email: normalizeIdentifier(cu.email),
    displayName: cu.display_name || "",
    avatarUrl: cu.avatar_url || "",
    ...(cu.phone !== undefined ? { phone: cu.phone || "" } : {}),
    deletedAt: cu.deleted_at || null,
    updatedAt: cu.updated_at || new Date().toISOString(),
    syncStatus: "synced"
  };
}

function mapCloudCustomer(cc) {
  return {
    id: cc.id,
    firstName: cc.first_name,
    lastName: cc.last_name,
    preferredName: cc.preferred_name || "",
    phone: cc.phone,
    email: cc.email || "",
    address: cc.address || "",
    zipCode: cc.zip_code || "",
    // Only when the cloud has these columns; otherwise keep what this device has.
    ...(cc.gender !== undefined ? { gender: cc.gender || "" } : {}),
    ...(cc.birth_year !== undefined ? { birthYear: cc.birth_year ?? null } : {}),
    ...(cc.notes !== undefined ? { notes: cc.notes || "" } : {}),
    ...(cc.city !== undefined ? { city: cc.city || "" } : {}),     // needs supabase/21-client-city-state.sql
    ...(cc.state !== undefined ? { state: cc.state || "" } : {}),
    photoUrl: cc.photo_url || "",
    createdAt: cc.created_at,
    updatedAt: cc.updated_at,
    deletedAt: cc.deleted_at || null,
    syncStatus: "synced"
  };
}

function mapCloudMeasurement(cm) {
  return {
    id: cm.id,
    customerId: cm.customer_id,
    garmentType: cm.garment_type,
    recordKey: cm.record_key || `${cm.customer_id}:${cm.garment_type}`,
    unit: cm.unit || "in",
    values: parseMeasurementMap(cm.values),
    // Only when the cloud has the column: otherwise keep whatever notes this device has.
    ...(cm.notes !== undefined ? { notes: cm.notes || "" } : {}),
    ...(cm.deleted_at !== undefined ? { deletedAt: cm.deleted_at || null } : {}),
    createdAt: cm.created_at,
    updatedAt: cm.updated_at || cm.created_at,
    syncStatus: "synced"
  };
}

function mapCloudCustomMeasurement(ccm) {
  const parsedFields = parseMeasurementMap(ccm.fields);
  const parsedValues = parseMeasurementMap(ccm.values);
  const resolvedMap = Object.keys(parsedFields).length > 0 ? parsedFields : parsedValues;
  return {
    id: ccm.id,
    customerId: ccm.customer_id,
    title: ccm.title || "",
    unit: ccm.unit || "in",
    fields: resolvedMap,
    ...(ccm.notes !== undefined ? { notes: ccm.notes || "" } : {}),
    ...(ccm.deleted_at !== undefined ? { deletedAt: ccm.deleted_at || null } : {}),
    createdAt: ccm.created_at,
    updatedAt: ccm.updated_at || ccm.created_at,
    syncStatus: "synced"
  };
}

function mapCloudLink(cl) {
  return {
    id: cl.id,
    customerAId: cl.customer_a_id,
    relationAToB: cl.relation_a_to_b || "Relative",
    customerBId: cl.customer_b_id,
    relationBToA: cl.relation_b_to_a || "Relative",
    updatedAt: cl.updated_at || new Date().toISOString(),
    deletedAt: cl.deleted_at || null,
    syncStatus: "synced"
  };
}

function measurementToCloud(m) {
  return {
    id: m.id,
    customer_id: m.customerId,
    garment_type: m.garmentType,
    record_key: m.recordKey || `${m.customerId}:${m.garmentType}`,
    unit: m.unit || "in",
    values: parseMeasurementMap(m.values),
    notes: m.notes || "",
    deleted_at: m.deletedAt || null,
    created_at: m.createdAt,
    updated_at: m.updatedAt || m.createdAt
  };
}

// Merge two measurement value maps: start from the older one, then overlay every non-empty
// value from the newer one. Nothing that was measured on either device is thrown away.
function mergeMeasurementValues(olderMap, newerMap) {
  const merged = { ...parseMeasurementMap(olderMap) };
  for (const [k, v] of Object.entries(parseMeasurementMap(newerMap))) {
    if (v !== "" && v !== null && v !== undefined) merged[k] = v;
  }
  return merged;
}

// Two devices (or a remote-intake approval) created separate records for the same
// client + garment. The cloud rejects the second one (unique record_key). Merge them into
// the cloud's record instead of failing the whole sync forever.
async function resolveMeasurementKeyConflict(localRec) {
  const recordKey = localRec.recordKey || `${localRec.customerId}:${localRec.garmentType}`;
  const { data: cloudRow, error } = await supabaseClient
    .from("measurements").select("*").eq("record_key", recordKey).maybeSingle();
  if (error) throw error;
  if (!cloudRow || cloudRow.id === localRec.id) return false;

  const localNewer = tsValue(localRec.updatedAt) >= tsValue(cloudRow.updated_at || cloudRow.created_at);
  // A garment re-added after being trashed elsewhere starts fresh (old values aren't merged back in).
  const cloudTrashed = Boolean(cloudRow.deleted_at) && !localRec.deletedAt && localNewer;
  const mergedValues = cloudTrashed
    ? parseMeasurementMap(localRec.values)
    : localNewer
      ? mergeMeasurementValues(cloudRow.values, localRec.values)
      : mergeMeasurementValues(localRec.values, cloudRow.values);
  const merged = {
    ...mapCloudMeasurement(cloudRow),
    unit: localNewer ? (localRec.unit || cloudRow.unit || "in") : (cloudRow.unit || "in"),
    values: mergedValues,
    createdAt: cloudRow.created_at || localRec.createdAt,
    updatedAt: localNewer ? localRec.updatedAt : (cloudRow.updated_at || cloudRow.created_at),
    deletedAt: localNewer ? (localRec.deletedAt || null) : (cloudRow.deleted_at || null)
  };

  const { error: upErr } = await supabaseClient.from("measurements").upsert(measurementToCloud(merged));
  if (upErr) throw upErr;

  await db.transaction("rw", db.measurements, async () => {
    await db.measurements.delete(localRec.id);
    await db.measurements.put({ ...merged, syncStatus: "synced" });
  });
  return true;
}

async function requeueMissingParents(rec) {
  const parentIds = [rec.customerId, rec.customerAId, rec.customerBId].filter(Boolean);
  for (const pid of parentIds) {
    const parent = await db.customers.get(pid);
    if (parent && parent.syncStatus !== "pending") {
      await db.customers.put({ ...parent, syncStatus: "pending" });
    }
  }
  if (parentIds.length) requestSync(false);
}

// Self-healing: after a complete download, any record this device believes is in the cloud
// but that the cloud no longer has (for example after the database was reset or restored)
// is queued for upload again. The device copy is never deleted because of a cloud loss.
async function requeueRecordsMissingFromCloud(table, cloudRows, label) {
  const cloudIds = new Set(cloudRows.map(r => r.id));
  const missing = await table
    .filter(r => r.syncStatus === "synced" && !cloudIds.has(r.id) && !(label === "boutique_users" && r.deletedAt))
    .toArray();
  if (!missing.length) return 0;
  await table.bulkPut(missing.map(r => ({ ...r, syncStatus: "pending" })));
  console.warn(`[FitFolio sync] ${missing.length} ${label} records were missing from the cloud; re-uploading them.`);
  return missing.length;
}

// Newer optional columns (notes, gender, birth_year) may not exist in the cloud yet if
// their SQL file hasn't been run. Instead of failing to sync, drop just that field and
// remember it for this session. Required fields are never dropped.
const OPTIONAL_CLOUD_COLUMNS = new Set(["notes", "gender", "birth_year", "deleted_at"]);
const cloudMissingColumns = {};
function missingColumnFromError(error) {
  const m = /'([a-z_]+)' column|column "?([a-z_]+)"? (?:of relation|does not exist)/i.exec((error && error.message) || "");
  return m ? (m[1] || m[2]) : null;
}

async function pushPendingTable(table, label, toCloud, cloudTable, failures, onConflict) {
  const pending = await table.where("syncStatus").equals("pending").toArray();
  // Sample clients (sample-clients.js) live on this device only: never upload them or
  // anything attached to them, even after they are edited.
  const sampleIds = new Set(await db.customers.filter(c => c.isSample).primaryKeys());
  for (const rec of pending) {
    if (rec.isSample || [rec.id, rec.customerId, rec.customerAId, rec.customerBId].some(id => id && sampleIds.has(id))) {
      await table.put({ ...rec, syncStatus: "local-sample" });
      continue;
    }
    try {
      const payload = toCloud(rec);
      const missing = cloudMissingColumns[cloudTable] || (cloudMissingColumns[cloudTable] = new Set());
      missing.forEach(col => delete payload[col]);
      let { error } = await supabaseClient.from(cloudTable).upsert(payload);
      for (let tries = 0; error && tries < OPTIONAL_CLOUD_COLUMNS.size; tries++) {
        const col = missingColumnFromError(error);
        if (!col || !OPTIONAL_CLOUD_COLUMNS.has(col) || !(col in payload)) break;
        missing.add(col);
        console.warn(`[FitFolio sync] "${cloudTable}" has no "${col}" column yet — run the matching file in supabase/`);
        delete payload[col];
        ({ error } = await supabaseClient.from(cloudTable).upsert(payload));
      }
      if (error) {
        if (onConflict && isUniqueViolation(error) && await onConflict(rec)) continue;
        throw error;
      }
      if (cloudTable === "boutique_users" && rec.deletedAt) {
        await db.transaction("rw", table, async () => {
          const current = await table.get(rec.id);
          if (current && (current.updatedAt || "") === (rec.updatedAt || "")) await table.delete(rec.id);
        });
      } else {
        await markSyncedIfUnchanged(table, rec, label === "custom" ? { fields: toCloud(rec).fields } : {});
      }
    } catch (err) {
      // The client this record belongs to is missing in the cloud: queue the client for
      // upload again so this record goes through on the next pass.
      if (err && err.code === "23503") {
        await requeueMissingParents(rec);
      }
      // One bad record no longer blocks every other record from syncing.
      failures.push(`${label} ${rec.id}: ${err.message || err}`);
      console.warn("[FitFolio sync] push failed", label, rec.id, err);
    }
  }
}

async function pullUsersFromCloud() {
  if (!supabaseClient || !navigator.onLine) return 0;
  try {
    const cloudUsers = await fetchAllCloudRows("boutique_users");
    return await applyCloudRows(db.users, cloudUsers, mapCloudUser, keepLocalIfPendingAndNewer);
  } catch (err) {
    console.warn("[FitFolio sync] user pull failed", err);
    return 0;
  }
}

function requestSync(fullPull = false) {
  if (fullPull) syncRequestedFullPull = true;
  syncRequestedWhileBusy = true;
}

// Header Sync: everything at once. This app's data to and from the cloud, anything waiting sent to
// Zoho (clients, invoices; only with billing access), then the screen on view reads fresh data.
let syncAllBusy = false;
async function syncEverything() {
  if (syncAllBusy) return;
  const btn = document.getElementById("syncAllBtn");
  if (!navigator.onLine) { showAppToast(tx("You're offline. Changes are saved on this device and sync when you're back online."), "info", 4500); return; }
  syncAllBusy = true;
  btn?.classList.add("is-spinning");
  if (btn) btn.dataset.state = "syncing";
  try {
    syncRequestedFullPull = true;           // everything, not only recent changes
    await syncNow(false);
    if (cloudCanBill && supabaseClient) {
      try { await supabaseClient.rpc("fitfolio_zoho_sync_now"); } catch (_) { /* Zoho status shows any problem */ }
      await billingFresh();
    }
    billingChanged();
    if (currentViewId === "billingView") mountBillingBook();
    else if (currentViewId === "hubView") refreshHubStats();
    else if (currentViewId === "archiveView") renderArchiveDirectory();
    if (typeof window.refreshNotifications === "function") window.refreshNotifications();
    showAppToast(lastSyncError ? tx("Some changes couldn't be saved yet. They'll be tried again.") : tx("Everything is up to date."), "info", 3000);
  } finally {
    syncAllBusy = false;
    btn?.classList.remove("is-spinning");
    updateQueueStatus();
  }
}

async function syncNow(showAlertWhenDone = false) {
  updateNetIndicator();
  if (!supabaseClient || !navigator.onLine) {
    await updateQueueStatus();
    return;
  }
  if (!(await getCloudSession())) {
    lastSyncError = "";
    await updateQueueStatus();
    return; // not signed in to the cloud yet; changes stay queued on this device
  }
  if (isSyncing) {
    // Don't drop the request: run another pass as soon as the current one finishes.
    requestSync(showAlertWhenDone);
    return;
  }

  isSyncing = true;
  lastSyncError = "";
  syncRequestedWhileBusy = false;
  await updateQueueStatus();

  const failures = [];
  let pulledChanges = 0;
  const syncStartedAt = new Date().toISOString();

  try {
    // 1. Push local changes, in dependency order (customers before their measurements/links).
    await pushPendingTable(db.users, "user", (u) => ({
      id: u.id,
      email: normalizeIdentifier(u.email),
      display_name: u.displayName || "",
      avatar_url: u.avatarUrl || "",
      ...(u.phone !== undefined ? { phone: u.phone || "" } : {}), // needs supabase/13-staff-phone.sql
      password_hash: "",
      password_salt: "",
      deleted_at: u.deletedAt || null,
      updated_at: u.updatedAt || new Date().toISOString()
    }), "boutique_users", failures);

    await pushPendingTable(db.customers, "customer", (c) => ({
      id: c.id,
      first_name: c.firstName,
      last_name: c.lastName,
      preferred_name: c.preferredName || "",
      phone: c.phone,
      email: c.email || "",
      address: c.address || "",
      city: c.city || "",
      state: c.state || "",
      zip_code: c.zipCode || "",
      gender: c.gender || "",
      birth_year: Number.isInteger(c.birthYear) ? c.birthYear : null,
      notes: c.notes || "",
      photo_url: c.photoUrl || "",
      created_at: c.createdAt,
      updated_at: c.updatedAt,
      deleted_at: c.deletedAt || null
    }), "customers", failures);

    await pushPendingTable(db.measurements, "measurement", measurementToCloud, "measurements", failures,
      resolveMeasurementKeyConflict);

    await pushPendingTable(db.customMeasurements, "custom", (cm) => ({
      id: cm.id,
      customer_id: cm.customerId,
      title: cm.title || "",
      unit: cm.unit || "in",
      fields: parseMeasurementMap(cm.fields || cm.values),
      notes: cm.notes || "",
      deleted_at: cm.deletedAt || null,
      created_at: cm.createdAt,
      updated_at: cm.updatedAt || cm.createdAt
    }), "custom_measurements", failures);

    await pushPendingTable(db.customerLinks, "link", (lnk) => ({
      id: lnk.id,
      customer_a_id: lnk.customerAId,
      relation_a_to_b: lnk.relationAToB || "Relative",
      customer_b_id: lnk.customerBId,
      relation_b_to_a: lnk.relationBToA || "Relative",
      updated_at: lnk.updatedAt || new Date().toISOString(),
      deleted_at: lnk.deletedAt || null
    }), "customer_links", failures);

    // 2. Pull cloud changes. Incremental most of the time; a full, paginated pull on first run,
    //    on manual "Sync Now", and every 15 minutes, so nothing can be missed for long.
    const lastPull = localStorage.getItem(LAST_PULL_V2_KEY);
    const lastFull = localStorage.getItem(LAST_FULL_PULL_KEY);
    const signedInId = (await getCloudSession())?.user?.id || "";
    const pullUser = signedInId ? `${signedInId}|${cloudStaffStatus || "?"}` : "";
    const wantFull = showAlertWhenDone || syncRequestedFullPull || !lastPull || !lastFull ||
      localStorage.getItem(LAST_PULL_USER_KEY) !== pullUser ||
      (Date.now() - tsValue(lastFull)) > SYNC_FULL_PULL_INTERVAL_MS;
    syncRequestedFullPull = false;
    const sinceIso = wantFull ? null : new Date(tsValue(lastPull) - SYNC_PULL_OVERLAP_MS).toISOString();

    const pulls = [
      ["boutique_users", db.users, mapCloudUser, keepLocalIfPendingAndNewer],
      ["customers", db.customers, mapCloudCustomer, keepLocalIfPendingAndNewer],
      ["measurements", db.measurements, mapCloudMeasurement, keepLocalIfPending],
      ["custom_measurements", db.customMeasurements, mapCloudCustomMeasurement, keepLocalIfPending],
      ["customer_links", db.customerLinks, mapCloudLink, keepLocalIfPendingAndNewer]
    ];
    let pullFailed = false;
    for (const [cloudTable, table, mapRow, keepLocal] of pulls) {
      try {
        const rows = await fetchAllCloudRows(cloudTable, sinceIso);
        pulledChanges += await applyCloudRows(table, rows, mapRow, keepLocal);
        if (!sinceIso) {
          const requeued = await requeueRecordsMissingFromCloud(table, rows, cloudTable);
          if (requeued) requestSync(false);
        }
      } catch (err) {
        pullFailed = true;
        failures.push(`download ${cloudTable}: ${err.message || err}`);
        console.warn("[FitFolio sync] pull failed", cloudTable, err);
      }
    }

    if (!pullFailed) {
      // Use the time the sync *started*, so rows written by others during this pass aren't skipped.
      localStorage.setItem(LAST_PULL_V2_KEY, syncStartedAt);
      localStorage.setItem(LAST_SYNC_STORAGE_KEY, new Date().toISOString());
      if (wantFull) localStorage.setItem(LAST_FULL_PULL_KEY, syncStartedAt);
      if (pullUser) localStorage.setItem(LAST_PULL_USER_KEY, pullUser);
    }

    if (failures.length) {
      lastSyncError = failures.length === 1
        ? failures[0]
        : `${failures.length} items could not sync. First: ${failures[0]}`;
    }

    if (activeUser) {
      const refreshedUser = await db.users.get(activeUser.id);
      if (refreshedUser && refreshedUser.deletedAt) {
        lockPortal();
      } else if (refreshedUser) {
        activeUser = {
          id: refreshedUser.id,
          email: refreshedUser.email,
          displayName: refreshedUser.displayName,
          avatarUrl: refreshedUser.avatarUrl || "",
          phone: refreshedUser.phone || ""
        };
        renderHeaderProfile();
      }
    }

    // Only redraw screens when something actually arrived from the cloud, so the list doesn't
    // flicker or lose its scroll position every 10 seconds.
    if (pulledChanges > 0) {
      if (document.getElementById("hubView")?.classList.contains("active")) {
        await refreshHubStats();
      }
      if (document.getElementById("archiveView")?.classList.contains("active")) {
        // Don't redraw under an open pop-up; redraw when it closes instead (closeEditEntityModal).
        if (isEditModalOpen()) archiveRedrawPending = true;
        else await renderArchiveDirectory();
      }
    }
    if (showAlertWhenDone) {
      if (failures.length) {
        await showDialog({
          title: t("syncError"),
          bodyHtml: `<p>${escapeHtml(lastSyncError)}</p>`,
          badgeType: "err"
        });
      } else {
        await showDialog({
          title: t("synced"),
          bodyHtml: `<p>${escapeHtml(t("synced"))} — ${escapeHtml(formatDateTime(new Date().toISOString()))}</p>`,
          badgeType: "ok"
        });
      }
    }
  } catch (err) {
    lastSyncError = err.message || "Sync failed";
    console.warn("[FitFolio sync] failed", err);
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
    if (syncRequestedWhileBusy) {
      syncRequestedWhileBusy = false;
      setTimeout(() => triggerImmediateSync(), 50);
    }
  }
}

function isEditModalOpen() {
  const editBackdrop = document.getElementById("editEntityModalBackdrop");
  return !!editBackdrop && editBackdrop.classList.contains("open");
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

function parseMeasurementMap(raw) {
  if (!raw) return {};

  let obj = raw;
  if (typeof raw === "string") {
    try {
      obj = JSON.parse(raw);
    } catch (_) {
      return {};
    }
  }

  if (typeof obj !== "object" || Array.isArray(obj)) return {};

  if (obj.values && typeof obj.values === "object" && !Array.isArray(obj.values)) {
    obj = obj.values;
  } else if (obj.fields && typeof obj.fields === "object" && !Array.isArray(obj.fields)) {
    obj = obj.fields;
  } else if (obj.measurements && typeof obj.measurements === "object" && !Array.isArray(obj.measurements)) {
    obj = obj.measurements;
  }

  return obj;
}

function getFieldValueFlexible(mapObj, fieldName) {
  if (!mapObj || typeof mapObj !== "object") return "";
  if (Object.prototype.hasOwnProperty.call(mapObj, fieldName)) {
    return mapObj[fieldName] ?? "";
  }
  const target = String(fieldName).trim().toLowerCase();
  const matchedKey = Object.keys(mapObj).find(k => String(k).trim().toLowerCase() === target);
  if (matchedKey !== undefined) {
    return mapObj[matchedKey] ?? "";
  }
  return "";
}

// Which saved key holds this field's value: the field itself, then this garment's old names,
// then names that mean the same everywhere, then a loose match (case / spacing / punctuation).
function resolveMeasurementKey(mapObj, fieldName, garmentType = null) {
  if (!mapObj || typeof mapObj !== "object") return null;
  const filled = (k) => k !== undefined && mapObj[k] !== "" && mapObj[k] !== undefined && mapObj[k] !== null;
  const lower = (x) => String(x).trim().toLowerCase();
  const loose = (x) => String(x).toLowerCase().replace(/[^a-z0-9]/g, "");
  const candidates = [fieldName, ...((garmentType && GARMENT_FIELD_ALIASES[garmentType]?.[fieldName]) || []), ...(MEASUREMENT_FIELD_ALIASES[fieldName] || [])];
  const keys = Object.keys(mapObj);
  for (const c of candidates) {
    const k = Object.prototype.hasOwnProperty.call(mapObj, c) ? c : keys.find(x => lower(x) === lower(c));
    if (filled(k)) return k;
  }
  const target = loose(fieldName);
  const k = keys.find(x => loose(x) === target);
  return filled(k) ? k : null;
}

// Saved values that aren't part of this garment's current sheet (older field names, extra
// fields from a client's link). They're kept whenever the record is saved, never dropped.
function extraMeasurementValues(garmentType, values) {
  const vals = parseMeasurementMap(values);
  const template = GARMENT_TEMPLATES[garmentType] || [];
  if (!template.length) return {};
  const used = new Set(template.map(f => resolveMeasurementKey(vals, f, garmentType)).filter(Boolean));
  const out = {};
  for (const [k, v] of Object.entries(vals)) if (!used.has(k) && v !== "" && v !== null && v !== undefined) out[k] = v;
  return out;
}

function resolveMeasurementValue(mapObj, fieldName, garmentType = null) {
  if (!mapObj || typeof mapObj !== "object") return "";
  if (garmentType) {
    const key = resolveMeasurementKey(mapObj, fieldName, garmentType);
    return key ? mapObj[key] : "";
  }

  const direct = getFieldValueFlexible(mapObj, fieldName);
  if (direct !== "" && direct !== undefined && direct !== null) {
    return direct;
  }

  const aliases = MEASUREMENT_FIELD_ALIASES[fieldName] || [];
  for (const alias of aliases) {
    const val = getFieldValueFlexible(mapObj, alias);
    if (val !== "" && val !== undefined && val !== null) {
      return val;
    }
  }

  const normTarget = String(fieldName).toLowerCase().replace(/[^a-z0-9]/g, "");
  for (const [k, v] of Object.entries(mapObj)) {
    if (v === "" || v === undefined || v === null) continue;
    const normKey = String(k).toLowerCase().replace(/[^a-z0-9]/g, "");
    if (normKey === normTarget) return v;
  }

  return "";
}

window.addEventListener("online", () => {
  updateNetIndicator();
  syncNow(false);
});
window.addEventListener("offline", updateNetIndicator);
// Ask the browser to keep FitFolio's offline database permanently, so client measurements
// that haven't synced yet can't be evicted when the device runs low on storage.
if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persisted().then((already) => {
    if (!already) navigator.storage.persist().catch(() => {});
  }).catch(() => {});
}

(async function initApp() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  setupProfileMenuListeners();
  setupCloudAuthListeners();
  applyLanguage();
  updateNetIndicator();
  // Client measurement link: only the client form runs (remote-intake.js). Skip staff
  // sign-in, routing and sync so nothing swaps the screen or flashes the login page.
  if (document.documentElement.classList.contains("intake-mode")) return;
  await updateQueueStatus();
  applyRememberedAutofillOnLoad();
  // Remember which screen this tab was on, so a reload comes back to the same place.
  const resumeView = (window.location.hash.match(/^#(hubView|newView|archiveView|billingView)$/) || [])[1] || "";
  const resumeCustomerId = (window.history.state && window.history.state.customerId) || null;
  const savedAuthMode = sessionStorage.getItem("fitfolio_auth_mode");
  setAuthMode(savedAuthMode === "register" || savedAuthMode === "forgot" ? savedAuthMode : "signin");
  setForgotFormMode(false);
  showAuthLinkErrorIfAny();
  if (/type=recovery/.test(window.location.hash) || sessionStorage.getItem(AUTH_RECOVERY_FLAG)) {
    setAuthMode("forgot");
    setForgotFormMode(true);
  }
  // Leave sign-in links from emails (confirm / reset) in the address bar until Supabase reads them.
  const hasAuthTokensInUrl = /access_token=|type=recovery|error_description=/.test(window.location.hash);
  if (window.history && window.history.replaceState && !hasAuthTokensInUrl) {
    window.history.replaceState({ viewId: "loginView" }, "", "#loginView");
  }
  await switchView("loginView", { fromPopstate: true });
  refreshPasskeySignInButton();
  await tryRestoreSignedInSession();
  if (activeUser && resumeView === "archiveView") {
    await openArchive(resumeCustomerId);
  } else if (activeUser && resumeView === "newView") {
    await startNewFitting();
  }
  startBackgroundSyncLoop();
  triggerImmediateSync();
  if (supabaseClient) {
    window._fitfolioSupabase = supabaseClient;
  }
})();

// Expose the sticky header's real height (it wraps to two rows on tablets) so the
// Client records panes can fill exactly the space below it and scroll on their own.
(function trackSiteHeaderHeight() {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const update = () => document.documentElement.style.setProperty("--site-header-h", `${header.offsetHeight}px`);
  update();
  if (typeof ResizeObserver === "function") new ResizeObserver(update).observe(header);
  else window.addEventListener("resize", update);
})();

// Client list without a scrollbar: the edge with more clients beyond it fades out, so it is obvious
// the list scrolls. (A position marker used to slide down inside the list while scrolling; on iPad
// that moving marker made the list scroll on past its last client into empty space, so it's gone.)
// Re-checked on scroll, resize and every redraw of the list.
(function trackDirectoryScrollFade() {
  const list = document.getElementById("clientDirectory");
  if (!list) return;
  const update = () => {
    list.querySelector(":scope > .dir-scroll-thumb")?.remove();
    const { scrollTop, scrollHeight, clientHeight } = list;
    const canScroll = scrollHeight > clientHeight + 2;
    list.classList.toggle("can-scroll", canScroll);
    list.classList.toggle("fade-top", canScroll && scrollTop > 2);
    list.classList.toggle("fade-bottom", canScroll && scrollTop + clientHeight < scrollHeight - 2);
  };
  list.addEventListener("scroll", update, { passive: true });
  if (typeof ResizeObserver === "function") new ResizeObserver(update).observe(list);
  window.addEventListener("resize", update);
  new MutationObserver(() => requestAnimationFrame(update)).observe(list, { childList: true });
  update();
})();

// ================= MOTION & DEPTH =================
// Sliding pill behind the active tab (top nav and phone bottom nav). It follows the active
// tab whenever the active class moves, the tab sizes change (language switch) or the window resizes.
(function initSlidingNavIndicators() {
  const setup = (nav) => {
    if (!nav) return;
    const indicator = document.createElement("span");
    indicator.className = "nav-indicator";
    indicator.setAttribute("aria-hidden", "true");
    nav.prepend(indicator);
    nav.classList.add("has-indicator");

    const place = () => {
      const active = nav.querySelector("button.active");
      if (!active || nav.getClientRects().length === 0) { indicator.style.opacity = "0"; return; } // hidden nav (also works for the fixed bottom bar)
      indicator.style.opacity = "1";
      indicator.style.width = `${active.offsetWidth}px`;
      indicator.style.height = `${active.offsetHeight}px`;
      indicator.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
    };
    // First placement without animation, then glide from there on.
    const schedule = () => requestAnimationFrame(place);
    new MutationObserver(schedule).observe(nav, { subtree: true, attributes: true, attributeFilter: ["class"], childList: true, characterData: true });
    if (typeof ResizeObserver === "function") {
      const ro = new ResizeObserver(schedule);
      ro.observe(nav);
      nav.querySelectorAll("button").forEach(b => ro.observe(b));
    }
    window.addEventListener("resize", schedule);
    place();
    requestAnimationFrame(() => requestAnimationFrame(() => nav.classList.add("indicator-ready")));
  };
  setup(document.getElementById("navTabs"));
  setup(document.getElementById("mobileBottomNav"));
})();

// Header gains depth once the page scrolls under it.
(function initHeaderScrollDepth() {
  let ticking = false;
  const update = () => {
    document.documentElement.classList.toggle("page-scrolled", window.scrollY > 6);
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
})();


// Client notes boxes size themselves to their text (or the placeholder, when empty), so no
// inner scrollbar appears. They re-measure whenever their width changes (window resize,
// rotation, the form opening) and only scroll once the text goes past the maximum height.
(function autoGrowNotes() {
  const MAX = 320;
  const grow = (ta) => {
    if (!ta.offsetParent) return; // hidden: measured when it becomes visible
    const empty = !ta.value;
    if (empty && ta.placeholder) ta.value = ta.placeholder; // measure the placeholder text
    ta.style.height = "auto";
    const h = ta.scrollHeight + 2;
    if (empty) ta.value = "";
    ta.style.height = Math.min(h, MAX) + "px";
    ta.style.overflowY = h > MAX ? "auto" : "hidden";
  };
  const ro = typeof ResizeObserver === "function"
    ? new ResizeObserver(entries => entries.forEach(en => { const ta = en.target; if (ta._lastW !== en.contentRect.width) { ta._lastW = en.contentRect.width; grow(ta); } }))
    : null;
  const attach = (ta) => { if (ta.dataset.grow) return; ta.dataset.grow = "1"; ro?.observe(ta); grow(ta); };
  document.addEventListener("input", (e) => { if (e.target.matches?.(".client-notes-input")) grow(e.target); });
  new MutationObserver(() => document.querySelectorAll(".client-notes-input").forEach(attach))
    .observe(document.body, { childList: true, subtree: true });
  document.querySelectorAll(".client-notes-input").forEach(attach);
  window.addEventListener("resize", () => document.querySelectorAll(".client-notes-input").forEach(grow));
})();
