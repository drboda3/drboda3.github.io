/* =========================================================
   Abdelrahman Hassan — Portfolio SPA Engine
   Hash routes: #work, #digital, #about, #archive, #project/<slug>
   ========================================================= */

(function () {
  const PROFILE = window.PROFILE;
  const PROJECTS = window.PROJECTS;
  const brandProjects = PROJECTS.filter((p) => p.collection === "brand");
  const logoProjects = PROJECTS.filter((p) => p.collection === "logos");
  const digitalProjects = PROJECTS.filter((p) => p.collection === "digital");

  const appEl = document.getElementById("app");
  const loaderEl = document.getElementById("loader");
  const loaderCount = document.getElementById("loader-count");
  const loaderProgress = document.getElementById("loader-progress");
  const curtainEl = document.getElementById("transition");
  const curtainEyebrow = document.getElementById("transition-eyebrow");
  const curtainTitle = document.getElementById("transition-title");
  const themeToggle = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-label");
  const contactModal = document.getElementById("contact-modal");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const totalCountLabel = document.getElementById("total-count-label");

  if (totalCountLabel) {
    totalCountLabel.textContent = `${PROJECTS.length} projects`;
  }

  let activeDeckIndex = 0;
  let mistPaused = false;
  let digitalFilter = "All";
  let archiveFilter = "All";
  let isFirstRender = true;
  let wheelLock = false;
  let autoPlayTimer = null;
  let autoResumeTimer = null;
  let isUserInteracting = false;
  const isMobileViewport = () => window.matchMedia("(max-width: 768px)").matches;

  let arcPos = 0;
  let arcRafId = null;
  let arcLastTime = 0;

  function stopAutoPlay() {
    if (autoPlayTimer) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
    if (arcRafId) {
      cancelAnimationFrame(arcRafId);
      arcRafId = null;
    }
    if (autoResumeTimer) {
      clearTimeout(autoResumeTimer);
      autoResumeTimer = null;
    }
  }

  function startAutoPlay() {
    stopAutoPlay();
    const isWork = !location.hash || location.hash === "#work";
    if (!isWork || isUserInteracting || document.hidden || contactModal.open) return;
    arcLastTime = performance.now();
    const tick = (now) => {
      if (isUserInteracting || document.hidden || contactModal.open) {
        arcRafId = null;
        return;
      }
      if (!document.getElementById("deck-track")) {
        stopAutoPlay();
        return;
      }
      const dt = Math.min(0.05, (now - arcLastTime) / 1000);
      arcLastTime = now;
      const total = brandProjects.length;
      if (total > 0) {
        arcPos = (arcPos + dt * 0.34) % total;
        positionDeckCards();
      }
      arcRafId = requestAnimationFrame(tick);
    };
    arcRafId = requestAnimationFrame(tick);
  }

  function pauseAutoPlayTemporarily(delayMs = 2400) {
    stopAutoPlay();
    autoResumeTimer = setTimeout(() => {
      isUserInteracting = false;
      startAutoPlay();
    }, delayMs);
  }

  /* ---------------- Preloader ---------------- */
  function runPreloader() {
    let pct = 0;
    const step = () => {
      pct = Math.min(100, pct + Math.floor(Math.random() * 14) + 9);
      loaderCount.textContent = String(pct).padStart(2, "0");
      loaderProgress.style.width = `${pct}%`;
      if (pct < 100) {
        setTimeout(step, 38);
      } else {
        setTimeout(() => {
          loaderEl.classList.add("is-done");
        }, 200);
      }
    };
    step();
  }

  /* ---------------- Live Cairo Clock ---------------- */
  function updateClock() {
    const el = document.getElementById("cairo-time");
    if (!el) return;
    try {
      const now = new Date();
      el.textContent = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Cairo",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).format(now);
    } catch {
      el.textContent = new Date().toTimeString().slice(0, 5);
    }
  }
  updateClock();
  setInterval(updateClock, 15000);

  /* ---------------- Theme Toggle ---------------- */
  const savedTheme = localStorage.getItem("ah-theme") || "dark";
  applyTheme(savedTheme);

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeLabel.textContent = theme === "dark" ? "LIGHT" : "DARK";
    localStorage.setItem("ah-theme", theme);
  }

  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
  });

  /* ---------------- Contact Modal ---------------- */
  function openContact() {
    closeMobileMenu();
    if (contactModal && typeof contactModal.showModal === "function") {
      contactModal.showModal();
    }
  }

  document.getElementById("open-contact").addEventListener("click", openContact);
  document.getElementById("mobile-contact-btn").addEventListener("click", openContact);
  document.getElementById("close-contact").addEventListener("click", () => contactModal.close());
  contactModal.addEventListener("click", (e) => {
    if (e.target === contactModal) contactModal.close();
  });

  /* ---------------- Mobile Menu ---------------- */
  function closeMobileMenu() {
    mobileDrawer.classList.remove("is-open");
    mobileDrawer.setAttribute("aria-hidden", "true");
  }

  mobileMenuBtn.addEventListener("click", () => {
    const open = mobileDrawer.classList.toggle("is-open");
    mobileDrawer.setAttribute("aria-hidden", String(!open));
  });

  mobileDrawer.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", closeMobileMenu);
  });

  /* ---------------- Scroll Reveal ---------------- */
  function observeReveals() {
    const items = document.querySelectorAll(".scroll-reveal");
    if (!items.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min(idx * 45, 220)}ms`;
      io.observe(el);
    });
  }

  /* ---------------- Footer Helper ---------------- */
  function renderFooter() {
    return `
      <footer class="site-footer">
        <span>${PROFILE.fullName.toUpperCase()} © 2026</span>
        <span>AI VISUAL DESIGNER &amp; DIGITAL CREATOR</span>
        <a href="#work">BACK TO WORK ↑</a>
      </footer>
    `;
  }

  /* ---------------- #work View (3D Curved Stack) ---------------- */
  function renderMistRows() {
    const marks = PROFILE.brandMist;
    const makeRow = (offset) => {
      const rotated = [...marks.slice(offset), ...marks.slice(0, offset)];
      const doubled = [...rotated, ...rotated];
      return `
        <div class="mist-track">
          ${doubled
            .map(
              (m) =>
                `<span class="mist-mark" tabindex="0">${
                  m.isAr ? `<span class="ar-mark">${m.label}</span>` : m.label
                }${m.ar ? ` <span class="ar-mark">${m.ar}</span>` : ""}</span>`
            )
            .join("")}
        </div>
      `;
    };
    return [makeRow(0), makeRow(6), makeRow(12)].join("");
  }

  function renderWorkSwitch(active) {
    return `
      <div class="work-switch-wrap ${active === "work" ? "" : "is-page-switch"}">
        <div class="work-switch">
          <a href="#work" class="${active === "work" ? "is-current" : ""}">BRAND &amp; SOCIAL <span class="count">${brandProjects.length}</span></a>
          <a href="#logos" class="${active === "logos" ? "is-current" : ""}">LOGOS <span class="count">${logoProjects.length}</span></a>
          <a href="#digital" class="${active === "digital" ? "is-current" : ""}">WEB &amp; APPS <span class="count">${digitalProjects.length}</span></a>
          <a href="#reels" class="${active === "reels" ? "is-current" : ""}">REELS <span class="count">5</span></a>
        </div>
      </div>
    `;
  }

  function renderWorkView() {
    const p = brandProjects[activeDeckIndex];
    appEl.innerHTML = `
      <section class="work-stage" id="work-stage" aria-label="Selected Works Showcase">
        <div class="brand-mist ${mistPaused ? "is-paused" : ""}" id="brand-mist" aria-hidden="true">
          ${renderMistRows()}
        </div>

        ${renderWorkSwitch("work")}

        <div class="deck-viewport" id="deck-viewport">
          <div class="deck-track" id="deck-track">
            ${brandProjects
              .map(
                (proj, idx) => `
                  <article class="deck-card ${idx === activeDeckIndex ? "is-active" : ""}" data-index="${idx}" data-slug="${proj.slug}">
                    ${window.renderArtwork(proj)}
                  </article>
                `
              )
              .join("")}
          </div>
        </div>

        <div class="work-counter">
          <div class="counter-num" id="deck-counter">${String(activeDeckIndex + 1).padStart(2, "0")}</div>
          <div class="counter-meta">
            <strong>/ ${String(brandProjects.length).padStart(2, "0")}</strong>
            <span>Selected work</span>
          </div>
        </div>

        <aside class="work-info" id="work-info">
          <div class="work-eyebrow" id="info-eyebrow">${p.eyebrow}</div>
          <h1 class="work-title" id="info-title">${p.title}</h1>
          <div class="work-divider"></div>
          <p class="work-desc" id="info-desc">${p.description}</p>
          <div class="work-swatches" id="info-swatches">
            ${p.palette.map((hex) => `<span class="swatch" style="background:${hex}" title="${hex}"></span>`).join("")}
          </div>
          <a href="#project/${p.slug}" class="work-cta" id="info-cta">VIEW PROJECT DETAILS ↗</a>
        </aside>

        <div class="work-bottom">
          <div class="work-bottom-group">
            <span>SCROLL OR DRAG TO EXPLORE</span>
            <button type="button" class="stage-btn" id="deck-prev">← PREV</button>
            <button type="button" class="stage-btn" id="deck-next">NEXT →</button>
          </div>
          <div class="work-bottom-group">
            <button type="button" class="stage-btn" id="mist-toggle">${mistPaused ? "▶ RESUME MARKS" : "II PAUSE MARKS"}</button>
            <a href="#archive" class="stage-btn">DESIGN INDEX ▦</a>
          </div>
        </div>
      </section>
    `;

    positionDeckCards();
    bindWorkInteractions();
  }

  function positionDeckCards() {
    const track = document.getElementById("deck-track");
    const cards = document.querySelectorAll(".deck-card");
    const total = cards.length;
    if (!total || !track) return;
    const mobile = isMobileViewport();
    const cardW = track.getBoundingClientRect().width || (mobile ? 240 : 300);
    const gap = cardW * (mobile ? 0.055 : 0.045);
    const stride = cardW + gap;

    cards.forEach((card, idx) => {
      let d = ((idx - arcPos) % total + total) % total;
      if (d > total / 2) d -= total;

      const abs = Math.abs(d);
      const tx = d * stride;
      // Graceful curved arch ribbon (like the reference recording)
      const ty = (d * d) * (mobile ? 11 : 13) - (mobile ? 14 : 26);
      const tz = -abs * (mobile ? 16 : 24) - (d * d) * (mobile ? 7 : 10);
      const rotZ = d * (mobile ? 2.4 : 3.0);
      const rotY = -d * (mobile ? 4.2 : 5.2);
      const scale = Math.max(0.88, 1 - abs * 0.025);
      const isActive = abs < 0.5;
      const visibleLimit = mobile ? 2.6 : 3.6;
      const opacity = abs > visibleLimit + 0.6 ? 0 : abs > visibleLimit ? Math.max(0, 1 - (abs - visibleLimit) / 0.6) : 1;

      card.style.transform = `translate3d(${tx}px, ${ty}px, ${tz}px) rotateY(${rotY}deg) rotateZ(${rotZ}deg) scale(${scale})`;
      card.style.zIndex = String(Math.round(200 - abs * 10));
      card.style.opacity = String(opacity);
      card.style.pointerEvents = opacity > 0.2 ? "auto" : "none";
      card.style.filter = "none";
      card.classList.toggle("is-active", isActive);
    });

    const nearest = ((Math.round(arcPos) % total) + total) % total;
    if (nearest !== activeDeckIndex || !document.getElementById("deck-counter")?.dataset.synced) {
      activeDeckIndex = nearest;
      const p = brandProjects[activeDeckIndex];
      const counter = document.getElementById("deck-counter");
      if (counter) {
        counter.textContent = String(activeDeckIndex + 1).padStart(2, "0");
        counter.dataset.synced = "1";
      }
      const eb = document.getElementById("info-eyebrow");
      if (eb) eb.textContent = p.eyebrow;
      const tt = document.getElementById("info-title");
      if (tt) tt.textContent = p.title;
      const ds = document.getElementById("info-desc");
      if (ds) ds.textContent = p.description;
      const sw = document.getElementById("info-swatches");
      if (sw) sw.innerHTML = p.palette.map((hex) => `<span class="swatch" style="background:${hex}" title="${hex}"></span>`).join("");
      const cta = document.getElementById("info-cta");
      if (cta) cta.href = `#project/${p.slug}`;
    }
  }

  function stepDeck(dir) {
    const total = brandProjects.length;
    arcPos = ((Math.round(arcPos) + dir) % total + total) % total;
    positionDeckCards();
  }

  let workAbort = null;

  function bindWorkInteractions() {
    if (workAbort) workAbort.abort();
    workAbort = new AbortController();
    const sig = workAbort.signal;

    const stage = document.getElementById("work-stage");
    const viewport = document.getElementById("deck-viewport");
    const prevBtn = document.getElementById("deck-prev");
    const nextBtn = document.getElementById("deck-next");
    const mistBtn = document.getElementById("mist-toggle");
    const mist = document.getElementById("brand-mist");
    if (!stage || !viewport) return;

    // Prevent accidental native image dragging on desktop
    viewport.querySelectorAll("img").forEach((img) => {
      img.setAttribute("draggable", "false");
    });

    prevBtn?.addEventListener("click", () => {
      stepDeck(-1);
      pauseAutoPlayTemporarily(2400);
    }, { signal: sig });
    nextBtn?.addEventListener("click", () => {
      stepDeck(1);
      pauseAutoPlayTemporarily(2400);
    }, { signal: sig });

    mistBtn?.addEventListener("click", () => {
      mistPaused = !mistPaused;
      mist?.classList.toggle("is-paused", mistPaused);
      mistBtn.textContent = mistPaused ? "▶ RESUME MARKS" : "II PAUSE MARKS";
    }, { signal: sig });

    stage.addEventListener(
      "wheel",
      (e) => {
        if (Math.abs(e.deltaY) < 4 && Math.abs(e.deltaX) < 4) return;
        e.preventDefault();
        pauseAutoPlayTemporarily(1800);
        const total = brandProjects.length;
        const delta = (e.deltaY + e.deltaX) * 0.0028;
        arcPos = ((arcPos + delta) % total + total) % total;
        positionDeckCards();
      },
      { passive: false, signal: sig }
    );

    const DRAG_THRESHOLD = 14;
    let activePointerId = null;
    let startX = null;
    let startY = null;
    let lastX = null;
    let moved = false;
    let downCard = null;
    let lastOpenAt = 0;

    function openCardProject(card) {
      if (!card || !card.dataset.slug) return;
      const now = Date.now();
      if (now - lastOpenAt < 350) return;
      lastOpenAt = now;
      stopAutoPlay();
      location.hash = `#project/${card.dataset.slug}`;
    }

    function resetDrag() {
      activePointerId = null;
      startX = null;
      startY = null;
      lastX = null;
      downCard = null;
      viewport.classList.remove("is-dragging");
    }

    viewport.addEventListener("pointerdown", (e) => {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      moved = false;
      downCard = e.target.closest(".deck-card");
      isUserInteracting = true;
      stopAutoPlay();
      viewport.classList.add("is-dragging");
    }, { signal: sig });

    window.addEventListener("pointermove", (e) => {
      if (activePointerId === null || e.pointerId !== activePointerId) return;
      const totalDx = e.clientX - startX;
      const totalDy = e.clientY - startY;
      if (!moved && Math.hypot(totalDx, totalDy) > DRAG_THRESHOLD) {
        moved = true;
      }
      if (moved) {
        const dx = e.clientX - lastX;
        const total = brandProjects.length;
        const trackW = document.getElementById("deck-track")?.getBoundingClientRect().width || 280;
        arcPos = ((arcPos - dx / trackW) % total + total) % total;
        positionDeckCards();
      }
      lastX = e.clientX;
    }, { signal: sig });

    window.addEventListener("pointerup", (e) => {
      if (activePointerId === null || e.pointerId !== activePointerId) return;
      const tapCard = !moved ? downCard : null;
      resetDrag();
      if (tapCard) {
        openCardProject(tapCard);
      } else {
        pauseAutoPlayTemporarily(1600);
      }
    }, { signal: sig });

    window.addEventListener("pointercancel", (e) => {
      if (activePointerId !== null && e.pointerId !== activePointerId) return;
      resetDrag();
      pauseAutoPlayTemporarily(1600);
    }, { signal: sig });

    // Keyboard / assistive fallback click handler
    viewport.addEventListener("click", (e) => {
      if (moved) return;
      const card = e.target.closest(".deck-card");
      if (card) openCardProject(card);
    }, { signal: sig });

    // Pause smoothly on hover on desktop so user can click any card easily
    if (!isMobileViewport()) {
      viewport.addEventListener("pointerenter", () => {
        isUserInteracting = true;
        stopAutoPlay();
      }, { signal: sig });
      viewport.addEventListener("pointerleave", () => {
        isUserInteracting = false;
        if (activePointerId === null) {
          startAutoPlay();
        }
      }, { signal: sig });
    }

    // Start continuous silky arched glide
    startAutoPlay();
  }

  /* ---------------- #logos View (Dedicated Logo Marks) ---------------- */
  function renderLogosView() {
    appEl.innerHTML = `
      <section class="page">
        ${renderWorkSwitch("logos")}
        <div class="page-eyebrow">LOGOS &amp; MONOGRAMS</div>
        <h1 class="page-title">Distinct <em>marks.</em></h1>
        <p class="page-subtitle">Dedicated logo designs and Arabic/English visual marks crafted for clarity, scalability, and lasting brand recall.</p>

        <div class="section-count">${logoProjects.length} LOGO PROJECTS</div>

        <div class="digital-grid">
          ${logoProjects
            .map(
              (p) => `
                <a href="#project/${p.slug}" class="browser-card scroll-reveal">
                  <div class="browser-media">${window.renderArtwork(p)}</div>
                  <div class="browser-body">
                    <div>
                      <div class="browser-cat">${p.eyebrow} · ${p.year}</div>
                      <h2 class="browser-title">${p.title}</h2>
                    </div>
                    <span class="browser-arrow">↗</span>
                  </div>
                </a>
              `
            )
            .join("")}
        </div>
        ${renderFooter()}
      </section>
    `;
    observeReveals();
  }

  /* ---------------- #reels View (Video Reels Showcase) ---------------- */
  function renderReelsView() {
    const reels = [
      {
        title: "Abdelrahman — Futurebass Reel",
        tag: "AI VISUAL & MOTION REEL",
        year: "2026",
        src: "assets/reels/abdelrahman-reel.mp4",
        desc: "Dynamic visual identity motion reel crafted for high-impact social media storytelling."
      },
      {
        title: "NEW BRAND — Campaign Reel",
        tag: "BRANDING & COMMERCIAL REEL",
        year: "2026",
        src: "assets/reels/new-brand-reel.mp4",
        desc: "Fast-paced promotional reel blending bold art direction, typography, and product energy."
      },
      {
        title: "Featured Reel 03",
        tag: "AI VISUAL & MOTION REEL",
        year: "2026",
        src: "assets/reels/reel-03.mp4",
        desc: "Creative vertical reel designed for high engagement and dynamic visual storytelling."
      },
      {
        title: "Featured Reel 04",
        tag: "AI VISUAL & MOTION REEL",
        year: "2026",
        src: "assets/reels/reel-04.mp4",
        desc: "Bold vertical motion edit tailored for scroll-stopping social media campaigns."
      },
      {
        title: "Featured Reel 05",
        tag: "AI VISUAL & MOTION REEL",
        year: "2026",
        src: "assets/reels/reel-05.mp4",
        desc: "High-impact motion reel crafted for engaging social media campaigns."
      }
    ];

    appEl.innerHTML = `
      <section class="page">
        ${renderWorkSwitch("reels")}
        <div class="page-eyebrow">MOTION &amp; VIDEO / REELS</div>
        <h1 class="page-title">Selected <em>reels.</em></h1>
        <p class="page-subtitle">Short-form vertical reels, AI visual motion, and campaign edits built for scroll-stopping impact.</p>

        <div class="section-count">${reels.length} REELS</div>

        <div class="reels-grid">
          ${reels
            .map(
              (r) => `
                <article class="reel-card scroll-reveal">
                  <div class="reel-player">
                    <video src="${r.src}" controls playsinline preload="metadata"></video>
                    <button type="button" class="reel-play-overlay" aria-label="Play video"><span>▶</span></button>
                  </div>
                  <div class="reel-body">
                    <div class="browser-cat">${r.tag} · ${r.year}</div>
                    <h2 class="browser-title">${r.title}</h2>
                    <p class="reel-desc">${r.desc}</p>
                  </div>
                </article>
              `
            )
            .join("")}
        </div>
        ${renderFooter()}
      </section>
    `;
    observeReveals();
    appEl.querySelectorAll(".reel-player").forEach((box) => {
      const vid = box.querySelector("video");
      const btn = box.querySelector(".reel-play-overlay");
      if (!vid || !btn) return;
      btn.addEventListener("click", () => vid.play().catch(() => {}));
      vid.addEventListener("play", () => btn.classList.add("is-hidden"));
      vid.addEventListener("pause", () => btn.classList.remove("is-hidden"));
      vid.addEventListener("ended", () => btn.classList.remove("is-hidden"));
    });
  }

  /* ---------------- #digital View (Web & Apps) ---------------- */
  function renderDigitalView() {
    const categories = ["All", ...new Set(digitalProjects.map((p) => p.category))];
    const filtered = digitalFilter === "All" ? digitalProjects : digitalProjects.filter((p) => p.category === digitalFilter);

    appEl.innerHTML = `
      <section class="page">
        ${renderWorkSwitch("digital")}
        <div class="page-eyebrow">WEBSITES &amp; MOBILE APPS</div>
        <h1 class="page-title">Digital <em>experiences.</em></h1>
        <p class="page-subtitle">Websites, mobile apps, and digital interface systems. Brand identity translated cleanly into interactive products.</p>

        <div class="filter-bar">
          ${categories
            .map((cat) => {
              const count = cat === "All" ? digitalProjects.length : digitalProjects.filter((p) => p.category === cat).length;
              return `<button type="button" class="filter-pill ${digitalFilter === cat ? "is-active" : ""}" data-filter="${cat}">${cat === "All" ? "All digital" : cat} <span>${count}</span></button>`;
            })
            .join("")}
        </div>

        <div class="section-count">${filtered.length} SELECTED PROJECTS</div>

        <div class="digital-grid digital-grid-clean">
          ${filtered
            .map(
              (p) => `
                <a href="#project/${p.slug}" class="digital-card-clean scroll-reveal">
                  <div class="digital-frame">
                    <span class="digital-dots" aria-hidden="true">● ● ●</span>
                    <div class="digital-shot">${window.renderArtwork(p)}</div>
                  </div>
                  <div class="digital-info">
                    <div class="digital-title-row">
                      <h2 class="digital-title">${p.title}</h2>
                      <span class="digital-arrow">↗</span>
                    </div>
                    <div class="digital-meta-row">
                      <span>${p.category} · ${p.year}</span>
                      <span class="digital-cta">VIEW CASE STUDY</span>
                    </div>
                  </div>
                </a>
              `
            )
            .join("")}
        </div>
        ${renderFooter()}
      </section>
    `;

    appEl.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        digitalFilter = btn.dataset.filter;
        renderDigitalView();
      });
    });
    observeReveals();
  }

  /* ---------------- #about View ---------------- */
  function renderAboutView() {
    appEl.innerHTML = `
      <section class="page">
        <div class="about-hero scroll-reveal">
          <div class="portrait-card">
            ${
              PROFILE.avatar
                ? `<img src="${PROFILE.avatar}" alt="${PROFILE.fullName}" style="width:100%;height:100%;object-fit:cover;filter:grayscale(10%) contrast(1.04);" />`
                : `<div class="portrait-placeholder">
                    <div class="portrait-monogram">${PROFILE.monogram}</div>
                    <div class="portrait-caption">
                      <strong>${PROFILE.arabicName}</strong>
                      <span>${PROFILE.location}</span>
                    </div>
                  </div>`
            }
          </div>

          <div>
            <div class="page-eyebrow">ABOUT / ${PROFILE.fullName.toUpperCase()}</div>
            <h1 class="page-title">Ideas with purpose. <em>Design with character.</em></h1>
            <p class="page-subtitle">${PROFILE.summary}</p>
            <div class="about-actions">
              <a href="${PROFILE.links.cv}" target="_blank" rel="noopener noreferrer" class="btn-primary">DOWNLOAD CV ↗</a>
              <a href="${PROFILE.links.portfolio}" target="_blank" rel="noopener noreferrer" class="btn-outline">LINKTREE ↗</a>
              <a href="${PROFILE.links.linkedin}" target="_blank" rel="noopener noreferrer" class="btn-outline">LINKEDIN ↗</a>
            </div>
          </div>
        </div>

        <div class="metrics-section scroll-reveal">
          <div class="page-eyebrow">EXPERIENCE, IN NUMBERS</div>
          <h2 class="page-title" style="font-size:clamp(34px,4.8vw,68px)">Built across <em>six markets.</em></h2>
          <div class="metric-grid">
            ${PROFILE.metrics
              .map(
                (m) => `
                  <div class="metric-card">
                    <div class="metric-num">${m.value}</div>
                    <div class="metric-label">${m.label}</div>
                  </div>
                `
              )
              .join("")}
          </div>
        </div>

        <div class="details-grid scroll-reveal">
          <div class="detail-col">
            <h3>EXPERTISE</h3>
            <ul class="detail-list">
              ${PROFILE.expertise.map((item) => `<li>${item}</li>`).join("")}
            </ul>
          </div>

          <div class="detail-col">
            <h3>TOOLS &amp; WORKFLOWS</h3>
            <div class="tool-pills">
              ${PROFILE.tools.map((t) => `<span class="tool-pill">${t}</span>`).join("")}
            </div>
          </div>

          <div class="detail-col">
            <h3>EDUCATION &amp; LANGUAGES</h3>
            <ul class="detail-list">
              <li><strong style="color:var(--text)">${PROFILE.education.degree}</strong></li>
              <li>${PROFILE.education.school}</li>
              <li style="color:var(--muted)">${PROFILE.education.period}</li>
            </ul>
            <h3 style="margin-top:28px">LANGUAGES</h3>
            <ul class="detail-list">
              ${PROFILE.languages.map((l) => `<li><strong style="color:var(--text)">${l.name}</strong> — ${l.level}</li>`).join("")}
            </ul>
          </div>
        </div>

        <div class="exp-section scroll-reveal">
          <div class="page-eyebrow">WORK EXPERIENCE</div>
          <div class="exp-list">
            ${PROFILE.experience
              .map(
                (exp) => `
                  <article class="exp-row">
                    <div class="exp-period">${exp.period}</div>
                    <div>
                      <h3 class="exp-role">${exp.role}</h3>
                      <div class="exp-company">${exp.company}</div>
                      <ul class="exp-bullets">
                        ${exp.bullets.map((b) => `<li>${b}</li>`).join("")}
                      </ul>
                    </div>
                    <span class="exp-badge">${exp.badge}</span>
                  </article>
                `
              )
              .join("")}
          </div>
        </div>

        ${renderFooter()}
      </section>
    `;
    observeReveals();
  }

  /* ---------------- #archive View (Playground) ---------------- */
  function renderArchiveView() {
    const categories = ["All", ...new Set(PROJECTS.map((p) => p.category))];
    const filtered = archiveFilter === "All" ? PROJECTS : PROJECTS.filter((p) => p.category === archiveFilter);

    appEl.innerHTML = `
      <section class="page">
        <div class="page-eyebrow">DESIGN INDEX / ARCHIVE</div>
        <h1 class="page-title">Playground<em>.</em></h1>
        <p class="page-subtitle">${PROJECTS.length} curated projects across brand identities, advertising campaigns, Arabic typography, and AI creative direction.</p>

        <div class="filter-bar">
          ${categories
            .map((cat) => {
              const count = cat === "All" ? PROJECTS.length : PROJECTS.filter((p) => p.category === cat).length;
              return `<button type="button" class="filter-pill ${archiveFilter === cat ? "is-active" : ""}" data-filter="${cat}">${cat === "All" ? "All work" : cat} <span>${count}</span></button>`;
            })
            .join("")}
        </div>

        <div class="section-count">${filtered.length} PROJECTS</div>

        <div class="archive-grid">
          ${filtered
            .map(
              (p) => `
                <a href="#project/${p.slug}" class="archive-card scroll-reveal">
                  <div class="archive-media">${window.renderArtwork(p)}</div>
                  <div class="archive-info">
                    <div class="archive-title">${p.title}<span>↗</span></div>
                  </div>
                  <div class="archive-meta">
                    <span>${p.category}</span>
                    <span>${p.year}</span>
                  </div>
                </a>
              `
            )
            .join("")}
        </div>
        ${renderFooter()}
      </section>
    `;

    appEl.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        archiveFilter = btn.dataset.filter;
        renderArchiveView();
      });
    });
    observeReveals();
  }

  /* ---------------- #project/<slug> View ---------------- */
  function renderProjectView(slug) {
    const idx = PROJECTS.findIndex((p) => p.slug === slug);
    if (idx === -1) {
      location.hash = "#work";
      return;
    }
    const p = PROJECTS[idx];
    const next = PROJECTS[(idx + 1) % PROJECTS.length];
    const backHash = p.collection === "digital" ? "#digital" : p.collection === "logos" ? "#logos" : "#work";
    const backText = p.collection === "digital" ? "BACK TO WEB & APPS" : p.collection === "logos" ? "BACK TO LOGOS" : "BACK TO SELECTED WORK";

    appEl.innerHTML = `
      <section class="page">
        <div class="project-layout">
          <aside class="project-sidebar">
            <a href="${backHash}" class="back-link">← ${backText}</a>
            <div class="work-eyebrow">${p.eyebrow}</div>
            <h1 class="project-title">${p.title}</h1>
            <p class="work-desc">${p.description}</p>

            <div class="work-swatches">
              ${p.palette.map((hex) => `<span class="swatch" style="background:${hex}" title="${hex}"></span>`).join("")}
            </div>

            <div class="project-meta-table">
              <div class="project-meta-row"><span>Role</span><strong>${p.role}</strong></div>
              <div class="project-meta-row"><span>Year</span><strong>${p.year}</strong></div>
              <div class="project-meta-row"><span>Market</span><strong>${p.market}</strong></div>
              <div class="project-meta-row"><span>Category</span><strong>${p.category}</strong></div>
            </div>

            <div class="tool-pills">
              ${(p.tags || []).map((t) => `<span class="tool-pill">${t}</span>`).join("")}
            </div>
          </aside>

          <div class="project-gallery">
            <div class="gallery-hero scroll-reveal">${window.renderArtwork(p)}</div>

            ${
              p.gallery && p.gallery.length
                ? p.galleryMode === "strip"
                  ? `
                    <div class="gallery-strips scroll-reveal">
                      ${p.gallery
                        .map(
                          (imgUrl, i) => `
                            <button type="button" class="gallery-strip-card" data-lightbox="${imgUrl}" aria-label="View image ${i + 1}">
                              <img src="${imgUrl}" alt="${p.title} — Presentation ${i + 1}" loading="lazy" />
                            </button>
                          `
                        )
                        .join("")}
                    </div>
                  `
                  : `
                    <div class="gallery-pair scroll-reveal">
                      ${p.gallery
                        .map(
                          (imgUrl, i) => `
                            <button type="button" class="gallery-image-card is-square" data-lightbox="${imgUrl}" aria-label="View image ${i + 1}">
                              <img src="${imgUrl}" alt="${p.title} — Design ${i + 1}" loading="lazy" />
                            </button>
                          `
                        )
                        .join("")}
                    </div>
                  `
                : ""
            }

            ${
              p.highlights
                ? `
                  <div class="gallery-pair scroll-reveal">
                    ${p.highlights
                      .map(
                        (h) => `
                          <div class="gallery-tile">
                            <h4>${h.title}</h4>
                            <p>${h.text}</p>
                          </div>
                        `
                      )
                      .join("")}
                  </div>
                `
                : ""
            }

            <div class="gallery-tile scroll-reveal" style="min-height:140px">
              <h4>Color System</h4>
              <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:16px">
                ${p.palette
                  .map(
                    (hex) => `
                      <div style="display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;border:1px solid var(--border-soft)">
                        <span style="width:16px;height:16px;border-radius:50%;background:${hex};display:inline-block;border:1px solid rgba(255,255,255,0.2)"></span>
                        <span style="font-size:12px;letter-spacing:0.06em">${hex.toUpperCase()}</span>
                      </div>
                    `
                  )
                  .join("")}
              </div>
            </div>

            <a href="#project/${next.slug}" class="next-project scroll-reveal">
              <div>
                <div class="next-project-label">NEXT PROJECT</div>
                <div class="next-project-title">${next.title}</div>
              </div>
              <span class="browser-arrow" style="font-size:30px">↗</span>
            </a>
          </div>
        </div>
        ${renderFooter()}
      </section>
    `;
    observeReveals();
    const galleryList = p.gallery && p.gallery.length ? p.gallery : [];
    appEl.querySelectorAll("[data-lightbox]").forEach((btn) => {
      btn.addEventListener("click", () => openLightbox(btn.dataset.lightbox, galleryList));
    });
  }

  /* ---------------- Upgraded In-Page Lightbox (Prev/Next/Keys/Swipe) ---------------- */
  let lbList = [];
  let lbIdx = 0;

  function openLightbox(src, list) {
    let dlg = document.getElementById("lightbox-modal");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "lightbox-modal";
      dlg.className = "lightbox-modal";
      dlg.innerHTML = `
        <button type="button" class="lightbox-close" aria-label="Close">CLOSE ×</button>
        <button type="button" class="lb-nav lb-prev" id="drb-lb-prev" aria-label="Previous">‹</button>
        <button type="button" class="lb-nav lb-next" id="drb-lb-next" aria-label="Next">›</button>
        <div class="lb-counter" id="drb-lb-counter"></div>
        <div class="lightbox-scroll"><img id="lightbox-img" alt="Project design preview" /></div>
      `;
      document.body.appendChild(dlg);
      const prevBtn = dlg.querySelector("#drb-lb-prev");
      const nextBtn = dlg.querySelector("#drb-lb-next");
      dlg.querySelector(".lightbox-close").addEventListener("click", () => dlg.close());
      prevBtn.addEventListener("click", (e) => { e.stopPropagation(); stepLb(-1); });
      nextBtn.addEventListener("click", (e) => { e.stopPropagation(); stepLb(1); });
      dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
      let tx = null;
      dlg.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { passive: true });
      dlg.addEventListener("touchend", (e) => {
        if (tx === null) return;
        const dx = e.changedTouches[0].clientX - tx;
        if (Math.abs(dx) > 45) stepLb(dx < 0 ? 1 : -1);
        tx = null;
      }, { passive: true });
      window.addEventListener("keydown", (e) => {
        if (!dlg.open) return;
        if (e.key === "ArrowRight") stepLb(1);
        if (e.key === "ArrowLeft") stepLb(-1);
      });
    }
    lbList = Array.isArray(list) && list.length ? list : [src];
    lbIdx = Math.max(0, lbList.indexOf(src));
    renderLb(dlg);
    dlg.showModal();
  }

  function renderLb(dlg) {
    dlg.querySelector("#lightbox-img").src = lbList[lbIdx];
    const multi = lbList.length > 1;
    dlg.querySelector("#drb-lb-prev").classList.toggle("is-hidden", !multi);
    dlg.querySelector("#drb-lb-next").classList.toggle("is-hidden", !multi);
    dlg.querySelector("#drb-lb-counter").textContent = multi ? `${lbIdx + 1} / ${lbList.length}` : "";
  }

  function stepLb(dir) {
    const dlg = document.getElementById("lightbox-modal");
    if (!dlg || lbList.length < 2) return;
    lbIdx = (lbIdx + dir + lbList.length) % lbList.length;
    renderLb(dlg);
  }
  function setActiveNav(route) {
    document.querySelectorAll("[data-nav]").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.nav === route);
    });
  }

  function renderRoute() {
    const hash = (location.hash || "#work").replace(/^#/, "");
    const [route, param] = hash.split("/");

    const routeLabels = {
      work: ["BRAND & SOCIAL", "Work"],
      logos: ["LOGOS & MARKS", "Logos"],
      digital: ["WEB & APPS", "Web & Apps"],
      reels: ["MOTION & VIDEO", "Reels"],
      about: ["PROFILE", "About"],
      archive: ["DESIGN INDEX", "Playground"],
      project: ["CASE STUDY", "Project"]
    };

    const doSwap = () => {
      stopAutoPlay();
      window.scrollTo({ top: 0, behavior: "instant" });
      if (route === "logos") {
        setActiveNav("logos");
        renderLogosView();
      } else if (route === "digital") {
        setActiveNav("digital");
        renderDigitalView();
      } else if (route === "reels") {
        setActiveNav("reels");
        renderReelsView();
      } else if (route === "about") {
        setActiveNav("about");
        renderAboutView();
      } else if (route === "archive") {
        setActiveNav("archive");
        renderArchiveView();
      } else if (route === "project" && param) {
        setActiveNav("work");
        renderProjectView(param);
      } else {
        setActiveNav("work");
        renderWorkView();
      }
    };

    if (isFirstRender) {
      isFirstRender = false;
      doSwap();
      return;
    }

    const [eyebrow, title] = routeLabels[route] || routeLabels.work;
    curtainEyebrow.textContent = eyebrow;
    curtainTitle.textContent = title;
    curtainEl.classList.add("is-active");
    setTimeout(() => {
      doSwap();
      setTimeout(() => curtainEl.classList.remove("is-active"), 180);
    }, 220);
  }

  window.addEventListener("hashchange", renderRoute);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopAutoPlay();
    } else if (!location.hash || location.hash === "#work") {
      startAutoPlay();
    }
  });
  window.addEventListener("keydown", (e) => {
    const isWork = !location.hash || location.hash === "#work";
    if (!isWork || contactModal.open) return;
    if (e.key === "ArrowRight") stepDeck(1);
    if (e.key === "ArrowLeft") stepDeck(-1);
  });

  // Scroll Progress Bar
  const scrollBar = document.getElementById("scroll-progress");
  window.addEventListener("scroll", () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollBar && h > 0) scrollBar.style.width = `${Math.min(100, (window.scrollY / h) * 100)}%`;
  }, { passive: true });

  // Custom Desktop Cursor Pill ("VIEW" / "PLAY")
  const cCursor = document.getElementById("custom-cursor");
  if (cCursor && window.matchMedia("(hover: hover) and (min-width: 901px)").matches) {
    const cLabel = cCursor.querySelector("span");
    window.addEventListener("pointermove", (e) => {
      cCursor.style.left = `${e.clientX}px`;
      cCursor.style.top = `${e.clientY}px`;
      const overReel = e.target.closest(".reel-player");
      const overView = e.target.closest(".deck-card.is-active, .browser-card, .archive-card");
      if (overReel) {
        cLabel.textContent = "PLAY";
        cCursor.classList.add("is-active");
      } else if (overView) {
        cLabel.textContent = "VIEW";
        cCursor.classList.add("is-active");
      } else {
        cCursor.classList.remove("is-active");
      }
    });
  }

  renderRoute();
  runPreloader();
})();
