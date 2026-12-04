/* Uji regresi stempel Manager pada mode Lembur Driver (unggah foto, hapus latar, tampil di surat, geser, PDF, halaman Excel).
   Jalankan:  NODE_PATH=$(npm root -g) node tests/driver-stempel-regression.js */
const { chromium } = require("playwright");
const path = require("path"), fs = require("fs");
const URL_ = "file://" + path.join(path.resolve(__dirname, ".."), "index.html");
let pass = 0, fail = 0;
const ok = (n, c, i = "") => { (c ? pass++ : fail++); console.log((c ? "LULUS  " : "GAGAL  ") + n + (c ? "" : "  " + i)); };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1366, height: 1500 } });
  const errs = []; const page = await ctx.newPage();
  page.on("pageerror", e => errs.push("pageerror: " + e.message));
  page.on("console", m => { if (m.type() === "error") errs.push("console: " + m.text()); });
  await page.goto(URL_); await page.waitForSelector("#form [data-k=name]");
  await page.click("#lsD"); await page.waitForTimeout(400);
  /* foto stempel sintetis: kertas keabu-abuan bergradasi + stempel biru melingkar */
  const jpg = await page.evaluate(() => { const c = document.createElement("canvas"); c.width = 900; c.height = 640; const x = c.getContext("2d"); const g = x.createLinearGradient(0, 0, 900, 640); g.addColorStop(0, "#efefec"); g.addColorStop(1, "#d6d6d2"); x.fillStyle = g; x.fillRect(0, 0, 900, 640);
    x.strokeStyle = "#2840aa"; x.fillStyle = "#2840aa"; x.lineWidth = 12; x.beginPath(); x.arc(450, 320, 230, 0, 7); x.stroke(); x.lineWidth = 5; x.beginPath(); x.arc(450, 320, 195, 0, 7); x.stroke(); x.font = "bold 42px sans-serif"; x.textAlign = "center"; x.fillText("PT PLN (PERSERO)", 450, 310); x.fillText("ULTG PAREPARE", 450, 365); return c.toDataURL("image/jpeg", 0.9).split(",")[1]; });
  const buf = Buffer.from(jpg, "base64");
  const letter = (n = 1) => page.evaluate(n => { DVDB.settings.mgrNama = "SAMSU ALAM"; dvBatch = Array.from({ length: n }, (_, i) => ({ ...dvBlank(), driver: "ANDI", tanggal: "2026-11-0" + (3 + i), mulai: "16:30", selesai: "21:00", tujuan: "Antar jemput", pemberiName: "ICHSAN" })); dvIdx = 0; dvCur = dvBatch[0]; dvEnter(); }, n);
  const images = async () => { const dl = page.waitForEvent("download", { timeout: 30000 }); await page.click("#dv-bPdf"); try { await page.getByText("Lanjutkan", { exact: true }).click({ timeout: 1500 }); } catch (e) {} const d = await dl; return (fs.readFileSync(await d.path()).toString("latin1").match(/\/Subtype\s*\/Image/g) || []).length; };
  await letter(2); await page.waitForTimeout(300);
  ok("S1 tanpa stempel: surat tidak memuat item stempel dan tidak ada gambar stempel di panel", await page.evaluate(() => !dvLayout(dvCur, dvSet0()).some(e => e.key === "ST") && !document.querySelector('#dv-sheets .sgb[data-p="ST"]')));
  const img0 = await images();
  await page.click('#dv-tabs button[data-t="se"]'); await page.setInputFiles("#dv-stFile", { name: "stempel.jpg", mimeType: "image/jpeg", buffer: buf }); await page.waitForTimeout(1500);
  const r = await page.evaluate(async () => { const S = DVDB.settings, im = await dvStMuat(S.stempel), c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d"); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let t = 0, o = 0; for (let i = 3; i < d.length; i += 4) { if (d[i] < 10) t++; else if (d[i] > 200) o++; } return { png: /^data:image\/png/.test(S.stempel), ar: S.stempelAr, t: t / (d.length / 4), o: o / (d.length / 4), ctl: !document.getElementById("dv-stCtl").hidden, a0: d[3] }; });
  ok("S2 foto stempel menjadi PNG transparan: latar kertas hilang, tinta tetap, kontrol pengaturan tampil", r.png && r.ar > 0.8 && r.ar < 1.6 && r.a0 === 0 && r.t > 0.3 && r.o > 0.03 && r.ctl, JSON.stringify(r));
  ok("S3 stempel tampil di blok Mengetahui (mengikuti Manager) dan berada di atas tanda tangan Manager", await page.evaluate(() => { const L = dvLayout(dvCur, dvSet0()), iM = L.findIndex(e => e.key === "M"), iS = L.findIndex(e => e.key === "ST"), M = L[iM], S = L[iS]; return iS > iM && Math.abs(S.cx - M.cx) < 60 && Math.abs(S.cy - M.cy) < 60 && !!document.querySelector('#dv-sheets .lw[data-i="0"] .sgb[data-p="ST"]'); }));
  const a0 = await page.evaluate(() => DVDB.settings.stempel.length);
  await page.evaluate(() => { const e = document.getElementById("dv-stS"); e.value = 95; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); }); await page.waitForTimeout(700);
  ok("S4 slider 'Hapus latar kertas' memproses ulang dari foto asli dan tersimpan", await page.evaluate(a => DVDB.settings.stempel.length !== a && JSON.parse(localStorage.getItem("driver.v1") || "{}").settings.stempelS === 95, a0));
  ok("S5 'Ukuran awal' mengubah lebar stempel pada surat", await page.evaluate(() => { const e = document.getElementById("dv-stW"); e.value = 120; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); return dvLayout(dvCur, dvSet0()).find(x => x.key === "ST").w === 120; }));
  await page.click('#dv-tabs button[data-t="in"]'); await page.waitForTimeout(250);
  const st = page.locator('#dv-sheets .lw[data-i="0"] .sgb[data-p="ST"]'); await st.scrollIntoViewIfNeeded(); let bx = await st.boundingBox();
  await page.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await page.mouse.down(); await page.mouse.move(bx.x + bx.width / 2 - 40, bx.y + bx.height / 2 + 25, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(200);
  ok("S6 stempel digeser langsung di surat: posisi tersimpan per surat, surat lain tidak ikut berubah", await page.evaluate(() => { const o = dvBatch[0].sigPos && dvBatch[0].sigPos.ST; const o2 = dvBatch[1].sigPos && dvBatch[1].sigPos.ST; return !!o && Math.abs(o.x) + Math.abs(o.y) > 3 && !o2; }));
  bx = await st.boundingBox(); await page.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await page.mouse.wheel(0, -400); await page.waitForTimeout(150);
  ok("S7 roda mouse di atas stempel mengubah ukurannya", await page.evaluate(() => dvBatch[0].sigPos.ST.s > 1));
  const img1 = await images();
  ok("S8 PDF memuat gambar stempel (jumlah gambar PDF bertambah)", img1 > img0, img0 + " -> " + img1);
  ok("S9 secara bawaan stempel tidak dipasang di halaman 2 (Excel)", await page.evaluate(() => !dvXlPages(dvBatch)[0].items.some(e => e.k === "g" && e.key === "ST")));
  await page.click('#dv-tabs button[data-t="se"]'); await page.locator("#dv-stXl").scrollIntoViewIfNeeded(); await page.check("#dv-stXl"); await page.waitForTimeout(300);
  ok("S10 opsi 'Pasang juga di halaman 2' memasang stempel di Daftar Hadir Excel", await page.evaluate(() => dvXlPages(dvBatch)[0].items.some(e => e.k === "g" && e.key === "ST") && !!document.querySelector("#dv-sheets .lw.xl img.dv-xg")));
  await page.locator("#dv-stDel").scrollIntoViewIfNeeded(); await page.click("#dv-stDel"); await page.getByText("Lanjutkan", { exact: true }).click({ timeout: 2000 }); await page.waitForTimeout(300);
  ok("S11 Hapus stempel membersihkan pengaturan dan posisi per surat, stempel hilang dari surat dan halaman Excel", await page.evaluate(() => !DVDB.settings.stempel && !DVDB.settings.stempelOrig && !dvLayout(dvCur, dvSet0()).some(e => e.key === "ST") && !(dvBatch[0].sigPos && dvBatch[0].sigPos.ST) && !dvXlPages(dvBatch)[0].items.some(e => e.key === "ST")));
  ok("S12 tidak ada error JS selama seluruh uji stempel", errs.length === 0, errs.join("|"));
  await browser.close();
  console.log(`\nRingkasan: ${pass} lulus, ${fail} gagal`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error("UJI BERHENTI:", e); process.exit(2); });
