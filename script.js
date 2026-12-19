// ---- Ayarlar / Settings ----
const GITHUB_USER = "platongoktug";
const HIDE_REPOS = ["platongoktug.github.io", "platongoktug", "test", "testt"]; // listede gösterilmeyecek repolar

// ---- Çeviriler / Translations (TR metinler HTML'de, EN burada) ----
const EN = {
  skip: "Skip to content",
  nav_about: "About", nav_exp: "Experience", nav_projects: "Projects", nav_contact: "Contact",
  status: "Fethiye, Muğla · Open to opportunities",
  lead: "Business Administration student working where finance, operations and digitalization meet. In my spare time I build automation, software and AI-focused projects.",
  cta_contact: "Get in touch",
  f_study: "Major", f_study_v: "Business Admin., senior",
  f_uni: "University", f_grad: "Graduation", f_lang: "Languages", f_lang_v: "English (B1)",
  about_1: "I'm a senior at Muğla Sıtkı Koçman University, Fethiye Faculty of Business. I've gained experience in finance and operations in banking, in legal affairs and the consumer arbitration board in the public sector, and in hands-on operations in tourism.",
  about_2: "I enjoy the technical side too: I hold IT fundamentals certificates and work on side projects that make processes more efficient through automation, software and AI tools.",
  t1: "Finance & Banking", t2: "Operations", t3: "Digitalization", t4: "Process automation",
  t5: "Customer relations", t6: "IT support", t7: "Contract law",
  e1_when: "Jul – Aug 2026", e1_role: "Finance / Operations Intern",
  e1_desc: "Took part in the branch's finance and operations processes and saw day-to-day banking and customer-focused service up close.",
  e2_when: "May 2025 – Jun 2026", e2_role: "Mooring Assistant & Bellboy",
  e2_desc: "Worked in marina and hotel operations: welcoming guests, berthing boats and coordinating daily on-site work; helped the business hire 15 staff.",
  e3_when: "Sep – Oct 2025", e3_role: "Legal Affairs & Consumer Arbitration Board Intern",
  e3_desc: "Supported applications and case files in legal affairs and consumer arbitration board processes at a public institution.",
  edu_h: "Education", edu_v: "Fethiye Faculty of Business · Business Administration (BA)",
  edu_when: "Expected graduation: 2027",
  cert_h: "Certificates", c4: "Contract Management Law", verify: "Verify ↗",
  m_kicker: "Team project · Iceberg X",
  m_desc: "An open-source security and privacy platform that checks a small business's website from the outside, without harming it, and explains the result in plain English. I built it in a two-person team at Iceberg Digital's Iceberg X initiative and led the project. The free check is live: a form, e-mail confirmation, passive checks and two PDF reports, one for the owner and one for the developer.",
  m_t1: "1,400+ automated tests", m_t2: "MIT licence",
  m_live: "Try the live version →",
  m_alt: "Mercury Ward free website check form",
  f_kicker: "Featured project",
  f_desc: "Type a ticker and get a sourced, rule-based report for a BIST or US stock from 7 public data sources. A one-click desktop app, a command-line tool and an AI-agent skill. It explains the data and deliberately gives no investment advice.",
  f_t1: "7 data sources", f_t2: "TMS 29 quarterly maths", f_t3: "47 automated tests", f_t4: "TR / EN report",
  f_cta: "View on GitHub →", f_origin: "Where it started: n8n + local AI + Notion →",
  f_alt: "Stock Snapshot report: fundamentals score box and charts for THYAO",
  proj_intro: "My public GitHub repositories, pulled in automatically.",
  proj_all: "See all repositories on GitHub →",
  contact_lead: "Reach out about opportunities and collaborations in finance, operations, digitalization or office/administrative roles.",
};
const TERMINAL = {
  tr: ["whoami  →  işletme öğrencisi", "skills --list  →  finans · operasyon · otomasyon", "status  →  yeni fırsatlara açık"],
  en: ["whoami  →  business student", "skills --list  →  finance · ops · automation", "status  →  open to opportunities"],
};
const UI = {
  tr: { repos: "repo", followers: "takipçi", empty: "Henüz herkese açık repo yok — yakında burada.", error: "Repolar şu an yüklenemedi.", noDesc: "Açıklama eklenmemiş.", updated: "güncellendi" },
  en: { repos: "repos", followers: "followers", empty: "No public repositories yet — coming soon.", error: "Couldn't load repositories right now.", noDesc: "No description yet.", updated: "updated" },
};

// ---- Dil / Language ----
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
};
const nodes = [...document.querySelectorAll("[data-i18n]")];
const TR = Object.fromEntries(nodes.map(n => [n.dataset.i18n, n.textContent]));
let lang = store.get("lang") || "tr";

function applyLang() {
  const dict = lang === "en" ? EN : TR;
  nodes.forEach(n => { const v = dict[n.dataset.i18n]; if (v) n.textContent = v; });
  document.querySelectorAll("[data-i18n-alt]").forEach(n => {
    n.dataset.trAlt = n.dataset.trAlt || n.alt;
    n.alt = lang === "en" ? (EN[n.dataset.i18nAlt] || n.alt) : n.dataset.trAlt;
  });
  document.documentElement.lang = lang;
  document.getElementById("langBtn").textContent = lang === "en" ? "TR" : "EN";
  renderStats(); renderRepos(); restartTyping();
}
document.getElementById("langBtn").addEventListener("click", () => {
  lang = lang === "en" ? "tr" : "en"; store.set("lang", lang); applyLang();
});

// ---- Terminal yazma efekti ----
let typeTimer;
function restartTyping() {
  clearTimeout(typeTimer);
  const el = document.getElementById("typed");
  const lines = TERMINAL[lang];
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = lines[0]; return; }
  let li = 0, ci = 0, del = false;
  (function tick() {
    const line = lines[li];
    el.textContent = line.slice(0, ci);
    if (!del && ci < line.length) { ci++; typeTimer = setTimeout(tick, 45); }
    else if (!del) { del = true; typeTimer = setTimeout(tick, 1800); }
    else if (ci > 0) { ci--; typeTimer = setTimeout(tick, 18); }
    else { del = false; li = (li + 1) % lines.length; typeTimer = setTimeout(tick, 300); }
  })();
}

// ---- GitHub ----
const LANG_COLORS = { JavaScript: "#f1e05a", TypeScript: "#3178c6", Python: "#3572A5", HTML: "#e34c26", CSS: "#563d7c", Java: "#b07219", "C#": "#178600", Go: "#00ADD8", Shell: "#89e051", PHP: "#4F5D95", Dockerfile: "#384d54", Vue: "#41b883", Jupyter: "#DA5B0B" };
let ghUser = null, ghRepos = null, ghError = false;

async function cached(url, key) {
  try { const c = JSON.parse(sessionStorage.getItem(key)); if (c && Date.now() - c.t < 10 * 60e3) return c.d; } catch {}
  const r = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
  if (!r.ok) throw new Error(r.status);
  const d = await r.json();
  try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d })); } catch {}
  return d;
}

async function loadGitHub() {
  try {
    [ghUser, ghRepos] = await Promise.all([
      cached(`https://api.github.com/users/${GITHUB_USER}`, "gh_user"),
      cached(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`, "gh_repos"),
    ]);
  } catch { ghError = true; }
  renderStats(); renderRepos();
}

function renderStats() {
  const el = document.getElementById("ghStats");
  if (!ghUser) { el.textContent = ""; return; }
  const t = UI[lang];
  el.innerHTML = `<span><b>${ghUser.public_repos}</b> ${t.repos}</span><span><b>${ghUser.followers}</b> ${t.followers}</span><span>@${GITHUB_USER}</span>`;
}

function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

function renderRepos() {
  const box = document.getElementById("repos");
  if (!ghRepos && !ghError) return;
  const t = UI[lang];
  if (ghError) { box.innerHTML = `<div class="empty">${t.error}</div>`; return; }
  const list = ghRepos
    .filter(r => !r.fork && !r.archived && !HIDE_REPOS.includes(r.name))
    .sort((a, b) => (b.stargazers_count - a.stargazers_count) || (new Date(b.pushed_at) - new Date(a.pushed_at)))
    .slice(0, 9);
  if (!list.length) { box.innerHTML = `<div class="empty">${t.empty}</div>`; return; }
  const fmt = new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "tr-TR", { month: "short", year: "numeric" });
  box.innerHTML = list.map(r => `
    <a class="repo" href="${esc(r.html_url)}" target="_blank" rel="noopener">
      <h3>${esc(r.name)}</h3>
      <p>${esc(r.description || t.noDesc)}</p>
      <div class="meta">
        ${r.language ? `<span><i class="lang-dot" style="background:${LANG_COLORS[r.language] || "#8fa39a"}"></i>${esc(r.language)}</span>` : ""}
        ${r.stargazers_count ? `<span>★ ${r.stargazers_count}</span>` : ""}
        <span>${t.updated} ${fmt.format(new Date(r.pushed_at))}</span>
      </div>
    </a>`).join("");
}

// ---- Görünürken belirme efekti ----
const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: 0.12 }) : null;
document.querySelectorAll(".section").forEach(s => { if (io) { s.classList.add("reveal"); io.observe(s); } });

document.getElementById("year").textContent = new Date().getFullYear();
applyLang();
loadGitHub();
