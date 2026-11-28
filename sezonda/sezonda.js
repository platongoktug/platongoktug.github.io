// =====================================================================
// AYAR: Google Apps Script'i yayınlayınca aldığın "Web uygulaması URL'si"ni
// buraya yapıştır (…/exec ile biter). Boş kaldıkça formlar kapalı durur.
// =====================================================================
const API_URL = "";

const SECTORS = ["Tümü", "Otel & pansiyon", "Restoran & bar", "Marina & tekne", "Tur & aktivite", "Beach club", "Mağaza", "Diğer"];
let jobs = [];
let activeSector = "Tümü";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const monthFmt = new Intl.DateTimeFormat("tr-TR", { month: "long", year: "numeric" });
function fmtMonth(v) {
  if (!v) return "";
  const d = new Date(String(v).length === 7 ? v + "-01" : v);
  return isNaN(d) ? String(v) : monthFmt.format(d);
}

// ---------- Sekmeler ----------
function showTab(type) {
  $$(".tabs [role=tab]").forEach(t => t.setAttribute("aria-selected", String(t.id === "tab-" + type)));
  $("#panel-aday").hidden = type !== "aday";
  $("#panel-isveren").hidden = type !== "isveren";
}
$$(".tabs [role=tab]").forEach(t => t.addEventListener("click", () => showTab(t.id.replace("tab-", ""))));
$$("[data-tab]").forEach(a => a.addEventListener("click", () => showTab(a.dataset.tab)));

// ---------- Filtreler ----------
function renderFilters() {
  const present = new Set(jobs.map(j => j.sektor));
  const list = SECTORS.filter(s => s === "Tümü" || present.has(s));
  $("#filters").innerHTML = jobs.length > 3
    ? list.map(s => `<button type="button" aria-pressed="${s === activeSector}">${esc(s)}</button>`).join("")
    : "";
  $$("#filters button").forEach(b => b.addEventListener("click", () => { activeSector = b.textContent; renderFilters(); renderJobs(); }));
}

// ---------- İlanlar ----------
function renderJobs(state) {
  const box = $("#jobs");
  if (state === "loading") { box.innerHTML = `<div class="empty">İlanlar yükleniyor…</div>`; return; }
  const list = jobs.filter(j => activeSector === "Tümü" || j.sektor === activeSector);
  if (!list.length) {
    box.innerHTML = `<div class="empty"><strong>2027 sezonu ilanları yakında burada.</strong>
      İşletmeler personel ilanlarını şimdiden gönderebilir; iş arıyorsan başvurunu bırak, uygun ilan çıktığında sana ulaşalım.</div>`;
    return;
  }
  box.innerHTML = list.map(j => {
    const meta = [j.bolge, j.kisi > 1 ? `${j.kisi} kişi` : "", fmtMonth(j.baslangic) && `Başlangıç: ${fmtMonth(j.baslangic)}`,
      j.konaklama === "Var" ? "Konaklama var" : "", j.yemek === "Var" ? "Yemek var" : "", j.ucret].filter(Boolean);
    return `<article class="job">
      <span class="sector">${esc(j.sektor)}</span>
      <h3>${esc(j.pozisyon)}</h3>
      <p class="biz">${esc(j.isletme)}</p>
      <div class="meta">${meta.map(m => `<span>${esc(m)}</span>`).join("")}</div>
      <p class="desc">${esc(j.aciklama)}</p>
      <a class="btn" href="#formlar" data-apply="${esc(j.id)}">Başvur</a>
    </article>`;
  }).join("");
  $$("[data-apply]").forEach(a => a.addEventListener("click", () => chooseJob(a.dataset.apply)));
}

function chooseJob(id) {
  const j = jobs.find(x => String(x.id) === String(id));
  if (!j) return;
  showTab("aday");
  $("#ilanId").value = j.id;
  const c = $("#chosen");
  c.innerHTML = `<span>Başvurulan ilan: ${esc(j.pozisyon)} · ${esc(j.isletme)}</span><button type="button">Kaldır</button>`;
  c.hidden = false;
  $("button", c).addEventListener("click", () => { $("#ilanId").value = ""; c.hidden = true; });
}

async function loadJobs() {
  if (!API_URL) { renderJobs(); return; }
  renderJobs("loading");
  try {
    const r = await fetch(API_URL + "?action=ilanlar");
    const d = await r.json();
    jobs = Array.isArray(d.ilanlar) ? d.ilanlar : [];
  } catch { jobs = []; }
  renderFilters(); renderJobs();
}

// ---------- Formlar ----------
function validate(form) {
  let ok = true;
  $$("[required]", form).forEach(el => {
    const bad = el.type === "checkbox" ? !el.checked : !el.value.trim() || !el.checkValidity();
    el.classList.toggle("invalid", bad);
    if (bad && ok) { el.focus(); ok = false; }
  });
  return ok;
}

$$("form[data-type]").forEach(form => {
  const btn = $("button[type=submit]", form);
  const status = $(".status", form);
  if (!API_URL) { btn.disabled = true; $("#notice").hidden = false; }
  form.addEventListener("input", e => e.target.classList.remove("invalid"));
  form.addEventListener("submit", async e => {
    e.preventDefault();
    status.className = "status"; status.textContent = "";
    if (!API_URL) return;
    if (form.website.value) return; // bot tuzağı
    if (!validate(form)) { status.className = "status err"; status.textContent = "Lütfen işaretli alanları doldur."; return; }
    const data = new URLSearchParams(new FormData(form));
    data.delete("website");
    data.set("tur", form.dataset.type);
    btn.disabled = true; status.textContent = "Gönderiliyor…";
    try {
      await fetch(API_URL, { method: "POST", mode: "no-cors", body: data });
      status.className = "status ok";
      status.textContent = form.dataset.type === "isveren"
        ? "Teşekkürler! İlanın kontrol edildikten sonra yayına alınacak."
        : "Teşekkürler! Başvurun bize ulaştı, uygun bir iş çıktığında WhatsApp'tan dönüş yapacağız.";
      form.reset();
      $("#ilanId").value = ""; $("#chosen").hidden = true;
    } catch {
      status.className = "status err";
      status.textContent = "Bir sorun oluştu, lütfen tekrar dene.";
    } finally { btn.disabled = false; }
  });
});

loadJobs();
