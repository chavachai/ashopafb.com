// ================= DEVICE BACKUPS =================
// Layer of protection that lives on each device, independent of the cloud database:
//  * Automatic snapshots of all FitFolio data in a separate on-device database
//    ("FitFolioBackups"), taken at most every 12 hours, keeping the newest 14.
//  * "Download Backup" saves a complete JSON file you can keep anywhere (PC, Drive, email).
//  * "Restore Backup" merges a backup file or snapshot back in. Restoring never deletes or
//    overwrites newer data: it only adds records that are missing or older on this device,
//    and then uploads them to the cloud.
(function () {
  if (typeof Dexie === "undefined" || typeof db === "undefined") return;

  const BACKUP_TABLES = ["customers", "measurements", "customMeasurements", "customerLinks", "users"];
  const SNAPSHOT_EVERY_MS = 12 * 60 * 60 * 1000;
  const SNAPSHOTS_TO_KEEP = 14;

  const backupDb = new Dexie("FitFolioBackups");
  backupDb.version(1).stores({ snapshots: "++id, takenAt" });

  function ts(iso) {
    const n = new Date(iso || 0).getTime();
    return Number.isFinite(n) ? n : 0;
  }

  function esc(str) {
    return typeof escapeHtml === "function" ? escapeHtml(str) : String(str ?? "");
  }

  async function collectAllData() {
    const tables = {};
    const counts = {};
    for (const name of BACKUP_TABLES) {
      const rows = await db[name].toArray();
      tables[name] = rows;
      counts[name] = rows.length;
    }
    return { tables, counts };
  }

  function totalCount(counts) {
    return Object.values(counts || {}).reduce((a, b) => a + b, 0);
  }

  async function takeDeviceSnapshot(reason = "auto") {
    const { tables, counts } = await collectAllData();
    if (totalCount(counts) === 0) return null;
    const takenAt = new Date().toISOString();
    const id = await backupDb.snapshots.add({ takenAt, reason, counts, tables });
    const all = await backupDb.snapshots.orderBy("takenAt").toArray();
    if (all.length > SNAPSHOTS_TO_KEEP) {
      await backupDb.snapshots.bulkDelete(all.slice(0, all.length - SNAPSHOTS_TO_KEEP).map(s => s.id));
    }
    return id;
  }

  async function maybeAutoSnapshot() {
    try {
      const last = await backupDb.snapshots.orderBy("takenAt").last();
      if (!last || Date.now() - ts(last.takenAt) > SNAPSHOT_EVERY_MS) {
        await takeDeviceSnapshot("auto");
      }
    } catch (err) {
      console.warn("[FitFolio backup] snapshot failed", err);
    }
  }

  // Weekly Google Drive backups (tools/google-drive-backup.gs) contain the cloud tables as
  // they are stored online. Convert them with the same mapping the sync uses.
  function cloudBackupToDeviceTables(cloud) {
    const conv = (rows, fn) => (Array.isArray(rows) && typeof fn === "function" ? rows.map(fn) : []);
    return {
      customers: conv(cloud.customers, typeof mapCloudCustomer === "function" ? mapCloudCustomer : null),
      measurements: conv(cloud.measurements, typeof mapCloudMeasurement === "function" ? mapCloudMeasurement : null),
      customMeasurements: conv(cloud.custom_measurements, typeof mapCloudCustomMeasurement === "function" ? mapCloudCustomMeasurement : null),
      customerLinks: conv(cloud.customer_links, typeof mapCloudLink === "function" ? mapCloudLink : null),
      users: conv(cloud.boutique_users, typeof mapCloudUser === "function" ? mapCloudUser : null)
    };
  }

  // Merge records back in. Never deletes; never replaces a newer record on this device.
  async function mergeTables(tables) {
    const summary = { added: 0, updated: 0, skipped: 0 };
    for (const name of BACKUP_TABLES) {
      const rows = Array.isArray(tables?.[name]) ? tables[name] : [];
      if (!rows.length) continue;
      await db.transaction("rw", db[name], async () => {
        const locals = await db[name].bulkGet(rows.map(r => r.id));
        const toPut = [];
        rows.forEach((rec, i) => {
          if (!rec || !rec.id) return;
          const local = locals[i];
          if (!local) {
            toPut.push({ ...rec, syncStatus: "pending" });
            summary.added++;
          } else if (ts(rec.updatedAt) > ts(local.updatedAt)) {
            toPut.push({ ...local, ...rec, syncStatus: "pending" });
            summary.updated++;
          } else {
            summary.skipped++;
          }
        });
        if (toPut.length) await db[name].bulkPut(toPut);
      });
    }
    return summary;
  }

  async function afterRestore(summary) {
    if (typeof updateQueueStatus === "function") await updateQueueStatus();
    if (typeof scheduleBackgroundSync === "function") scheduleBackgroundSync(100);
    if (typeof refreshHubStats === "function") { try { await refreshHubStats(); } catch (_) {} }
    if (document.getElementById("archiveView")?.classList.contains("active") && typeof renderArchiveDirectory === "function") {
      await renderArchiveDirectory();
    }
    await showDialog({
      title: "Backup restored",
      bodyHtml: `<p>Added ${summary.added} records and updated ${summary.updated} older ones. ` +
        `${summary.skipped} were already up to date. Nothing was deleted.</p>`,
      badgeType: "ok"
    });
  }

  window.downloadFitfolioBackup = async function () {
    const { tables, counts } = await collectAllData();
    const payload = {
      app: "FitFolio",
      format: 1,
      exportedAt: new Date().toISOString(),
      counts,
      tables
    };
    const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fitfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    localStorage.setItem("fitfolio_last_file_backup", payload.exportedAt);
    await takeDeviceSnapshot("manual");
    await showDialog({
      title: "Backup downloaded",
      bodyHtml: `<p>Saved ${counts.customers} clients and ${counts.measurements + counts.customMeasurements} measurement sheets. ` +
        `Keep this file somewhere safe, such as your PC or Google Drive.</p>`,
      badgeType: "ok"
    });
  };

  window.openRestoreBackupFile = function () {
    let input = document.getElementById("fitfolioRestoreFileInput");
    if (!input) {
      input = document.createElement("input");
      input.type = "file";
      input.accept = "application/json,.json";
      input.id = "fitfolioRestoreFileInput";
      input.style.display = "none";
      input.addEventListener("change", async (e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        try {
          const data = JSON.parse(await file.text());
          if (!data || data.app !== "FitFolio" || !data.tables) throw new Error("This is not a FitFolio backup file.");
          await takeDeviceSnapshot("before-restore");
          const tables = data.source === "cloud" ? cloudBackupToDeviceTables(data.tables) : data.tables;
          await afterRestore(await mergeTables(tables));
        } catch (err) {
          await showDialog({ title: "Restore failed", bodyHtml: `<p>${esc(err.message || err)}</p>`, badgeType: "err" });
        }
      });
      document.body.appendChild(input);
    }
    input.click();
  };

  window.openDeviceSnapshots = async function () {
    const snaps = (await backupDb.snapshots.orderBy("takenAt").reverse().toArray()).slice(0, 6);
    if (!snaps.length) {
      await showDialog({ title: "Device backups", bodyHtml: "<p>No device backups yet. One is made automatically every 12 hours.</p>", badgeType: "info" });
      return;
    }
    const fmt = (iso) => (typeof formatDateTime === "function" ? formatDateTime(iso) : iso);
    const choice = await showDialog({
      title: "Restore from a device backup",
      bodyHtml: "<p>Pick a backup. Restoring only adds missing or older records. Nothing is deleted.</p>",
      badgeType: "info",
      buttons: [
        ...snaps.map(s => ({
          label: `${fmt(s.takenAt)} · ${s.counts?.customers ?? 0} clients`,
          value: s.id,
          primary: false
        })),
        { label: "Cancel", value: false, primary: true }
      ]
    });
    if (!choice) return;
    const snap = await backupDb.snapshots.get(choice);
    if (!snap) return;
    await takeDeviceSnapshot("before-restore");
    await afterRestore(await mergeTables(snap.tables));
  };

  window.takeFitfolioDeviceSnapshot = takeDeviceSnapshot;

  setTimeout(maybeAutoSnapshot, 8000);
  setInterval(maybeAutoSnapshot, 60 * 60 * 1000);
})();
