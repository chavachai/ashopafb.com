// Sample clients for trying the app with a realistic amount of data.
// They are stored on this device only: every record carries isSample, and sync never
// uploads a sample client or anything attached to one (see pushPendingTable in app.js).
//
//   Add 50:   open the app with  ?sample=add      (or run addSampleClients(50) in the console)
//   Remove:   open the app with  ?sample=remove   (or run removeSampleClients())
(function () {
  const FIRST = ["Lakshmi", "Priya", "Anjali", "Divya", "Kavya", "Meena", "Sravani", "Swathi", "Padma", "Radha",
    "Sneha", "Bhavana", "Harika", "Keerthi", "Lavanya", "Madhuri", "Navya", "Pooja", "Ramya", "Sindhu",
    "Tejaswini", "Usha", "Vani", "Yamini", "Aarav", "Rohit", "Kiran", "Suresh", "Arjun", "Vikram"];
  const LAST = ["Reddy", "Rao", "Sharma", "Naidu", "Chowdary", "Varma", "Patel", "Iyer", "Gupta", "Kumar",
    "Prasad", "Murthy", "Shetty", "Menon", "Pillai"];
  const MALE = new Set(["Aarav", "Rohit", "Kiran", "Suresh", "Arjun", "Vikram"]);
  const GARMENTS = ["Frock", "Blouse", "Dress", "Pant", "Lehanga", "Tops"];

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const rand = (min, max) => Math.round((min + Math.random() * (max - min)) * 2) / 2; // to the half inch

  function sampleValues(garment) {
    const fields = (typeof GARMENT_TEMPLATES !== "undefined" && GARMENT_TEMPLATES[garment]) || [];
    const values = {};
    // Fill most fields, leave a few blank so the "x of y measured" counts vary.
    fields.forEach((f) => { if (Math.random() < 0.75) values[f] = rand(8, 44); });
    return values;
  }

  window.addSampleClients = async function (count = 50) {
    const base = Date.now();
    const customers = [];
    const measurements = [];
    for (let i = 0; i < count; i++) {
      const id = crypto.randomUUID();
      const firstName = pick(FIRST);
      const updated = new Date(base - Math.floor(Math.random() * 120) * 86400000 - i * 60000).toISOString();
      customers.push({
        id,
        firstName,
        lastName: pick(LAST),
        preferredName: "",
        phone: `9${Math.floor(100000000 + Math.random() * 899999999)}`,
        email: "",
        address: "",
        zipCode: "",
        gender: MALE.has(firstName) ? "male" : "female",
        birthYear: new Date().getFullYear() - Math.floor(8 + Math.random() * 50),
        photoUrl: "",
        createdAt: updated,
        updatedAt: updated,
        deletedAt: null,
        isSample: true,
        syncStatus: "local-sample"
      });
      // About 1 in 5 clients has no garments yet; the rest have 1–5.
      const n = Math.random() < 0.2 ? 0 : 1 + Math.floor(Math.random() * 5);
      [...GARMENTS].sort(() => Math.random() - 0.5).slice(0, n).forEach((garmentType) => {
        measurements.push({
          id: crypto.randomUUID(),
          customerId: id,
          garmentType,
          recordKey: `${id}:${garmentType}`,
          unit: "in",
          values: sampleValues(garmentType),
          notes: Math.random() < 0.2 ? "Sample note: loose fit at the waist." : "",
          createdAt: updated,
          updatedAt: updated,
          isSample: true,
          syncStatus: "local-sample"
        });
      });
    }
    await db.transaction("rw", db.customers, db.measurements, async () => {
      await db.customers.bulkPut(customers);
      await db.measurements.bulkPut(measurements);
    });
    if (typeof renderArchiveDirectory === "function") await renderArchiveDirectory();
    console.info(`[Sample clients] Added ${count} clients and ${measurements.length} garments (this device only).`);
    return count;
  };

  window.removeSampleClients = async function () {
    const ids = await db.customers.filter((c) => c.isSample).primaryKeys();
    const idSet = new Set(ids);
    await db.transaction("rw", db.customers, db.measurements, db.customMeasurements, db.customerLinks, async () => {
      await db.customers.bulkDelete(ids);
      await db.measurements.filter((m) => m.isSample || idSet.has(m.customerId)).delete();
      await db.customMeasurements.filter((m) => idSet.has(m.customerId)).delete();
      await db.customerLinks.filter((l) => idSet.has(l.customerAId) || idSet.has(l.customerBId)).delete();
    });
    if (typeof renderArchiveDirectory === "function") await renderArchiveDirectory();
    if (typeof updateQueueStatus === "function") await updateQueueStatus();
    console.info(`[Sample clients] Removed ${ids.length} sample clients.`);
    return ids.length;
  };

  // ?sample=add / ?sample=remove, then drop the flag from the address so a reload doesn't repeat it.
  const params = new URLSearchParams(location.search);
  const action = params.get("sample");
  if (action === "add" || action === "remove") {
    params.delete("sample");
    try {
      history.replaceState(null, "", location.pathname + (params.toString() ? `?${params}` : "") + location.hash);
    } catch { /* some browsers refuse this on file:// pages; the samples are still added */ }
    window.addEventListener("load", () => {
      (action === "add" ? window.addSampleClients(50) : window.removeSampleClients()).catch((err) =>
        console.error("[Sample clients]", err));
    });
  }
})();
