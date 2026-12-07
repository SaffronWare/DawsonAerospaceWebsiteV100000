/* =========================================================
   DAC — site behaviour (shared by every page)

   Photos: every photo's URL (and, for sponsors, name/link) lives
   in one shared manifest committed to the repo at
   assets/photo-manifest.json. Visitors read it straight from
   raw.githubusercontent.com; admin.html writes it through the
   /api/upload serverless function. See README.md.
   ========================================================= */

// Must match the repo api/upload.js writes to.
const MANIFEST_REPO = { owner: "SaffronWare", repo: "DawsonAerospaceWebsiteV100000", branch: "main" };
const MANIFEST_PATH = "assets/photo-manifest.json";

// Every photo slot on the site. To add one: add it here, then put an
// element with data-photo-slot="<id>" in the page. admin.html picks it up.
const SLOT_REGISTRY = [
  { group: "Who We Are", slots: [
    { id: "who-we-are", label: "Team / shop photo", folder: "site" }
  ]},
  { group: "Avionics", slots: [
    { id: "avionics-current-1", label: "Current project — main photo", folder: "projects" },
    { id: "avionics-current-2", label: "Current project — photo 2", folder: "projects" },
    { id: "avionics-current-3", label: "Current project — photo 3", folder: "projects" },
    { id: "avionics-future-1", label: "Next project — wide photo", folder: "projects" }
  ]},
  { group: "Formula SAE", slots: [
    { id: "formula-frc-current-1", label: "Current project — main photo", folder: "projects" },
    { id: "formula-frc-current-2", label: "Current project — photo 2", folder: "projects" },
    { id: "formula-frc-current-3", label: "Current project — photo 3", folder: "projects" },
    { id: "formula-frc-future-1", label: "Next project — wide photo", folder: "projects" }
  ]},
  { group: "Rocketry", slots: [
    { id: "rocketry-current-1", label: "Current project — main photo", folder: "projects" },
    { id: "rocketry-current-2", label: "Current project — photo 2", folder: "projects" },
    { id: "rocketry-current-3", label: "Current project — photo 3", folder: "projects" },
    { id: "rocketry-future-1", label: "Next project — wide photo", folder: "projects" }
  ]},
  { group: "Launch Canada", slots: [
    { id: "launch-canada-1", label: "Main photo", folder: "projects" },
    { id: "launch-canada-2", label: "Photo 2", folder: "projects" },
    { id: "launch-canada-3", label: "Photo 3", folder: "projects" },
    { id: "launch-canada-future-1", label: "Next project — wide photo", folder: "projects" }
  ]},
  { group: "Donate", slots: [
    { id: "donate", label: "Donate section photo", folder: "site" }
  ]},
  { group: "Partners", slots: [
    { id: "sponsor-1", label: "Sponsor 1", folder: "sponsors", sponsor: true },
    { id: "sponsor-2", label: "Sponsor 2", folder: "sponsors", sponsor: true },
    { id: "sponsor-3", label: "Sponsor 3", folder: "sponsors", sponsor: true },
    { id: "sponsor-4", label: "Sponsor 4", folder: "sponsors", sponsor: true },
    { id: "sponsor-5", label: "Sponsor 5", folder: "sponsors", sponsor: true },
    { id: "sponsor-6", label: "Sponsor 6", folder: "sponsors", sponsor: true }
  ]}
];

const DAC = (() => {
  const THEME_KEY = "dac_theme";
  const ADMIN_KEY = "dac_admin_password";
  let manifest = {};

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  const PLACEHOLDER_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5.5-5.5L3 19"/></svg>`;

  /* ---------- manifest ---------- */
  async function fetchManifest() {
    const { owner, repo, branch } = MANIFEST_REPO;
    const url = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${MANIFEST_PATH}?t=${Date.now()}`;
    try {
      const res = await fetch(url, { cache: "no-store" });
      return res.ok ? await res.json() : {};
    } catch (e) {
      console.error("Could not load photo manifest", e);
      return {};
    }
  }
  const slotUrl = (id) => (manifest[id] && manifest[id].url) || "";
  const sponsorMeta = (id) => ({ name: (manifest[id] || {}).name || "", link: (manifest[id] || {}).link || "" });

  /* ---------- theme (dark by default) ---------- */
  function initTheme() {
    const btn = $("#theme-toggle");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

  /* ---------- header: mobile menu, scrolled state, current page ---------- */
  function initHeader() {
    const header = $(".site-header");
    const toggle = $("#nav-toggle");
    const menu = $("#mobile-nav");
    if (!header) return;

    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 24 || (menu && menu.classList.contains("open")));
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (toggle && menu) {
      toggle.addEventListener("click", () => {
        const open = menu.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(open));
        onScroll();
      });
      $$("a", menu).forEach((a) => a.addEventListener("click", () => {
        menu.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        onScroll();
      }));
    }

    const page = location.pathname.split("/").pop() || "index.html";
    $$(".main-nav a, .mobile-nav a").forEach((a) => {
      if (a.getAttribute("href") === page) a.setAttribute("aria-current", "page");
    });
  }

  /* ---------- hero photo: assets/photo1.jpg (or .png) ---------- */
  function initHeroPhoto() {
    const img = $("#hero-img");
    if (!img) return;
    img.addEventListener("error", () => {
      if (!img.dataset.triedPng) { img.dataset.triedPng = "1"; img.src = "assets/photo1.png"; }
      else img.remove();
    });
  }

  /* ---------- fill every [data-photo-slot] ---------- */
  function renderPhotoSlots() {
    $$("[data-photo-slot]").forEach((el) => {
      const url = slotUrl(el.dataset.photoSlot);
      const label = el.dataset.photoLabel || "Photo";
      el.innerHTML = url
        ? `<img src="${escapeHtml(url)}" alt="${escapeHtml(label)}" loading="lazy" decoding="async">`
        : `<div class="slot-empty">${PLACEHOLDER_SVG}<span>${escapeHtml(label)}</span></div>`;
    });
  }

  /* ---------- sponsors: logo + name + link, hidden when empty ---------- */
  function renderSponsors() {
    $$("[data-sponsor-slot]").forEach((card) => {
      const id = card.dataset.sponsorSlot;
      const meta = sponsorMeta(id);
      const hasLogo = !!slotUrl(id);
      card.classList.toggle("is-empty", !hasLogo && !meta.name);

      const nameEl = $("[data-sponsor-name]", card);
      if (nameEl) nameEl.textContent = meta.name;

      const img = $("img", card);
      if (img && meta.name) img.alt = `${meta.name} logo`;

      if (meta.link) {
        card.setAttribute("href", meta.link);
        card.setAttribute("target", "_blank");
        card.setAttribute("rel", "noopener");
      } else {
        card.removeAttribute("href");
      }
    });
  }

  /* ---------- programs: tabs ---------- */
  function initProgramTabs() {
    const tabs = $$(".program-tab");
    if (!tabs.length) return;
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        $("#" + t.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", (e) => {
        const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (dir) { e.preventDefault(); select(tabs[(i + dir + tabs.length) % tabs.length], true); }
      });
    });
    select(tabs[0]);
  }

  /* ---------- reveal-on-scroll ---------- */
  function initReveal() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach((el) => el.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach((el) => io.observe(el));
  }

  /* ---------- games page overlay ---------- */
  function initGameOverlay() {
    const overlay = $("#game-overlay");
    if (!overlay) return;
    const frame = $("#game-overlay-frame");
    const title = $("#game-overlay-title");
    const close = () => { overlay.classList.remove("open"); frame.src = "about:blank"; document.body.style.overflow = ""; };
    $$("[data-game-src]").forEach((btn) => btn.addEventListener("click", () => {
      frame.src = btn.dataset.gameSrc;
      title.textContent = btn.dataset.gameTitle || "";
      overlay.classList.add("open");
      document.body.style.overflow = "hidden";
    }));
    $("#game-overlay-close").addEventListener("click", close);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && overlay.classList.contains("open")) close(); });
  }

  /* =========================================================
     Admin — photo manager (admin.html only)
     ========================================================= */
  function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(",")[1]);
      reader.onerror = () => reject(new Error("Could not read file"));
      reader.readAsDataURL(file);
    });
  }

  async function callPhotoApi(payload) {
    const password = sessionStorage.getItem(ADMIN_KEY) || "";
    const res = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, password })
    });
    let data;
    try { data = await res.json(); } catch (e) { throw new Error("The upload endpoint isn't reachable here — use the live site."); }
    if (!res.ok) throw new Error(data.error || "Request failed");
    return data;
  }

  function slotCardHtml(slot) {
    const meta = slot.sponsor ? sponsorMeta(slot.id) : null;
    return `
      <div class="slot-card card" data-slot-card="${slot.id}">
        <div>
          <div class="slot-card-title">${escapeHtml(slot.label)}</div>
          <div class="slot-card-id">${slot.id}</div>
        </div>
        <div class="photo-slot${slot.sponsor ? " fit-contain" : ""}" data-photo-slot="${slot.id}" data-photo-label="${escapeHtml(slot.label)}"></div>
        ${slot.sponsor ? `
        <div class="sponsor-fields">
          <input type="text" placeholder="Sponsor name" aria-label="Sponsor name" data-sponsor-name-input value="${escapeHtml(meta.name)}">
          <input type="url" placeholder="https://sponsor-website.com" aria-label="Sponsor website" data-sponsor-link-input value="${escapeHtml(meta.link)}">
        </div>` : ""}
        <input type="file" accept="image/*" class="slot-card-file" aria-label="Choose photo for ${escapeHtml(slot.label)}" data-slot-file>
        <div class="slot-card-actions">
          <button class="btn btn-primary btn-sm" data-slot-upload>Upload</button>
          <button class="btn btn-ghost btn-sm" data-slot-clear ${slotUrl(slot.id) ? "" : "disabled"}>Remove</button>
        </div>
        <div class="slot-card-status" data-slot-status role="status"></div>
      </div>`;
  }

  function renderAdminPhotoManager() {
    const root = $("#photo-manager");
    if (!root) return;

    const pw = $("#admin-password");
    if (pw) {
      pw.value = sessionStorage.getItem(ADMIN_KEY) || "";
      pw.addEventListener("input", () => sessionStorage.setItem(ADMIN_KEY, pw.value));
    }

    root.innerHTML = SLOT_REGISTRY.map((group) => `
      <section class="photo-manager-group">
        <div class="photo-manager-group-title">${escapeHtml(group.group)} <span>${group.slots.length} slot${group.slots.length > 1 ? "s" : ""}</span></div>
        <div class="slot-manager-grid">${group.slots.map(slotCardHtml).join("")}</div>
      </section>`).join("");

    renderPhotoSlots();

    const refresh = async () => { manifest = await fetchManifest(); renderPhotoSlots(); };

    SLOT_REGISTRY.flatMap((g) => g.slots).forEach((slot) => {
      const card = $(`[data-slot-card="${slot.id}"]`, root);
      const fileInput = $("[data-slot-file]", card);
      const uploadBtn = $("[data-slot-upload]", card);
      const clearBtn = $("[data-slot-clear]", card);
      const statusEl = $("[data-slot-status]", card);
      const nameInput = $("[data-sponsor-name-input]", card);
      const linkInput = $("[data-sponsor-link-input]", card);

      const setStatus = (text, kind = "") => { statusEl.textContent = text; statusEl.className = "slot-card-status " + kind; };

      if (slot.sponsor) {
        const saveMeta = async () => {
          setStatus("Saving…");
          try {
            await callPhotoApi({ action: "meta", slotId: slot.id, name: nameInput.value.trim(), link: linkInput.value.trim() });
            await refresh();
            setStatus("Saved.", "ok");
          } catch (err) { setStatus(`Failed: ${err.message}`, "warn"); }
        };
        nameInput.addEventListener("change", saveMeta);
        linkInput.addEventListener("change", saveMeta);
      }

      uploadBtn.addEventListener("click", async () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return setStatus("Choose a file first.", "warn");
        uploadBtn.disabled = true;
        setStatus(`Uploading ${file.name}…`);
        try {
          const base64 = await readFileAsBase64(file);
          await callPhotoApi({ action: "upload", slotId: slot.id, filename: file.name, base64, folder: slot.folder });
          await refresh();
          clearBtn.disabled = false;
          fileInput.value = "";
          setStatus("Uploaded — live for everyone.", "ok");
        } catch (err) { setStatus(`Failed: ${err.message}`, "warn"); }
        finally { uploadBtn.disabled = false; }
      });

      clearBtn.addEventListener("click", async () => {
        if (!confirm(`Remove the photo from "${slot.label}"? The file stays in the repo.`)) return;
        clearBtn.disabled = true;
        setStatus("Removing…");
        try {
          await callPhotoApi({ action: "clear", slotId: slot.id });
          await refresh();
          setStatus("Removed for everyone.", "ok");
        } catch (err) { setStatus(`Failed: ${err.message}`, "warn"); clearBtn.disabled = false; }
      });
    });
  }

  /* ---------- init ---------- */
  async function init() {
    document.documentElement.classList.add("js");
    initTheme();
    initHeader();
    initHeroPhoto();
    initProgramTabs();
    initReveal();
    initGameOverlay();

    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();

    if ($("[data-photo-slot]") || $("#photo-manager")) {
      manifest = await fetchManifest();
      renderPhotoSlots();
      renderSponsors();
      renderAdminPhotoManager();
    }
  }

  return { init };
})();

document.addEventListener("DOMContentLoaded", DAC.init);
