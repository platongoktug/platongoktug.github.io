/**
 * Sezonda — form arka ucu (Google Apps Script)
 *
 * KURULUM (bir kere, ~5 dakika):
 *  1. Google Drive'da yeni bir Google E-Tablo aç, adı "Sezonda".
 *  2. Uzantılar → Apps Script. Açılan editördeki her şeyi sil, bu dosyanın tamamını yapıştır, kaydet.
 *  3. Üstten "kurulum" fonksiyonunu seç → Çalıştır → izinleri onayla. (Sekmeleri ve başlıkları oluşturur.)
 *  4. Dağıt → Yeni dağıtım → Tür: Web uygulaması
 *       Yürütme: Ben   ·   Erişim: Herkes   → Dağıt
 *  5. Verilen ".../exec" ile biten URL'yi sezonda/sezonda.js içindeki API_URL'ye yapıştır.
 *
 * GÜNLÜK KULLANIM:
 *  - Yeni ilan/başvuru gelince e-posta alırsın.
 *  - "Ilanlar" sekmesinde bir ilanı yayınlamak için "Onay" sütununa EVET yaz.
 *    Yayından kaldırmak için boşalt ya da HAYIR yaz.
 *  - Telefon ve e-posta asla sitede gösterilmez.
 */

const BILDIRIM = true; // yeni kayıtta e-posta gönderilsin mi

const ILAN_BASLIK = ["Tarih", "ID", "Onay", "Isletme", "Sektor", "Pozisyon", "Kisi", "Bolge", "Baslangic",
  "Konaklama", "Yemek", "Ucret", "Aciklama", "Yetkili", "Telefon", "Eposta"];
const ADAY_BASLIK = ["Tarih", "Ad", "Telefon", "Pozisyon", "Bolge", "Baslangic", "Konaklama", "Diller",
  "Deneyim", "Not", "Ilan ID", "Durum"];

function kurulum() {
  const ss = SpreadsheetApp.getActive();
  [["Ilanlar", ILAN_BASLIK], ["Adaylar", ADAY_BASLIK]].forEach(([ad, baslik]) => {
    const sh = ss.getSheetByName(ad) || ss.insertSheet(ad);
    sh.getRange(1, 1, 1, baslik.length).setValues([baslik]).setFontWeight("bold");
    sh.setFrozenRows(1);
  });
  const ilk = ss.getSheetByName("Sayfa1") || ss.getSheetByName("Sheet1");
  if (ilk && ss.getSheets().length > 2) ss.deleteSheet(ilk);
}

function temiz(v, max) {
  v = String(v || "").trim().slice(0, max || 500);
  return /^[=+\-@]/.test(v) ? "'" + v : v; // formül enjeksiyonunu önle
}

function doPost(e) {
  const p = (e && e.parameter) || {};
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActive();
    const now = new Date();
    if (p.tur === "isveren") {
      if (!p.isletme || !p.pozisyon || !p.telefon) return json({ ok: false });
      const id = "S" + Utilities.formatDate(now, "Europe/Istanbul", "yyMMddHHmmss");
      ss.getSheetByName("Ilanlar").appendRow([now, id, "", temiz(p.isletme, 120), temiz(p.sektor, 60), temiz(p.pozisyon, 120),
        Math.max(1, parseInt(p.kisi, 10) || 1), temiz(p.bolge, 60), temiz(p.baslangic, 10), temiz(p.konaklama, 5), temiz(p.yemek, 5),
        temiz(p.ucret, 120), temiz(p.aciklama, 1500), temiz(p.yetkili, 120), temiz(p.telefon, 30), temiz(p.eposta, 120)]);
      bildir("Yeni ilan: " + p.pozisyon + " · " + p.isletme, p);
    } else if (p.tur === "aday") {
      if (!p.ad || !p.telefon) return json({ ok: false });
      ss.getSheetByName("Adaylar").appendRow([now, temiz(p.ad, 120), temiz(p.telefon, 30), temiz(p.pozisyon, 120), temiz(p.bolge, 60),
        temiz(p.baslangic, 10), temiz(p.konaklama, 5), temiz(p.diller, 200), temiz(p.deneyim, 300), temiz(p.not, 1500),
        temiz(p.ilan_id, 20), "Yeni"]);
      bildir("Yeni aday: " + p.ad + " · " + p.pozisyon, p);
    } else {
      return json({ ok: false });
    }
    return json({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  if (!e || !e.parameter || e.parameter.action !== "ilanlar") return json({ ok: true });
  const rows = SpreadsheetApp.getActive().getSheetByName("Ilanlar").getDataRange().getValues().slice(1);
  const ilanlar = rows
    .filter(r => String(r[2]).trim().toUpperCase() === "EVET")
    .reverse()
    .map(r => ({
      id: r[1], isletme: r[3], sektor: r[4], pozisyon: r[5], kisi: r[6], bolge: r[7],
      baslangic: r[8] instanceof Date ? Utilities.formatDate(r[8], "Europe/Istanbul", "yyyy-MM") : String(r[8]),
      konaklama: r[9], yemek: r[10], ucret: r[11], aciklama: r[12],
      // Yetkili, telefon ve e-posta bilerek gönderilmiyor.
    }));
  return json({ ilanlar });
}

function bildir(konu, p) {
  if (!BILDIRIM) return;
  const govde = Object.keys(p).filter(k => k !== "kvkk" && k !== "yas18")
    .map(k => k + ": " + p[k]).join("\n");
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), "[Sezonda] " + konu,
    govde + "\n\nE-tablo: " + SpreadsheetApp.getActive().getUrl());
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
