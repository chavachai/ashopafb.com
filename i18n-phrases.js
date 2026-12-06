// Telugu for system messages and screen text that are written directly in the code
// (sign-in, password, staff access, backups, share links, dialogs...).
//
// How it works: when Telugu is selected, any on-screen text node, placeholder, tooltip or
// screen-reader label whose text EXACTLY matches an English phrase below is shown in Telugu.
// Messages with numbers or names use PATTERNS. Switching back to English restores the
// original text. Typed values (inputs, text areas) are never touched, and only whole,
// known phrases are replaced, so client names and other data stay as they are.
//
// Main screens use the key-based I18N table in app.js; this covers everything else.
// To add a phrase: put the exact English text (as shown on screen) and its Telugu here.
(function () {
  const PHRASES = {
    // ---- Header, menu, sync ----
    "Language": "భాష",
    "Sync now": "ఇప్పుడే సింక్ చేయండి",
    "Sync status. Tap to sync now.": "సింక్ స్థితి. ఇప్పుడే సింక్ చేయడానికి నొక్కండి.",
    "Cloud save status. Tap to save now.": "క్లౌడ్ సేవ్ స్థితి. ఇప్పుడే సేవ్ చేయడానికి నొక్కండి.",
    "Save to cloud now": "ఇప్పుడే క్లౌడ్‌లో సేవ్ చేయండి",
    "Paid in full": "పూర్తిగా చెల్లించారు",
    "Include notes": "నోట్స్ కూడా చేర్చండి",
    "Asked for invoices, payments and Zoho status": "ఇన్వాయిస్‌లు, చెల్లింపులు, Zoho స్థితి అడిగారు",
    "Turned off by you. They can't turn it back on.": "మీరు ఆఫ్ చేశారు. వారు తిరిగి ఆన్ చేయలేరు.",
    "Blocked": "బ్లాక్ చేశారు",
    "Allow": "అనుమతించండి",
    "Block": "బ్లాక్ చేయండి",
    "Their own choice, on their own phone": "వారి సొంత ఫోన్‌లో, వారి ఇష్టం",
    "Who can sign in, and what each person can see. You can change billing for anyone at any time.": "ఎవరు సైన్ ఇన్ చేయగలరు, ఒక్కొక్కరు ఏమి చూడగలరు. ఎవరికైనా ఎప్పుడైనా బిల్లింగ్ మార్చవచ్చు.",
    "This needs database update 29-access-model.sql.": "దీనికి database update 29-access-model.sql కావాలి.",
    "Turned off by the owner": "యజమాని ఆఫ్ చేశారు",
    "The owner turned these off for you.": "యజమాని మీకు వీటిని ఆఫ్ చేశారు.",
    "The daily email summary goes to the owner only.": "రోజువారీ ఈమెయిల్ సారాంశం యజమానికి మాత్రమే వెళ్తుంది.",
    "Zoho status": "Zoho స్థితి",
    "Zoho Invoice status": "Zoho Invoice స్థితి",
    "Zoho status needs an internet connection.": "Zoho స్థితికి ఇంటర్నెట్ కావాలి.",
    "Zoho isn't connected yet.": "Zoho ఇంకా కనెక్ట్ కాలేదు.",
    "Only approved staff can see the Zoho status.": "ఆమోదించిన సిబ్బంది మాత్రమే Zoho స్థితి చూడగలరు.",
    "Zoho status is part of billing: it needs the owner's approval.": "Zoho స్థితి బిల్లింగ్‌లో భాగం: దీనికి యజమాని ఆమోదం కావాలి.",
    "Billing needs the owner's approval": "బిల్లింగ్‌కు యజమాని ఆమోదం కావాలి",
    "You asked for billing access. It opens here as soon as the owner approves it in Staff access.": "మీరు బిల్లింగ్ యాక్సెస్ అడిగారు. యజమాని Staff accessలో ఆమోదించగానే ఇది ఇక్కడ తెరుచుకుంటుంది.",
    "Invoices, payments and balances are only for staff the owner allows. Ask, and the owner gets a notification to approve it.": "ఇన్వాయిస్‌లు, చెల్లింపులు, బాకీలు యజమాని అనుమతించిన సిబ్బందికి మాత్రమే. అడగండి, యజమానికి ఆమోదం కోసం నోటిఫికేషన్ వెళ్తుంది.",
    "Ask for access": "యాక్సెస్ అడగండి",
    "Check again": "మళ్లీ చూడండి",
    "Not approved yet.": "ఇంకా ఆమోదించలేదు.",
    "This needs an internet connection.": "దీనికి ఇంటర్నెట్ కావాలి.",
    "Billing access isn't set up yet (database update 28-billing-permission.sql).": "బిల్లింగ్ యాక్సెస్ ఇంకా సెట్ కాలేదు (database update 28-billing-permission.sql).",
    "Couldn't send this. Please try again.": "పంపలేకపోయాం. మళ్లీ ప్రయత్నించండి.",
    "Billing needs the owner's approval. Ask for access on the Billing page.": "బిల్లింగ్‌కు యజమాని ఆమోదం కావాలి. Billing పేజీలో యాక్సెస్ అడగండి.",
    "Who can sign in, and what each person can see. Staff ask for billing and updates; you decide here.": "ఎవరు సైన్ ఇన్ చేయగలరు, ఒక్కొక్కరు ఏమి చూడగలరు. సిబ్బంది బిల్లింగ్, అప్‌డేట్లు అడుగుతారు; మీరు ఇక్కడ నిర్ణయిస్తారు.",
    "Waiting to join": "చేరడానికి వేచి ఉన్నవారు",
    "Team": "టీమ్",
    "Always": "ఎప్పుడూ",
    "Restore": "తిరిగి చేర్చండి",
    "Remove from staff": "సిబ్బంది నుండి తొలగించండి",
    "Remove from staff?": "సిబ్బంది నుండి తొలగించాలా?",
    "won't be able to see clients, measurements or billing any more. You can restore them later.": "ఇకపై కస్టమర్లు, కొలతలు, బిల్లింగ్ చూడలేరు. తర్వాత తిరిగి చేర్చవచ్చు.",
    "Keep": "ఉంచండి",
    "Clients and measurements": "కస్టమర్లు, కొలతలు",
    "Invoices, payments, Zoho status": "ఇన్వాయిస్‌లు, చెల్లింపులు, Zoho స్థితి",
    "They can ask on the Billing page": "వారు Billing పేజీలో అడగవచ్చు",
    "They can ask in My profile": "వారు My profileలో అడగవచ్చు",
    "8 pm summary of the day": "రాత్రి 8 గంటలకు రోజు సారాంశం",
    "New measurements, requests and notes": "కొత్త కొలతలు, అభ్యర్థనలు, నోట్స్",
    "request": "అభ్యర్థన",
    "requests": "అభ్యర్థనలు",
    "No staff yet.": "ఇంకా సిబ్బంది లేరు.",
    "They need to ask first (on their Billing page).": "ముందు వారు అడగాలి (వారి Billing పేజీలో).",
    "Every approved staff member until database update 28 is run": "database update 28 అమలు చేసే వరకు ఆమోదించిన సిబ్బంది అందరికీ",
    "Check again now": "ఇప్పుడే మళ్లీ చూడండి",
    "Live from Zoho": "Zoho నుండి నేరుగా",
    "updated": "అప్‌డేట్ అయింది",
    "Billing": "బిల్లింగ్",
    "Invoices": "ఇన్వాయిస్‌లు",
    "Payments": "చెల్లింపులు",
    "Every client's invoices and payments, live from Zoho Invoice.": "అందరు కస్టమర్ల ఇన్వాయిస్‌లు, చెల్లింపులు — Zoho Invoice నుండి నేరుగా.",
    "outstanding": "బాకీ",
    "Nothing outstanding": "బాకీ ఏమీ లేదు",
    "overdue": "గడువు దాటింది",
    "Invoices and payments from Zoho": "Zoho నుండి ఇన్వాయిస్‌లు, చెల్లింపులు",
    "Loading from Zoho…": "Zoho నుండి లోడ్ అవుతోంది…",
    "Open invoice": "ఇన్వాయిస్ తెరవండి",
    "All payments": "అన్ని చెల్లింపులు",
    "Every payment received, live from Zoho Invoice.": "అందిన అన్ని చెల్లింపులు, Zoho Invoice నుండి నేరుగా.",
    "Filter payments": "చెల్లింపులను ఫిల్టర్ చేయండి",
    "Search client, payment #, invoice # or reference": "క్లయింట్, చెల్లింపు #, ఇన్వాయిస్ # లేదా రిఫరెన్స్ వెతకండి",
    "Search payments": "చెల్లింపులు వెతకండి",
    "Unused credit": "వాడని క్రెడిట్",
    "payment": "చెల్లింపు",
    "payments": "చెల్లింపులు",
    "For": "దీనికి",
    "Not applied to an invoice": "ఏ ఇన్వాయిస్‌కూ వేయలేదు",
    "unused": "వాడనిది",
    "No payments match.": "సరిపోయే చెల్లింపులు లేవు.",
    "Amount: high to low": "మొత్తం: ఎక్కువ నుండి తక్కువ",
    "Amount: low to high": "మొత్తం: తక్కువ నుండి ఎక్కువ",
    "Payment #: newest first": "చెల్లింపు #: కొత్తది ముందు",
    "Suggested items": "సూచించిన ఐటమ్‌లు",
    "Amount": "మొత్తం",
    "Due": "బాకీ",
    "Received full amount": "పూర్తి మొత్తం అందింది",
    "Unpaid invoices": "చెల్లించని ఇన్వాయిస్‌లు",
    "Clear applied amount": "వేసిన మొత్తాలు తీసివేయండి",
    "Pay in full": "పూర్తిగా చెల్లించు",
    "Payment for": "చెల్లింపు:",
    "Amount received": "అందిన మొత్తం",
    "Used for invoices": "ఇన్వాయిస్‌లకు వాడినది",
    "More than received by": "అందిన దానికంటే ఎక్కువ",
    "One of those invoices is already paid. Refresh and try again.": "ఆ ఇన్వాయిస్‌లలో ఒకటి ఇప్పటికే చెల్లించబడింది. రిఫ్రెష్ చేసి మళ్లీ ప్రయత్నించండి.",
    "That's more than is due on the invoice. Refresh if it was paid in Zoho.": "ఇది ఇన్వాయిస్ బాకీ కంటే ఎక్కువ. Zohoలో చెల్లించి ఉంటే రిఫ్రెష్ చేయండి.",
    "The amounts on invoices add up to more than the amount received.": "ఇన్వాయిస్‌లపై వేసిన మొత్తాలు అందిన మొత్తం కంటే ఎక్కువగా ఉన్నాయి.",
    "Account": "ఖాతా",
    "Change photo": "ఫోటో మార్చండి",
    "Remove photo": "ఫోటో తొలగించండి",
    "Account & password": "ఖాతా & పాస్‌వర్డ్",
    "My profile": "నా ప్రొఫైల్",
    "Install app": "యాప్ ఇన్‌స్టాల్ చేయండి",
    "Sort garments": "దుస్తులను క్రమపరచండి",
    "See all family members": "కుటుంబ సభ్యులందరినీ చూడండి",
    "Already saved (last updated {stamp}). Your changes will update it.": "ఇప్పటికే సేవ్ చేయబడింది (చివరి అప్‌డేట్ {stamp}). మీ మార్పులు దీనిని అప్‌డేట్ చేస్తాయి.",
    "1 family member": "1 కుటుంబ సభ్యుడు",
    "{n} family members": "{n} కుటుంబ సభ్యులు",
    "A–Z": "అ–హ",
    "Recent": "ఇటీవలివి",
    "iPhone / iPad": "ఐఫోన్ / ఐప్యాడ్",
    "Open this page in Safari.": "ఈ పేజీని Safari లో తెరవండి.",
    "Tap the Share button": "షేర్ బటన్ నొక్కండి",
    "Choose “Add to Home Screen”, then Add.": "“Add to Home Screen” ఎంచుకుని, Add నొక్కండి.",
    "Then open FitFolio from its Home Screen icon. Phone notifications work only there.": "తర్వాత హోమ్ స్క్రీన్ ఐకాన్ నుండి FitFolio తెరవండి. ఫోన్ నోటిఫికేషన్లు అక్కడ మాత్రమే పనిచేస్తాయి.",
    "FitFolio is installed. Open it from your home screen or app list.": "FitFolio ఇన్‌స్టాల్ అయింది. హోమ్ స్క్రీన్ లేదా యాప్ జాబితా నుండి తెరవండి.",
    "Use your browser's menu → Install app (or Add to Home screen).": "బ్రౌజర్ మెనూ → Install app (లేదా Add to Home screen) ఉపయోగించండి.",
    "Loading…": "లోడ్ అవుతోంది…",
    "Notification settings need an internet connection.": "నోటిఫికేషన్ సెట్టింగ్‌లకు ఇంటర్నెట్ కనెక్షన్ అవసరం.",
    "Notifications aren't set up yet (database update 15-notifications.sql).": "నోటిఫికేషన్లు ఇంకా సెటప్ కాలేదు (డేటాబేస్ అప్‌డేట్ 15-notifications.sql).",
    "On": "ఆన్",
    "Off": "ఆఫ్",
    "Waiting for the owner's approval": "యజమాని ఆమోదం కోసం వేచి ఉంది",
    "Turn off": "ఆఫ్ చేయండి",
    "Turn on": "ఆన్ చేయండి",
    "Stop": "ఆపండి",
    "Cancel request": "అభ్యర్థన రద్దు చేయండి",
    "Ask to receive": "పొందడానికి అడగండి",
    "on this device": "ఈ పరికరంలో",
    "not on this device yet": "ఈ పరికరంలో ఇంకా లేదు",
    "Turn off for this device": "ఈ పరికరానికి ఆఫ్ చేయండి",
    "Turn on for this device": "ఈ పరికరానికి ఆన్ చేయండి",
    "Daily email summary": "రోజువారీ ఈమెయిల్ సారాంశం",
    // ---- Zoho Invoice sync (profile menu) ----
    "Zoho sync": "Zoho సింక్",
    "Zoho Invoice sync": "Zoho Invoice సింక్",
    "Clients from this app are copied to Zoho Invoice automatically.": "ఈ యాప్‌లోని కస్టమర్లు ఆటోమేటిక్‌గా Zoho Invoiceకి కాపీ అవుతారు.",
    "How it works": "ఇది ఎలా పనిచేస్తుంది",
    "Clients you add or edit here are sent to Zoho within seconds.": "ఇక్కడ మీరు చేర్చిన లేదా మార్చిన కస్టమర్లు కొన్ని సెకన్లలో Zohoకి పంపబడతారు.",
    "Name, phone, email, address, PIN code and notes always come from this app.": "పేరు, ఫోన్, ఈమెయిల్, చిరునామా, పిన్ కోడ్ మరియు గమనికలు ఎప్పుడూ ఈ యాప్ నుండే వస్తాయి.",
    "Extra emails or phone numbers belong in Zoho as contact persons. The app never changes them.": "అదనపు ఈమెయిల్‌లు లేదా ఫోన్ నంబర్లు Zohoలో కాంటాక్ట్ పర్సన్‌లుగా ఉంటాయి. యాప్ వాటిని ఎప్పుడూ మార్చదు.",
    "An empty field here never clears anything in Zoho.": "ఇక్కడ ఖాళీగా ఉన్న ఫీల్డ్ Zohoలో దేనినీ తొలగించదు.",
    "Deleting a client here marks them inactive in Zoho. Their invoices are kept.": "ఇక్కడ కస్టమర్‌ను తొలగిస్తే Zohoలో వారు నిష్క్రియంగా గుర్తించబడతారు. వారి ఇన్‌వాయిస్‌లు అలాగే ఉంటాయి.",
    "Changes made in Zoho don't come back to this app, so edit main details here.": "Zohoలో చేసిన మార్పులు ఈ యాప్‌కు తిరిగి రావు, కాబట్టి ముఖ్య వివరాలను ఇక్కడే మార్చండి.",
    "Zoho sync status needs an internet connection.": "Zoho సింక్ స్థితి చూడటానికి ఇంటర్నెట్ కనెక్షన్ అవసరం.",
    "Zoho sync status isn't available yet (database update 19-zoho-status.sql).": "Zoho సింక్ స్థితి ఇంకా అందుబాటులో లేదు (డేటాబేస్ అప్‌డేట్ 19-zoho-status.sql).",
    "Only approved staff can see the Zoho sync status.": "ఆమోదించబడిన సిబ్బంది మాత్రమే Zoho సింక్ స్థితిని చూడగలరు.",
    "Zoho sync isn't connected yet.": "Zoho సింక్ ఇంకా కనెక్ట్ కాలేదు.",
    "The owner needs to reconnect Zoho. Nothing is lost: all changes are sent once it's fixed.": "యజమాని Zohoను మళ్ళీ కనెక్ట్ చేయాలి. ఏదీ కోల్పోలేదు: సరిచేసిన వెంటనే అన్ని మార్పులు పంపబడతాయి.",
    "Press Sync now. If it stays red, tell the owner.": "ఇప్పుడే సింక్ చేయండి నొక్కండి. ఇంకా ఎరుపుగానే ఉంటే యజమానికి చెప్పండి.",
    "Open each client below, fix what Zoho says (often the email address) and save. It's sent again automatically.": "కింద ఉన్న ప్రతి కస్టమర్‌ను తెరిచి, Zoho చెప్పినది (తరచుగా ఈమెయిల్ చిరునామా) సరిచేసి సేవ్ చేయండి. ఆటోమేటిక్‌గా మళ్ళీ పంపబడుతుంది.",
    "This usually takes a few seconds.": "సాధారణంగా కొన్ని సెకన్లు పడుతుంది.",
    "Details:": "వివరాలు:",
    "Not working: the sync stopped with an error": "పనిచేయడం లేదు: లోపంతో సింక్ ఆగిపోయింది",
    "Press Sync now. If it stays red, tell the owner. Nothing is lost: all changes are sent once it's fixed.": "ఇప్పుడే సింక్ చేయండి నొక్కండి. ఇంకా ఎరుపుగానే ఉంటే యజమానికి చెప్పండి. ఏదీ కోల్పోలేదు: సరిచేసిన వెంటనే అన్ని మార్పులు పంపబడతాయి.",
    "Status": "స్థితి",
    "Not working: Zoho refused the connection": "పనిచేయడం లేదు: Zoho కనెక్షన్‌ను తిరస్కరించింది",
    "Not working: the sync hasn't run recently": "పనిచేయడం లేదు: ఇటీవల సింక్ జరగలేదు",
    "Working, but some clients couldn't be sent": "పనిచేస్తోంది, కానీ కొందరు కస్టమర్లను పంపలేకపోయాం",
    "Sending changes to Zoho…": "మార్పులు Zohoకి పంపుతోంది…",
    "Working: all clients are in Zoho": "పనిచేస్తోంది: కస్టమర్లందరూ Zohoలో ఉన్నారు",
    "Clients in Zoho": "Zohoలో కస్టమర్లు",
    "waiting to be sent": "పంపడానికి వేచి ఉన్నాయి",
    "Last checked": "చివరిగా తనిఖీ చేసింది",
    "Never": "ఎప్పుడూ లేదు",
    "Checks every 10 minutes and right after every change.": "ప్రతి 10 నిమిషాలకు మరియు ప్రతి మార్పు తర్వాత వెంటనే తనిఖీ చేస్తుంది.",
    "Couldn't send": "పంపలేకపోయాం",
    "Syncing…": "సింక్ అవుతోంది…",
    "Couldn't start the sync. Please try again.": "సింక్ ప్రారంభించలేకపోయాం. దయచేసి మళ్ళీ ప్రయత్నించండి.",
    "One email at 8 pm with the day's activity, only when there's something to report.": "రోజు కార్యకలాపాలతో రాత్రి 8 గంటలకు ఒక ఈమెయిల్ — చెప్పాల్సింది ఉన్నప్పుడు మాత్రమే.",
    "Phone notifications": "ఫోన్ నోటిఫికేషన్లు",
    "New client measurements, new-link requests, client notes and staff requests.": "కొత్త కస్టమర్ కొలతలు, కొత్త లింక్ అభ్యర్థనలు, కస్టమర్ గమనికలు మరియు సిబ్బంది అభ్యర్థనలు.",
    "Couldn't change this. Please try again.": "దీన్ని మార్చలేకపోయాం. దయచేసి మళ్ళీ ప్రయత్నించండి.",
    "Request sent. The owner will approve it in Staff access.": "అభ్యర్థన పంపబడింది. యజమాని సిబ్బంది యాక్సెస్‌లో ఆమోదిస్తారు.",
    "This browser can't show notifications. On iPhone/iPad, add the app to the Home Screen and open it from there.": "ఈ బ్రౌజర్ నోటిఫికేషన్లు చూపించలేదు. iPhone/iPadలో యాప్‌ను హోమ్ స్క్రీన్‌కు జోడించి అక్కడి నుండి తెరవండి.",
    "On iPhone/iPad, first add the app to the Home Screen (Share → Add to Home Screen), then open it from there and turn this on.": "iPhone/iPadలో ముందుగా యాప్‌ను హోమ్ స్క్రీన్‌కు జోడించండి (Share → Add to Home Screen), తర్వాత అక్కడి నుండి తెరిచి దీన్ని ఆన్ చేయండి.",
    "Notifications are blocked for this app. Allow them in the device's settings, then try again.": "ఈ యాప్‌కు నోటిఫికేషన్లు బ్లాక్ అయ్యాయి. పరికరం సెట్టింగ్‌లలో అనుమతించి మళ్ళీ ప్రయత్నించండి.",
    "Phone notifications aren't set up on the server yet (see supabase/15-notifications.sql).": "ఫోన్ నోటిఫికేషన్లు సర్వర్‌లో ఇంకా సెటప్ కాలేదు (supabase/15-notifications.sql చూడండి).",
    "Couldn't turn this on. Please try again.": "దీన్ని ఆన్ చేయలేకపోయాం. దయచేసి మళ్ళీ ప్రయత్నించండి.",
    "Phone notifications are on for this device.": "ఈ పరికరానికి ఫోన్ నోటిఫికేషన్లు ఆన్ అయ్యాయి.",
    "Asked": "అడిగారు",
    "Decline": "తిరస్కరించండి",
    "Daily email": "రోజువారీ ఈమెయిల్",
    "View larger": "పెద్దగా చూడండి",
    "Couldn't copy automatically. Press and hold the link above to copy it.": "ఆటోమేటిక్‌గా కాపీ చేయలేకపోయాం. కాపీ చేయడానికి పైన ఉన్న లింక్‌ను నొక్కి పట్టుకోండి.",
    "Backup manager": "బ్యాకప్ నిర్వహణ",
    "Your records sync to the cloud automatically. Backups are an extra safety copy.": "మీ రికార్డులు ఆటోమేటిక్‌గా క్లౌడ్‌కు సింక్ అవుతాయి. బ్యాకప్‌లు అదనపు భద్రత కాపీ.",
    "Saves a file with all your clients and measurements to this device. Keep it somewhere safe, such as your PC or Google Drive.": "మీ కస్టమర్లు, కొలతలు అన్నింటితో ఒక ఫైల్‌ను ఈ పరికరంలో సేవ్ చేస్తుంది. దాన్ని మీ PC లేదా Google Drive వంటి సురక్షిత చోట ఉంచండి.",
    "Brings back records from a backup file you downloaded earlier. It only adds missing or older records. Nothing is deleted.": "మీరు ముందు డౌన్‌లోడ్ చేసిన బ్యాకప్ ఫైల్ నుండి రికార్డులను తిరిగి తెస్తుంది. లేని లేదా పాత రికార్డులను మాత్రమే చేర్చుతుంది. ఏదీ తొలగించబడదు.",
    "This device saves a backup by itself every 12 hours. Pick one to bring back missing or older records. Nothing is deleted.": "ఈ పరికరం ప్రతి 12 గంటలకు ఒకసారి బ్యాకప్‌ను స్వయంగా సేవ్ చేస్తుంది. లేని లేదా పాత రికార్డులను తిరిగి తేవడానికి ఒకదాన్ని ఎంచుకోండి. ఏదీ తొలగించబడదు.",
    "Download": "డౌన్‌లోడ్",
    "Choose file": "ఫైల్ ఎంచుకోండి",
    "View backups": "బ్యాకప్‌లు చూడండి",
    "Edit & approve": "సవరించి ఆమోదించండి",
    "Send new link": "కొత్త లింక్ పంపండి",
    "Notes the client sent afterwards": "కస్టమర్ తర్వాత పంపిన గమనికలు",
    "Added to the garment's notes when you approve.": "మీరు ఆమోదించినప్పుడు దుస్తు గమనికలలో చేరుతుంది.",
    "Added to the garment's notes.": "దుస్తు గమనికలలో చేర్చబడింది.",
    "What the client said is wrong": "కస్టమర్ చెప్పిన తప్పు",
    "Fix any values, then approve. Blank boxes keep what's already saved for this garment.": "అవసరమైన విలువలను సరిచేసి ఆమోదించండి. ఖాళీ బాక్సులకు ఈ దుస్తుకు ఇప్పటికే సేవ్ అయిన విలువలే ఉంటాయి.",
    "Some values aren't valid numbers. Please check the highlighted boxes.": "కొన్ని విలువలు సరైన సంఖ్యలు కావు. దయచేసి గుర్తించిన బాక్సులను తనిఖీ చేయండి.",
    "Enter at least one measurement.": "కనీసం ఒక కొలతను నమోదు చేయండి.",
    "— Select —": "— ఎంచుకోండి —",
    "Forgot your current password?": "ప్రస్తుత పాస్‌వర్డ్ మర్చిపోయారా?",
    "Sending a reset link needs an internet connection.": "రీసెట్ లింక్ పంపడానికి ఇంటర్నెట్ కనెక్షన్ అవసరం.",
    "We've emailed you a link to set a new password.": "కొత్త పాస్‌వర్డ్ సెట్ చేయడానికి మీకు లింక్ ఈమెయిల్ చేశాం.",
    "You don't have access to view this. Only the boutique owner can manage staff access.": "దీన్ని చూడటానికి మీకు యాక్సెస్ లేదు. బొటిక్ యజమాని మాత్రమే సిబ్బంది యాక్సెస్‌ను నిర్వహించగలరు.",
    "Share": "షేర్ చేయండి",
    "Name": "పేరు",
    "Phone": "ఫోన్",
    "Sign-in email": "సైన్-ఇన్ ఈమెయిల్",
    "Add": "జోడించండి",
    "Change": "మార్చండి",
    "Not added": "జోడించలేదు",
    "Waiting for confirmation:": "నిర్ధారణ కోసం వేచి ఉంది:",
    "You'll sign in with the new email after confirming it from the link we email you.": "మేము పంపే ఈమెయిల్ లింక్‌తో నిర్ధారించిన తర్వాత కొత్త ఈమెయిల్‌తో సైన్ ఇన్ చేస్తారు.",
    "New sign-in email": "కొత్త సైన్-ఇన్ ఈమెయిల్",
    "Please enter a valid phone number.": "దయచేసి సరైన ఫోన్ నంబర్ నమోదు చేయండి.",
    "Please enter a valid email address.": "దయచేసి సరైన ఈమెయిల్ చిరునామా నమోదు చేయండి.",
    "That's already your sign-in email.": "ఇది ఇప్పటికే మీ సైన్-ఇన్ ఈమెయిల్.",
    "Changing your sign-in email needs an internet connection.": "సైన్-ఇన్ ఈమెయిల్ మార్చడానికి ఇంటర్నెట్ కనెక్షన్ అవసరం.",
    "Check your new email for a confirmation link.": "నిర్ధారణ లింక్ కోసం మీ కొత్త ఈమెయిల్ చూడండి.",
    "Change password": "పాస్‌వర్డ్ మార్చండి",
    "Leave these empty to keep your current password.": "ప్రస్తుత పాస్‌వర్డ్‌నే ఉంచాలంటే వీటిని ఖాళీగా వదిలేయండి.",
    "Current password": "ప్రస్తుత పాస్‌వర్డ్",
    "Save": "సేవ్ చేయండి",
    "Please enter your name.": "దయచేసి మీ పేరు నమోదు చేయండి.",
    "Enter your current password.": "మీ ప్రస్తుత పాస్‌వర్డ్ నమోదు చేయండి.",
    "The new password doesn't meet all the rules below.": "కొత్త పాస్‌వర్డ్ క్రింది నియమాలన్నింటినీ పాటించడం లేదు.",
    "The new password and its confirmation don't match.": "కొత్త పాస్‌వర్డ్ మరియు నిర్ధారణ సరిపోలడం లేదు.",
    "Changing the password needs an internet connection.": "పాస్‌వర్డ్ మార్చడానికి ఇంటర్నెట్ కనెక్షన్ అవసరం.",
    "The current password isn't right.": "ప్రస్తుత పాస్‌వర్డ్ సరైనది కాదు.",
    "Password changed.": "పాస్‌వర్డ్ మార్చబడింది.",
    "Saved.": "సేవ్ అయ్యింది.",
    "Staff access": "సిబ్బంది యాక్సెస్",
    "Staff Access": "సిబ్బంది యాక్సెస్",
    "Backups": "బ్యాకప్‌లు",
    "Download backup": "బ్యాకప్ డౌన్‌లోడ్ చేయండి",
    "Restore from a backup file": "బ్యాకప్ ఫైల్ నుండి పునరుద్ధరించండి",
    "Restore a device backup": "పరికరం బ్యాకప్‌ను పునరుద్ధరించండి",
    "Sign out": "సైన్ అవుట్",
    "Delete account": "ఖాతా తొలగించండి",
    "Quick Navigation": "త్వరిత నావిగేషన్",
    "Close modal": "మూసివేయండి",
    "Notice": "గమనిక",
    "Edit": "సవరించండి",
    "Sync failed": "సింక్ విఫలమైంది",

    // ---- Sign in / create account / reset ----
    "Welcome back": "తిరిగి స్వాగతం",
    "Sign in to see your clients and measurements.": "మీ కస్టమర్లు, కొలతలు చూడటానికి సైన్ ఇన్ చేయండి.",
    "Create your account": "మీ ఖాతాను సృష్టించండి",
    "Use your own email. The owner will approve your access.": "మీ సొంత ఈమెయిల్ ఉపయోగించండి. యజమాని మీ యాక్సెస్‌ను ఆమోదిస్తారు.",
    "Reset your password": "మీ పాస్‌వర్డ్ రీసెట్ చేయండి",
    "Enter your email and we'll send you a link to choose a new password.": "మీ ఈమెయిల్ ఇవ్వండి, కొత్త పాస్‌వర్డ్ ఎంచుకోవడానికి మీకు లింక్ పంపుతాము.",
    "Sign in": "సైన్ ఇన్",
    "Create account": "ఖాతా సృష్టించండి",
    "Email": "ఈమెయిల్",
    "Password": "పాస్‌వర్డ్",
    "Your password": "మీ పాస్‌వర్డ్",
    "Show or hide password": "పాస్‌వర్డ్ చూపించు లేదా దాచు",
    "Keep me signed in on this device": "ఈ పరికరంలో సైన్ ఇన్‌లోనే ఉంచండి",
    "Forgot password?": "పాస్‌వర్డ్ మర్చిపోయారా?",
    "Forgot password": "పాస్‌వర్డ్ మర్చిపోయారా",
    "New staff member? Choose": "కొత్త సిబ్బందా? ఎంచుకోండి:",
    ". The owner approves new accounts before they can see client records.": ". కొత్త ఖాతాలు కస్టమర్ రికార్డులు చూడటానికి ముందు యజమాని ఆమోదిస్తారు.",
    "Your name": "మీ పేరు",
    "e.g., Chaitanya": "ఉదా., చైతన్య",
    "Create a strong password": "బలమైన పాస్‌వర్డ్ సృష్టించండి",
    "We'll email you a link to confirm your address.": "మీ చిరునామాను నిర్ధారించడానికి మీకు ఈమెయిల్ లింక్ పంపుతాము.",
    "New password": "కొత్త పాస్‌వర్డ్",
    "Confirm new password": "కొత్త పాస్‌వర్డ్ నిర్ధారించండి",
    "Type it again": "మళ్ళీ టైప్ చేయండి",
    "Email me a reset link": "రీసెట్ లింక్ ఈమెయిల్ చేయండి",
    "Save new password": "కొత్త పాస్‌వర్డ్ సేవ్ చేయండి",
    "← Back to sign in": "← సైన్ ఇన్‌కు తిరిగి",
    "Choose a new password": "కొత్త పాస్‌వర్డ్ ఎంచుకోండి",
    "Enter and confirm your new password to finish.": "పూర్తి చేయడానికి కొత్త పాస్‌వర్డ్ నమోదు చేసి నిర్ధారించండి.",
    "Enter and confirm your new password to finish resetting it.": "రీసెట్ పూర్తి చేయడానికి కొత్త పాస్‌వర్డ్ నమోదు చేసి నిర్ధారించండి.",

    // Password rules + validation
    "At least 8 characters": "కనీసం 8 అక్షరాలు",
    "One uppercase letter (A–Z)": "ఒక పెద్ద అక్షరం (A–Z)",
    "One lowercase letter (a–z)": "ఒక చిన్న అక్షరం (a–z)",
    "One number (0–9)": "ఒక అంకె (0–9)",
    "One special character (!@#$%^&*)": "ఒక ప్రత్యేక గుర్తు (!@#$%^&*)",
    "Not a common password or your username/email": "సాధారణ పాస్‌వర్డ్ లేదా మీ యూజర్‌నేమ్/ఈమెయిల్ కాకూడదు",
    "Enter an email address or username.": "ఈమెయిల్ చిరునామా లేదా యూజర్‌నేమ్ నమోదు చేయండి.",
    "Email or username must be 120 characters or fewer.": "ఈమెయిల్ లేదా యూజర్‌నేమ్ 120 అక్షరాలు లేదా అంతకంటే తక్కువ ఉండాలి.",
    "Enter a valid email address (for example, stylist@aaswani.com).": "సరైన ఈమెయిల్ చిరునామా నమోదు చేయండి (ఉదా., stylist@aaswani.com).",
    "Username must be 3–32 characters (letters, numbers, ., _, -) and start with a letter or number.": "యూజర్‌నేమ్ 3–32 అక్షరాలు ఉండాలి (అక్షరాలు, అంకెలు, ., _, -), అక్షరం లేదా అంకెతో మొదలవ్వాలి.",
    "Please sign in with your email address. Usernames can't be used for cloud sign-in.": "దయచేసి మీ ఈమెయిల్‌తో సైన్ ఇన్ చేయండి. క్లౌడ్ సైన్ ఇన్‌కు యూజర్‌నేమ్ పనిచేయదు.",
    "Enter your password.": "మీ పాస్‌వర్డ్ నమోదు చేయండి.",
    "You're offline. Sign in once while online on this device, then you can unlock it offline.": "మీరు ఆఫ్‌లైన్‌లో ఉన్నారు. ఈ పరికరంలో ఒకసారి ఆన్‌లైన్‌లో సైన్ ఇన్ చేయండి, తర్వాత ఆఫ్‌లైన్‌లో కూడా తెరవవచ్చు.",
    "Incorrect email or password.": "ఈమెయిల్ లేదా పాస్‌వర్డ్ తప్పు.",
    "Could not sign in.": "సైన్ ఇన్ కాలేదు.",
    "Sign-in did not return a session.": "సైన్ ఇన్ సెషన్ రాలేదు.",
    "Confirm your email": "మీ ఈమెయిల్‌ను నిర్ధారించండి",
    "We sent a confirmation link to your email. Open it, then sign in again here.": "మీ ఈమెయిల్‌కు నిర్ధారణ లింక్ పంపాము. దాన్ని తెరిచి, మళ్ళీ ఇక్కడ సైన్ ఇన్ చేయండి.",
    "Account created. We sent a confirmation link to your email. Open it, then sign in here.": "ఖాతా సృష్టించబడింది. మీ ఈమెయిల్‌కు నిర్ధారణ లింక్ పంపాము. దాన్ని తెరిచి, ఇక్కడ సైన్ ఇన్ చేయండి.",
    "Waiting for approval": "ఆమోదం కోసం వేచి ఉంది",
    "Your account is created. The boutique owner needs to approve it before you can see client records. Ask them to open": "మీ ఖాతా సృష్టించబడింది. మీరు కస్టమర్ రికార్డులు చూడటానికి ముందు బొటిక్ యజమాని దాన్ని ఆమోదించాలి. వారి ప్రొఫైల్ మెనూలో దీన్ని తెరవమని అడగండి:",
    "in their profile menu, then sign in again.": ", తర్వాత మళ్ళీ సైన్ ఇన్ చేయండి.",
    "Weak Password": "బలహీనమైన పాస్‌వర్డ్",
    "Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character (and not match your email/username or a common password).": "పాస్‌వర్డ్ కనీసం 8 అక్షరాలు ఉండాలి; పెద్ద అక్షరం, చిన్న అక్షరం, అంకె, ప్రత్యేక గుర్తు ఉండాలి (మీ ఈమెయిల్/యూజర్‌నేమ్ లేదా సాధారణ పాస్‌వర్డ్ కాకూడదు).",
    "New password must be at least 8 characters and include uppercase, lowercase, a number, and a special character.": "కొత్త పాస్‌వర్డ్ కనీసం 8 అక్షరాలు ఉండాలి; పెద్ద అక్షరం, చిన్న అక్షరం, అంకె, ప్రత్యేక గుర్తు ఉండాలి.",
    "Creating an account needs an internet connection.": "ఖాతా సృష్టించడానికి ఇంటర్నెట్ కనెక్షన్ అవసరం.",
    "An account with this email already exists. Sign in, or use": "ఈ ఈమెయిల్‌తో ఇప్పటికే ఖాతా ఉంది. సైన్ ఇన్ చేయండి, లేదా ఉపయోగించండి:",
    "to reset it by email.": "— ఈమెయిల్ ద్వారా రీసెట్ చేయడానికి.",
    "Could not create the account.": "ఖాతా సృష్టించలేకపోయాము.",
    "Resetting a password needs an internet connection.": "పాస్‌వర్డ్ రీసెట్‌కు ఇంటర్నెట్ కనెక్షన్ అవసరం.",
    "Check your email": "మీ ఈమెయిల్ చూడండి",
    "If that email has an account, we sent a password reset link. Open it on this device to choose a new password.": "ఆ ఈమెయిల్‌కు ఖాతా ఉంటే, పాస్‌వర్డ్ రీసెట్ లింక్ పంపాము. కొత్త పాస్‌వర్డ్ ఎంచుకోవడానికి దాన్ని ఈ పరికరంలోనే తెరవండి.",
    "New password and confirmation do not match.": "కొత్త పాస్‌వర్డ్, నిర్ధారణ సరిపోలలేదు.",
    "Password saved. Your account still needs the owner's approval before you can see client records.": "పాస్‌వర్డ్ సేవ్ అయ్యింది. కస్టమర్ రికార్డులు చూడటానికి మీ ఖాతాకు ఇంకా యజమాని ఆమోదం అవసరం.",
    "This link has expired": "ఈ లింక్ గడువు ముగిసింది",
    "That link didn't work": "ఆ లింక్ పనిచేయలేదు",
    "Email links can only be used once and expire after a while. If you already confirmed your email, just sign in. To reset a password, request a new link with": "ఈమెయిల్ లింక్‌లు ఒక్కసారే పనిచేస్తాయి, కొంత సమయం తర్వాత గడువు ముగుస్తుంది. ఇప్పటికే ఈమెయిల్ నిర్ధారించి ఉంటే, సైన్ ఇన్ చేయండి. పాస్‌వర్డ్ రీసెట్ కోసం కొత్త లింక్ అడగండి:",
    "Please try again.": "దయచేసి మళ్ళీ ప్రయత్నించండి.",

    // ---- Staff access ----
    "Managing staff needs an internet connection.": "సిబ్బంది నిర్వహణకు ఇంటర్నెట్ కనెక్షన్ అవసరం.",
    "Only the boutique owner can manage staff access.": "బొటిక్ యజమాని మాత్రమే సిబ్బంది యాక్సెస్‌ను నిర్వహించగలరు.",
    "No staff accounts yet.": "ఇంకా సిబ్బంది ఖాతాలు లేవు.",
    "Owner": "యజమాని",
    "Approved": "ఆమోదించబడింది",
    "Removed": "తొలగించబడింది",
    "Waiting": "వేచి ఉంది",
    "Approve": "ఆమోదించండి",
    "Remove": "తొలగించండి",

    // ---- Profile photo ----
    "Invalid Photo": "చెల్లని ఫోటో",
    "Please choose a PNG, JPG, or WEBP image file.": "దయచేసి PNG, JPG లేదా WEBP ఫోటో ఫైల్ ఎంచుకోండి.",
    "Photo Upload Failed": "ఫోటో అప్‌లోడ్ విఫలమైంది",
    "Could not read image file.": "ఫోటో ఫైల్ చదవలేకపోయాము.",
    "Invalid image format.": "చెల్లని ఫోటో ఫార్మాట్.",
    "Profile photo": "ప్రొఫైల్ ఫోటో",
    "View photo": "ఫోటో చూడండి",
    "Upload / change profile picture": "ప్రొఫైల్ ఫోటో అప్‌లోడ్ / మార్చండి",
    "Upload or change profile picture": "ప్రొఫైల్ ఫోటో అప్‌లోడ్ లేదా మార్చండి",

    // ---- Add client / measurement editors ----
    "Add client": "కస్టమర్‌ను చేర్చండి",
    "Name and phone number are required. You can add or change measurements any time.": "పేరు, ఫోన్ నంబర్ తప్పనిసరి. కొలతలు ఎప్పుడైనా చేర్చవచ్చు లేదా మార్చవచ్చు.",
    "← Back": "← వెనక్కి",
    "— None —": "— ఏదీ లేదు —",
    "Edit details": "వివరాలు సవరించండి",
    "Save client": "కస్టమర్‌ను సేవ్ చేయండి",
    "Cancel": "రద్దు చేయండి",
    "Close": "మూసివేయండి",
    "Clear": "క్లియర్",
    "Filter clients": "కస్టమర్లను ఫిల్టర్ చేయండి",
    "Pant Style": "ప్యాంట్ రకం",
    "Gare": "గేర్",
    "Loose": "లూజ్",
    "Dress": "డ్రెస్",
    "Custom Title": "కస్టమ్ పేరు",
    "e.g., Anarkali / Bridal Blouse Extra Measures": "ఉదా., అనార్కలి / బ్రైడల్ బ్లౌజ్ అదనపు కొలతలు",
    "Measurement Unit": "కొలత యూనిట్",
    "Inches (in)": "అంగుళాలు (in)",
    "Centimeters (cm)": "సెంటీమీటర్లు (cm)",
    "All other customers are already linked, or no other customers exist yet. Use": "మిగతా కస్టమర్లందరూ ఇప్పటికే లింక్ అయ్యారు, లేదా ఇంకా వేరే కస్టమర్లు లేరు. దీన్ని ఉపయోగించండి:",
    "to create a new relative record.": "— కొత్త బంధువు రికార్డ్ సృష్టించడానికి.",

    // Relations (stored in English, shown in Telugu)
    "Relative": "బంధువు",
    "Mother": "తల్లి",
    "Father": "తండ్రి",
    "Wife": "భార్య",
    "Husband": "భర్త",
    "Daughter": "కూతురు",
    "Son": "కొడుకు",
    "Sister": "సోదరి",
    "Brother": "సోదరుడు",
    "Spouse": "జీవిత భాగస్వామి",

    // ---- Backups ----
    "Backup restored": "బ్యాకప్ పునరుద్ధరించబడింది",
    "Backup downloaded": "బ్యాకప్ డౌన్‌లోడ్ అయ్యింది",
    "Keep this file somewhere safe, such as your PC or Google Drive.": "ఈ ఫైల్‌ను మీ PC లేదా Google Drive వంటి సురక్షిత చోట ఉంచండి.",
    "This is not a FitFolio backup file.": "ఇది FitFolio బ్యాకప్ ఫైల్ కాదు.",
    "Restore failed": "పునరుద్ధరణ విఫలమైంది",
    "Device backups": "పరికరం బ్యాకప్‌లు",
    "No device backups yet. One is made automatically every 12 hours.": "ఇంకా పరికరం బ్యాకప్‌లు లేవు. ప్రతి 12 గంటలకు ఒకటి ఆటోమేటిక్‌గా తయారవుతుంది.",
    "Restore from a device backup": "పరికరం బ్యాకప్ నుండి పునరుద్ధరించండి",
    "Pick a backup. Restoring only adds missing or older records. Nothing is deleted.": "బ్యాకప్ ఎంచుకోండి. పునరుద్ధరణ లేని లేదా పాత రికార్డులను మాత్రమే చేర్చుతుంది. ఏదీ తొలగించబడదు.",

    // ---- Share measurement link (staff) ----
    "Measurement link": "కొలతల లింక్",
    "Ask client for measurements": "కస్టమర్‌ను కొలతలు అడగండి",
    "Share measurement link": "కొలతల లింక్ షేర్ చేయండి",
    "Clients can't open this link yet.": "కస్టమర్లు ఈ లింక్‌ను ఇంకా తెరవలేరు.",
    "Put the app online first (for example on Netlify or GitHub Pages) and send links from there.": "ముందు యాప్‌ను ఆన్‌లైన్‌లో పెట్టండి (ఉదా., Netlify లేదా GitHub Pages), అక్కడి నుండి లింక్‌లు పంపండి.",
    "Garments": "దుస్తులు",
    "— choose one or more": "— ఒకటి లేదా ఎక్కువ ఎంచుకోండి",
    "Link": "లింక్",
    "Choose at least one garment": "కనీసం ఒక దుస్తు ఎంచుకోండి",
    "Copy link": "లింక్ కాపీ చేయండి",
    "Share via…": "దీని ద్వారా షేర్ చేయండి…",
    "Creating link…": "లింక్ సృష్టిస్తోంది…",
    "The link you already sent still works. Choose garments to make another link.": "మీరు ఇప్పటికే పంపిన లింక్ ఇంకా పనిచేస్తుంది. మరో లింక్ కోసం దుస్తులు ఎంచుకోండి.",
    "New link for this selection. The link you already sent still works for what it asked for.": "ఈ ఎంపికకు కొత్త లింక్. మీరు ఇప్పటికే పంపిన లింక్ అది అడిగిన వాటికి ఇంకా పనిచేస్తుంది.",
    "Link copied — it's now locked. Changing the garments will make a new link.": "లింక్ కాపీ అయ్యింది — ఇప్పుడు లాక్ అయ్యింది. దుస్తులు మారిస్తే కొత్త లింక్ వస్తుంది.",
    "You're offline — connect to the internet to create a link.": "మీరు ఆఫ్‌లైన్‌లో ఉన్నారు — లింక్ సృష్టించడానికి ఇంటర్నెట్‌కు కనెక్ట్ అవ్వండి.",
    "Couldn't create the link. Please try again.": "లింక్ సృష్టించలేకపోయాము. దయచేసి మళ్ళీ ప్రయత్నించండి.",
    "Close this request without a new link?": "కొత్త లింక్ లేకుండా ఈ అభ్యర్థనను మూసివేయాలా?",
    "The client asked for a new link. Closing the request removes it from this profile and no new link is sent.": "కస్టమర్ కొత్త లింక్ అడిగారు. అభ్యర్థనను మూసివేస్తే అది ఈ ప్రొఫైల్ నుండి తొలగిపోతుంది, కొత్త లింక్ పంపబడదు.",
    "Keep request": "అభ్యర్థన ఉంచండి",
    "Close request": "అభ్యర్థన మూసివేయండి",
    "Client asked for a new link · Waiting for your approval": "కస్టమర్ కొత్త లింక్ అడిగారు · మీ ఆమోదం కోసం వేచి ఉంది",
    "Client submitted · Waiting for your review": "కస్టమర్ పంపారు · మీ సమీక్ష కోసం వేచి ఉంది",
    "Client says something is wrong and asked for a new link": "ఏదో తప్పు ఉందని కస్టమర్ చెప్పి, కొత్త లింక్ అడిగారు",
    "Close without link": "లింక్ లేకుండా మూసివేయండి",
    "Approve & send new link": "ఆమోదించి కొత్త లింక్ పంపండి",
    "Dismiss": "తిరస్కరించండి",
    "Approve & Save": "ఆమోదించి సేవ్ చేయండి",
    "Waiting for review": "సమీక్ష కోసం వేచి ఉంది",
    "New link requested": "కొత్త లింక్ అడిగారు",
    "Notifications": "నోటిఫికేషన్లు",
    "Client request": "కస్టమర్ అభ్యర్థన"
  };

  // Messages with numbers / names. "$1" etc. carry the captured parts across.
  const PATTERNS = [
    [/^Saved (\d+) clients and (\d+) measurement sheets\.$/, "$1 కస్టమర్లు, $2 కొలతల షీట్లు సేవ్ అయ్యాయి."],
    [/^Added (\d+) records and updated (\d+) older ones\.$/, "$1 రికార్డులు చేర్చబడ్డాయి, $2 పాత రికార్డులు అప్‌డేట్ అయ్యాయి."],
    [/^(\d+) were already up to date\. Nothing was deleted\.$/, "$1 ఇప్పటికే తాజాగా ఉన్నాయి. ఏదీ తొలగించబడలేదు."],
    [/^Added (\d+) records and updated (\d+) older ones\. (\d+) were already up to date\. Nothing was deleted\.$/,
      "$1 రికార్డులు చేర్చబడ్డాయి, $2 పాత రికార్డులు అప్‌డేట్ అయ్యాయి. $3 ఇప్పటికే తాజాగా ఉన్నాయి. ఏదీ తొలగించబడలేదు."],
    [/^Saved (\d+) clients and (\d+) measurement sheets\. Keep this file somewhere safe, such as your PC or Google Drive\.$/,
      "$1 కస్టమర్లు, $2 కొలతల షీట్లు సేవ్ అయ్యాయి. ఈ ఫైల్‌ను మీ PC లేదా Google Drive వంటి సురక్షిత చోట ఉంచండి."],
    [/^(.+) · (\d+) clients$/, "$1 · $2 కస్టమర్లు"],
    [/^Works once · expires in (\d+) days$/, "ఒక్కసారే పనిచేస్తుంది · $1 రోజుల్లో గడువు ముగుస్తుంది"],
    [/^Send (.+) a link to fill in their measurements\. What they send shows up in their profile for you to approve\.$/,
      "$1 కి వారి కొలతలు నింపడానికి లింక్ పంపండి. వారు పంపినవి మీ ఆమోదం కోసం వారి ప్రొఫైల్‌లో కనిపిస్తాయి."],
    [/^WhatsApp opened for (.+)$/, "$1 కోసం WhatsApp తెరవబడింది"],
    [/^Link shared with (.+)$/, "$1 తో లింక్ పంచుకున్నారు"],
    [/^(.+) — the link works once and expires in (\d+) days\.$/, "$1 — లింక్ ఒక్కసారే పనిచేస్తుంది, $2 రోజుల్లో గడువు ముగుస్తుంది."],
    [/^Sent (.+)$/, "పంపినది: $1"],
    [/^Note: (.+)$/, "గమనిక: $1"],
    [/^(Saved|Dismissed) earlier · Client asked for a new link · Waiting for your approval$/,
      (m, s) => `${s === "Saved" ? "ముందే సేవ్ చేశారు" : "ముందే తిరస్కరించారు"} · కస్టమర్ కొత్త లింక్ అడిగారు · మీ ఆమోదం కోసం వేచి ఉంది`],
    [/^(\d+) items could not sync\. First: (.+)$/, "$1 అంశాలు సింక్ కాలేదు. మొదటిది: $2"],
    [/^(\d+) measurements?$/, "$1 కొలతలు"]
  ];

  const isTelugu = () => typeof currentLang !== "undefined" && currentLang === "te";

  function translate(text) {
    const core = text.trim();
    if (!core) return null;
    if (Object.prototype.hasOwnProperty.call(PHRASES, core)) return text.replace(core, PHRASES[core]);
    for (const [re, rep] of PATTERNS) {
      if (re.test(core)) return text.replace(core, core.replace(re, rep));
    }
    return null;
  }
  // For code that builds strings outside the page (e.g. a WhatsApp message): tx("English").
  window.tx = (english) => (isTelugu() ? (translate(String(english)) ?? english) : english);

  const ATTRS = ["placeholder", "aria-label", "title"];
  const textOrig = new WeakMap();   // text node -> { en, te }
  const attrOrig = new WeakMap();   // element   -> { attr: { en, te } }
  const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "NOSCRIPT", "CODE", "PRE"]);

  function handleText(node) {
    const parent = node.parentElement;
    if (!parent || SKIP.has(parent.nodeName) || parent.isContentEditable) return;
    const rec = textOrig.get(node);
    if (rec && node.nodeValue !== rec.te && node.nodeValue !== rec.en) textOrig.delete(node); // code changed it
    const current = textOrig.get(node);
    if (isTelugu()) {
      if (current && node.nodeValue === current.te) return;
      const en = current ? current.en : node.nodeValue;
      const te = translate(en);
      if (te == null) return;
      textOrig.set(node, { en, te });
      node.nodeValue = te;
    } else if (current && node.nodeValue === current.te) {
      node.nodeValue = current.en;
    }
  }

  function handleAttrs(el) {
    let rec = attrOrig.get(el);
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const val = el.getAttribute(a);
      const r = rec && rec[a];
      if (r && val !== r.te && val !== r.en) delete rec[a];
      const cur = rec && rec[a];
      if (isTelugu()) {
        if (cur && val === cur.te) continue;
        const en = cur ? cur.en : val;
        const te = translate(en);
        if (te == null) continue;
        if (!rec) { rec = {}; attrOrig.set(el, rec); }
        rec[a] = { en, te };
        el.setAttribute(a, te);
      } else if (cur && val === cur.te) {
        el.setAttribute(a, cur.en);
      }
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) { handleText(root); return; }
    if (root.nodeType !== Node.ELEMENT_NODE || SKIP.has(root.nodeName)) return;
    handleAttrs(root);
    const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: (n) => (n.nodeType === Node.ELEMENT_NODE && SKIP.has(n.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
    });
    let n;
    while ((n = it.nextNode())) {
      if (n.nodeType === Node.TEXT_NODE) handleText(n); else handleAttrs(n);
    }
  }

  // Re-check whatever the app adds or changes, so dialogs and redrawn screens follow the language.
  let pending = new Set();
  let scheduled = false;
  const flush = () => {
    scheduled = false;
    const nodes = pending; pending = new Set();
    nodes.forEach(walk);
  };
  const observer = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === "childList") m.addedNodes.forEach(n => pending.add(n));
      else pending.add(m.target);
    }
    if (!scheduled && pending.size) { scheduled = true; queueMicrotask(flush); }
  });
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  // Called by applyLanguage() in app.js whenever the language changes.
  window.applyPhraseTranslations = () => walk(document.body);
  walk(document.body);
})();
