/**
 * GlassOS — macOS-style liquid glass desktop shell
 * Vanilla JS window manager + dock + menus + wallpapers
 */

(() => {
  "use strict";

  // ── Wallpapers ────────────────────────────────────────────────

  const WALLPAPERS = [
    {
      id: "aurora",
      name: "Aurora",
      base: "linear-gradient(160deg, #1a1440 0%, #0d2847 35%, #0a3d4a 65%, #1a1040 100%)",
      b1: "radial-gradient(circle, #6b5cff 0%, #3d2db8 40%, transparent 70%)",
      b2: "radial-gradient(circle, #00c2ff 0%, #0066aa 45%, transparent 70%)",
      b3: "radial-gradient(circle, #ff4d8d 0%, #a02060 50%, transparent 70%)",
    },
    {
      id: "sunset",
      name: "Sunset",
      base: "linear-gradient(180deg, #1a0a20 0%, #4a1530 30%, #c44b2b 60%, #f0a060 100%)",
      b1: "radial-gradient(circle, #ff6b4a 0%, #c43020 40%, transparent 70%)",
      b2: "radial-gradient(circle, #ffb347 0%, #e07020 45%, transparent 70%)",
      b3: "radial-gradient(circle, #9b3d8a 0%, #4a1a50 50%, transparent 70%)",
    },
    {
      id: "ocean",
      name: "Ocean",
      base: "linear-gradient(180deg, #041828 0%, #0a3a55 40%, #0d6a7a 70%, #1a9aaa 100%)",
      b1: "radial-gradient(circle, #2ee6c8 0%, #0a8a9a 40%, transparent 70%)",
      b2: "radial-gradient(circle, #3aa0ff 0%, #1050a0 45%, transparent 70%)",
      b3: "radial-gradient(circle, #80ffe0 0%, #208070 50%, transparent 70%)",
    },
    {
      id: "forest",
      name: "Forest",
      base: "linear-gradient(160deg, #0a180c 0%, #1a3a20 40%, #2d5a30 70%, #0f2014 100%)",
      b1: "radial-gradient(circle, #4ade80 0%, #166534 40%, transparent 70%)",
      b2: "radial-gradient(circle, #86efac 0%, #14532d 45%, transparent 70%)",
      b3: "radial-gradient(circle, #a3e635 0%, #3f6212 50%, transparent 70%)",
    },
    {
      id: "midnight",
      name: "Midnight",
      base: "linear-gradient(160deg, #050510 0%, #0c0c22 40%, #12122e 70%, #080818 100%)",
      b1: "radial-gradient(circle, #6366f1 0%, #1e1b4b 40%, transparent 70%)",
      b2: "radial-gradient(circle, #a78bfa 0%, #2e1065 45%, transparent 70%)",
      b3: "radial-gradient(circle, #c4b5fd 0%, #312e81 50%, transparent 70%)",
    },
    {
      id: "rose",
      name: "Rose",
      base: "linear-gradient(145deg, #2a1020 0%, #5c1a3a 35%, #a03060 65%, #301020 100%)",
      b1: "radial-gradient(circle, #fb7185 0%, #9f1239 40%, transparent 70%)",
      b2: "radial-gradient(circle, #f9a8d4 0%, #9d174d 45%, transparent 70%)",
      b3: "radial-gradient(circle, #fda4af 0%, #881337 50%, transparent 70%)",
    },
    {
      id: "mono",
      name: "Mono",
      base: "linear-gradient(160deg, #1a1a1e 0%, #2a2a32 40%, #3a3a44 70%, #18181c 100%)",
      b1: "radial-gradient(circle, #a1a1aa 0%, #3f3f46 40%, transparent 70%)",
      b2: "radial-gradient(circle, #d4d4d8 0%, #52525b 45%, transparent 70%)",
      b3: "radial-gradient(circle, #71717a 0%, #27272a 50%, transparent 70%)",
    },
    {
      id: "solar",
      name: "Solar",
      base: "linear-gradient(180deg, #1a1008 0%, #4a2808 30%, #c47820 60%, #f0c040 100%)",
      b1: "radial-gradient(circle, #fbbf24 0%, #b45309 40%, transparent 70%)",
      b2: "radial-gradient(circle, #fde68a 0%, #d97706 45%, transparent 70%)",
      b3: "radial-gradient(circle, #f59e0b 0%, #78350f 50%, transparent 70%)",
    },
    {
      id: "flowers",
      name: "Flowers",
      pattern: true,
      base: "url(https://raw.githubusercontent.com/lucasromerodb/liquid-glass-effect-macos/refs/heads/main/assets/flowers.jpg) center/cover",
      b1: "radial-gradient(circle, #f9a8d4 0%, transparent 70%)",
      b2: "radial-gradient(circle, #86efac 0%, transparent 70%)",
      b3: "radial-gradient(circle, #fde68a 0%, transparent 70%)",
    },
    {
      id: "spring",
      name: "Spring",
      pattern: true,
      base: "linear-gradient(135deg, #c4e8f0 0%, #f0d4e8 50%, #e8f0c4 100%)",
      b1: "radial-gradient(circle, #f9a8d4 0%, transparent 70%)",
      b2: "radial-gradient(circle, #86efac 0%, transparent 70%)",
      b3: "radial-gradient(circle, #93c5fd 0%, transparent 70%)",
    },
    {
      id: "vectors",
      name: "Vectors",
      pattern: true,
      base: "linear-gradient(160deg, #1a2840 0%, #2a4060 50%, #1a3050 100%)",
      b1: "radial-gradient(circle, #60a5fa 0%, transparent 70%)",
      b2: "radial-gradient(circle, #a78bfa 0%, transparent 70%)",
      b3: "radial-gradient(circle, #34d399 0%, transparent 70%)",
    },
  ];

  const WP_KEY = "glassos-wallpaper";
  const WP_ANIM_KEY = "glassos-wp-anim";

  let currentWallpaper =
    localStorage.getItem(WP_KEY) ||
    (WALLPAPERS.some((w) => w.id === "aurora") ? "aurora" : WALLPAPERS[0].id);

  if (!WALLPAPERS.some((w) => w.id === currentWallpaper)) {
    currentWallpaper = "aurora";
  }

  let wallpaperAnim = localStorage.getItem(WP_ANIM_KEY) !== "0";

  // ── App registry ──────────────────────────────────────────────

  const APPS = {
    finder: {
      id: "finder",
      name: "Finder",
      title: "Finder",
      dockLabel: "Finder",
      width: 720,
      height: 460,
      minWidth: 480,
      minHeight: 300,
      dockClass: "finder",
      dockGlyph: "",
      render(body) {
        body.innerHTML = `
          <div class="finder-layout">
            <aside class="finder-sidebar">
              <div class="finder-section">Favorites</div>
              <button type="button" class="finder-item active"><span class="fi">🏠</span> Home</button>
              <button type="button" class="finder-item"><span class="fi">📄</span> Documents</button>
              <button type="button" class="finder-item"><span class="fi">⬇</span> Downloads</button>
              <button type="button" class="finder-item"><span class="fi">🖥</span> Desktop</button>
              <div class="finder-section">Devices</div>
              <button type="button" class="finder-item"><span class="fi">💿</span> Macintosh HD</button>
            </aside>
            <div class="finder-content">
              <h2>Home</h2>
              <p>Welcome to GlassOS. Open <strong>Wallpaper</strong> from the dock or right‑click the desktop to change your background.</p>
              <div class="finder-grid">
                <div class="finder-file"><div class="finder-file-icon">📁</div>Projects</div>
                <div class="finder-file"><div class="finder-file-icon">📁</div>Pictures</div>
                <div class="finder-file"><div class="finder-file-icon">📁</div>Music</div>
                <div class="finder-file"><div class="finder-file-icon">📝</div>Readme.txt</div>
                <div class="finder-file"><div class="finder-file-icon">⚙️</div>System</div>
              </div>
            </div>
          </div>`;

        body.querySelectorAll(".finder-item").forEach((item) => {
          item.addEventListener("click", () => {
            body.querySelectorAll(".finder-item").forEach((i) => i.classList.remove("active"));
            item.classList.add("active");
            const name = item.textContent.trim();
            const content = body.querySelector(".finder-content");
            content.querySelector("h2").textContent = name;
          });
        });
      },
    },

    notes: {
      id: "notes",
      name: "Notes",
      title: "Notes",
      dockLabel: "Notes",
      width: 480,
      height: 400,
      minWidth: 320,
      minHeight: 240,
      dockClass: "notes",
      dockGlyph: "N",
      render(body) {
        const key = "glassos-notes";
        const saved = localStorage.getItem(key) || "";
        body.innerHTML = `
          <div class="notes-layout">
            <div class="notes-toolbar">
              <button type="button" id="notesClear">Clear</button>
              <button type="button" id="notesSave">Save</button>
            </div>
            <textarea class="notes-editor" id="notesEditor" placeholder="Start typing… notes auto-save." spellcheck="true">${escapeHtml(saved)}</textarea>
          </div>`;

        const editor = body.querySelector("#notesEditor");
        let timer = null;
        const persist = () => localStorage.setItem(key, editor.value);

        editor.addEventListener("input", () => {
          clearTimeout(timer);
          timer = setTimeout(persist, 300);
        });
        body.querySelector("#notesSave").addEventListener("click", persist);
        body.querySelector("#notesClear").addEventListener("click", () => {
          editor.value = "";
          persist();
          editor.focus();
        });
      },
    },

    wallpaper: {
      id: "wallpaper",
      name: "Wallpaper",
      title: "Wallpaper",
      dockLabel: "Wallpaper",
      width: 560,
      height: 480,
      minWidth: 400,
      minHeight: 360,
      dockClass: "wallpaper",
      dockGlyph: "◈",
      render(body) {
        renderWallpaperApp(body);
      },
    },

    about: {
      id: "about",
      name: "About",
      title: "About This Mac",
      dockLabel: "About",
      width: 380,
      height: 360,
      minWidth: 320,
      minHeight: 280,
      dockClass: "about",
      dockGlyph: "i",
      render(body) {
        body.innerHTML = `
          <div class="about-body">
            <div class="about-logo" aria-hidden="true">✦</div>
            <h2>GlassOS</h2>
            <div class="version">Version 1.1 — Liquid Glass</div>
            <p>A macOS-inspired desktop with real liquid glass — SVG refraction, specular edges, animated wallpapers, and a window manager.</p>
            <div class="hint">Try the <strong>Flowers</strong> wallpaper — glass panels refract the pattern underneath.</div>
          </div>`;
      },
    },
  };

  const DOCK_ORDER = ["finder", "notes", "wallpaper", "about", "|", "trash"];

  // ── State ─────────────────────────────────────────────────────

  let zTop = 10;
  /** @type {Map<string, { el: HTMLElement, appId: string, minimized: boolean, maximized: boolean }>} */
  const windows = new Map();
  let focusedId = null;
  let windowSeq = 0;
  let wallpaperBusy = false;

  // ── DOM refs ──────────────────────────────────────────────────

  const windowsRoot = document.getElementById("windowsRoot");
  const dockEl = document.getElementById("dock");
  const dockItems = document.getElementById("dockItems");
  const clockEl = document.getElementById("clock");
  const dropdown = document.getElementById("dropdown");
  const dropdownContent = document.getElementById("dropdownContent");
  const controlCenter = document.getElementById("controlCenter");
  const controlCenterBtn = document.getElementById("controlCenterBtn");
  const contextMenu = document.getElementById("contextMenu");
  const contextContent = document.getElementById("contextContent");
  const desktop = document.getElementById("desktop");
  const menubarAppName = document.querySelector(".menu-app-name");
  const wallpaperEl = document.getElementById("wallpaper");
  const wallpaperFade = document.getElementById("wallpaperFade");
  const bootVeil = document.getElementById("bootVeil");
  const ccWallpaperStrip = document.getElementById("ccWallpaperStrip");

  // ── Utilities ─────────────────────────────────────────────────

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function uid(prefix) {
    return `${prefix}-${++windowSeq}`;
  }

  function closeOverlays() {
    dropdown.hidden = true;
    if (dropdownContent) dropdownContent.innerHTML = "";
    controlCenter.hidden = true;
    contextMenu.hidden = true;
    if (contextContent) contextContent.innerHTML = "";
    document.querySelectorAll(".menu-item[aria-expanded]").forEach((b) => {
      b.setAttribute("aria-expanded", "false");
    });
  }

  /** Liquid-glass layer stack for dynamic windows */
  function liquidLayers(tintClass = "lg-tint-window") {
    return `
      <div class="lg-effect" aria-hidden="true"></div>
      <div class="lg-tint ${tintClass}" aria-hidden="true"></div>
      <div class="lg-shine" aria-hidden="true"></div>`;
  }

  // ── Wallpaper engine ──────────────────────────────────────────

  function applyWallpaperAnimState() {
    document.body.classList.toggle("wp-static", !wallpaperAnim);
  }

  function setWallpaper(id, { animate = true } = {}) {
    if (!WALLPAPERS.some((w) => w.id === id)) return;
    if (id === currentWallpaper && wallpaperEl.dataset.wallpaper === id) {
      currentWallpaper = id;
      syncWallpaperUI();
      return;
    }

    // Instant switch — dual-layer crossfade + backdrop-filter caused flicker
    currentWallpaper = id;
    wallpaperEl.dataset.wallpaper = id;
    wallpaperEl.classList.remove("wp-changing");
    if (wallpaperFade) {
      wallpaperFade.hidden = true;
      wallpaperFade.style.opacity = "";
      wallpaperFade.style.transition = "";
      wallpaperFade.style.zIndex = "";
    }
    wallpaperEl.style.zIndex = "";
    localStorage.setItem(WP_KEY, id);
    wallpaperBusy = false;
    syncWallpaperUI();
  }

  function thumbMarkup(wp) {
    return `
      <span class="thumb-inner" style="background:${wp.base}">
        <span class="thumb-blob b1" style="background:${wp.b1}"></span>
        <span class="thumb-blob b2" style="background:${wp.b2}"></span>
        <span class="thumb-blob b3" style="background:${wp.b3}"></span>
      </span>`;
  }

  function renderWallpaperApp(body) {
    body.innerHTML = `
      <div class="wallpaper-app">
        <h2>Wallpaper</h2>
        <p class="wp-sub">Pick a liquid‑glass desktop background. Choice is saved automatically.</p>
        <div class="wallpaper-grid" id="wpGrid"></div>
        <div class="wp-anim-toggle">
          <div>
            <label for="wpAnimSwitch">Motion</label>
            <span class="wp-anim-hint">Animated blobs &amp; light drift</span>
          </div>
          <label class="switch">
            <input type="checkbox" id="wpAnimSwitch" ${wallpaperAnim ? "checked" : ""} />
            <span class="switch-slider"></span>
          </label>
        </div>
      </div>`;

    const grid = body.querySelector("#wpGrid");
    WALLPAPERS.forEach((wp) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "wp-card" + (wp.id === currentWallpaper ? " active" : "");
      card.dataset.wp = wp.id;
      card.innerHTML = `
        <span class="wp-card-preview">${thumbMarkup(wp)}</span>
        <span class="wp-card-meta">
          <span class="wp-card-name">${escapeHtml(wp.name)}</span>
          <span class="wp-card-check" aria-hidden="true">✓</span>
        </span>`;
      card.addEventListener("click", () => setWallpaper(wp.id));
      grid.appendChild(card);
    });

    body.querySelector("#wpAnimSwitch").addEventListener("change", (e) => {
      wallpaperAnim = e.target.checked;
      localStorage.setItem(WP_ANIM_KEY, wallpaperAnim ? "1" : "0");
      applyWallpaperAnimState();
    });
  }

  function syncWallpaperUI() {
    // Wallpaper app cards
    document.querySelectorAll(".wp-card").forEach((card) => {
      card.classList.toggle("active", card.dataset.wp === currentWallpaper);
    });
    // Control center strip
    ccWallpaperStrip.querySelectorAll(".cc-wp-thumb").forEach((t) => {
      t.classList.toggle("active", t.dataset.wp === currentWallpaper);
    });
  }

  function buildCcWallpaperStrip() {
    ccWallpaperStrip.innerHTML = "";
    WALLPAPERS.forEach((wp) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cc-wp-thumb" + (wp.id === currentWallpaper ? " active" : "");
      btn.dataset.wp = wp.id;
      btn.title = wp.name;
      btn.setAttribute("aria-label", `Wallpaper: ${wp.name}`);
      btn.innerHTML = thumbMarkup(wp);
      // Simplify thumb blobs for strip (reuse same classes as cards)
      btn.querySelectorAll(".thumb-blob").forEach((b) => {
        b.style.filter = "blur(8px)";
      });
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        setWallpaper(wp.id);
      });
      ccWallpaperStrip.appendChild(btn);
    });
  }

  // ── Clock ─────────────────────────────────────────────────────

  function tickClock() {
    const now = new Date();
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const d = days[now.getDay()];
    const mon = months[now.getMonth()];
    const date = now.getDate();
    let h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, "0");
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    clockEl.textContent = `${d} ${mon} ${date}  ${h}:${m} ${ampm}`;
  }

  tickClock();
  setInterval(tickClock, 15_000);

  // ── Dock ──────────────────────────────────────────────────────

  function bounceDockIcon(appId) {
    const root = dockItems || dockEl;
    const btn = root.querySelector(`.dock-item[data-dock="${appId}"]`);
    if (!btn) return;
    btn.classList.remove("bounce");
    void btn.offsetWidth;
    btn.classList.add("bounce");
    setTimeout(() => btn.classList.remove("bounce"), 600);
  }

  function buildDock() {
    const root = dockItems || dockEl;
    root.innerHTML = "";
    for (const id of DOCK_ORDER) {
      if (id === "|") {
        const sep = document.createElement("div");
        sep.className = "dock-sep";
        sep.setAttribute("aria-hidden", "true");
        root.appendChild(sep);
        continue;
      }
      if (id === "trash") {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "dock-item";
        btn.dataset.dock = "trash";
        btn.innerHTML = `
          <span class="dock-tooltip">Trash</span>
          <span class="dock-icon trash" aria-hidden="true">🗑</span>
          <span class="dock-dot"></span>`;
        root.appendChild(btn);
        continue;
      }
      const app = APPS[id];
      if (!app) continue;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dock-item";
      btn.dataset.dock = id;
      btn.setAttribute("aria-label", app.dockLabel);
      btn.innerHTML = `
        <span class="dock-tooltip">${escapeHtml(app.dockLabel)}</span>
        <span class="dock-icon ${app.dockClass}" aria-hidden="true">${app.dockGlyph || ""}</span>
        <span class="dock-dot"></span>`;
      btn.addEventListener("click", () => openApp(id));
      root.appendChild(btn);
    }
    refreshDockDots();
  }

  function refreshDockDots() {
    const root = dockItems || dockEl;
    const openApps = new Set([...windows.values()].map((w) => w.appId));
    root.querySelectorAll(".dock-item[data-dock]").forEach((btn) => {
      const id = btn.dataset.dock;
      btn.classList.toggle("open", openApps.has(id));
    });
  }

  // ── Window manager ────────────────────────────────────────────

  function openApp(appId) {
    for (const [id, win] of windows) {
      if (win.appId === appId) {
        if (win.minimized) restoreWindow(id);
        else focusWindow(id);
        bounceDockIcon(appId);
        return;
      }
    }

    const app = APPS[appId];
    if (!app) return;

    bounceDockIcon(appId);

    const id = uid(appId);
    const el = document.createElement("div");
    el.className = "window liquid-glass";
    el.dataset.windowId = id;
    el.style.width = `${app.width}px`;
    el.style.height = `${app.height}px`;

    const offset = (windows.size % 6) * 28;
    const maxLeft = Math.max(40, window.innerWidth - app.width - 40);
    const maxTop = Math.max(40, window.innerHeight - app.height - 120);
    el.style.left = `${Math.min(80 + offset, maxLeft)}px`;
    el.style.top = `${Math.min(40 + offset, maxTop)}px`;

    el.innerHTML = `
      ${liquidLayers("lg-tint-window")}
      <div class="lg-content">
        <div class="window-titlebar">
          <div class="traffic-lights">
            <button type="button" class="traffic close" data-action="close" aria-label="Close"></button>
            <button type="button" class="traffic min" data-action="min" aria-label="Minimize"></button>
            <button type="button" class="traffic max" data-action="max" aria-label="Zoom"></button>
          </div>
          <div class="window-title">${escapeHtml(app.title)}</div>
        </div>
        <div class="window-body"></div>
        <div class="window-resize" aria-hidden="true"></div>
      </div>`;

    const body = el.querySelector(".window-body");
    app.render(body);

    el.querySelector('[data-action="close"]').addEventListener("click", (e) => {
      e.stopPropagation();
      closeWindow(id);
    });
    el.querySelector('[data-action="min"]').addEventListener("click", (e) => {
      e.stopPropagation();
      minimizeWindow(id);
    });
    el.querySelector('[data-action="max"]').addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMaximize(id);
    });

    el.addEventListener("mousedown", () => focusWindow(id));
    setupDrag(el, id);
    setupResize(el, id, app);
    el.querySelector(".window-titlebar").addEventListener("dblclick", () => toggleMaximize(id));

    windowsRoot.appendChild(el);
    windows.set(id, { el, appId, minimized: false, maximized: false });
    focusWindow(id);
    refreshDockDots();
  }

  function closeWindow(id) {
    const win = windows.get(id);
    if (!win || win.el.classList.contains("closing")) return;

    win.el.classList.add("closing");
    win.el.classList.remove("focused");

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      win.el.remove();
      windows.delete(id);
      if (focusedId === id) {
        focusedId = null;
        let best = null;
        let bestZ = -1;
        for (const [wid, w] of windows) {
          if (w.minimized) continue;
          const z = parseInt(w.el.style.zIndex || "0", 10);
          if (z > bestZ) {
            bestZ = z;
            best = wid;
          }
        }
        if (best) focusWindow(best);
        else updateMenuAppName(null);
      }
      refreshDockDots();
    };

    win.el.addEventListener("animationend", finish, { once: true });
    setTimeout(finish, 250);
  }

  function minimizeWindow(id) {
    const win = windows.get(id);
    if (!win || win.minimized || win.el.classList.contains("minimizing")) return;

    win.el.classList.add("minimizing");
    win.el.classList.remove("focused");

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      win.minimized = true;
      win.el.classList.add("minimized");
      win.el.classList.remove("minimizing");
      if (focusedId === id) {
        focusedId = null;
        updateMenuAppName(null);
      }
      refreshDockDots();
    };

    win.el.addEventListener("animationend", finish, { once: true });
    setTimeout(finish, 380);
  }

  function restoreWindow(id) {
    const win = windows.get(id);
    if (!win) return;
    win.minimized = false;
    win.el.classList.remove("minimized");
    win.el.classList.add("restoring");
    setTimeout(() => win.el.classList.remove("restoring"), 300);
    focusWindow(id);
  }

  function toggleMaximize(id) {
    const win = windows.get(id);
    if (!win) return;
    win.maximized = !win.maximized;
    win.el.classList.toggle("maximized", win.maximized);
    if (win.maximized) {
      win._restore = {
        left: win.el.style.left,
        top: win.el.style.top,
        width: win.el.style.width,
        height: win.el.style.height,
      };
    } else if (win._restore) {
      Object.assign(win.el.style, win._restore);
    }
    focusWindow(id);
  }

  function focusWindow(id) {
    const win = windows.get(id);
    if (!win || win.minimized) return;
    zTop += 1;
    win.el.style.zIndex = String(zTop);
    windows.forEach((w, wid) => {
      w.el.classList.toggle("focused", wid === id);
    });
    focusedId = id;
    updateMenuAppName(win.appId);
  }

  function updateMenuAppName(appId) {
    if (!menubarAppName) return;
    menubarAppName.textContent = appId && APPS[appId] ? APPS[appId].name : "Finder";
  }

  function setupDrag(el, id) {
    const bar = el.querySelector(".window-titlebar");
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;

    bar.addEventListener("mousedown", (e) => {
      if (e.target.closest(".traffic")) return;
      const win = windows.get(id);
      if (win?.maximized) return;
      dragging = true;
      el.classList.add("is-moving");
      startX = e.clientX;
      startY = e.clientY;
      origLeft = parseFloat(el.style.left) || 0;
      origTop = parseFloat(el.style.top) || 0;
      e.preventDefault();
    });

    window.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      el.style.left = `${origLeft + (e.clientX - startX)}px`;
      el.style.top = `${Math.max(0, origTop + (e.clientY - startY))}px`;
    });

    window.addEventListener("mouseup", () => {
      if (dragging) {
        dragging = false;
        el.classList.remove("is-moving");
      }
    });
  }

  function setupResize(el, id, app) {
    const handle = el.querySelector(".window-resize");
    let resizing = false;
    let startX = 0;
    let startY = 0;
    let startW = 0;
    let startH = 0;

    handle.addEventListener("mousedown", (e) => {
      const win = windows.get(id);
      if (win?.maximized) return;
      resizing = true;
      el.classList.add("is-resizing");
      startX = e.clientX;
      startY = e.clientY;
      startW = el.offsetWidth;
      startH = el.offsetHeight;
      e.preventDefault();
      e.stopPropagation();
    });

    window.addEventListener("mousemove", (e) => {
      if (!resizing) return;
      el.style.width = `${Math.max(app.minWidth || 280, startW + (e.clientX - startX))}px`;
      el.style.height = `${Math.max(app.minHeight || 180, startH + (e.clientY - startY))}px`;
    });

    window.addEventListener("mouseup", () => {
      if (resizing) {
        resizing = false;
        el.classList.remove("is-resizing");
      }
    });
  }

  // ── Menus ─────────────────────────────────────────────────────

  const MENU_ITEMS = {
    apple: [
      { label: "About GlassOS", action: () => openApp("about") },
      { sep: true },
      { label: "Wallpaper…", action: () => openApp("wallpaper") },
      { label: "System Settings…", disabled: true },
      { sep: true },
      { label: "Sleep", disabled: true },
      { label: "Restart…", disabled: true },
      { label: "Shut Down…", disabled: true },
    ],
    file: [
      { label: "New Finder Window", action: () => openApp("finder"), shortcut: "⌘N" },
      { label: "New Notes", action: () => openApp("notes") },
      { sep: true },
      { label: "Close Window", action: () => focusedId && closeWindow(focusedId), shortcut: "⌘W" },
    ],
    edit: [
      { label: "Undo", disabled: true, shortcut: "⌘Z" },
      { sep: true },
      { label: "Cut", disabled: true, shortcut: "⌘X" },
      { label: "Copy", disabled: true, shortcut: "⌘C" },
      { label: "Paste", disabled: true, shortcut: "⌘V" },
    ],
    view: [
      { label: "Change Wallpaper…", action: () => openApp("wallpaper") },
      { label: "Enter Full Screen", action: () => focusedId && toggleMaximize(focusedId) },
    ],
    go: [
      { label: "Home", action: () => openApp("finder") },
      { label: "Notes", action: () => openApp("notes") },
      { label: "Wallpaper", action: () => openApp("wallpaper") },
    ],
    window: [
      {
        label: "Minimize",
        action: () => focusedId && minimizeWindow(focusedId),
        shortcut: "⌘M",
      },
      {
        label: "Zoom",
        action: () => focusedId && toggleMaximize(focusedId),
      },
      { sep: true },
      {
        label: "Bring All to Front",
        action: () => {
          windows.forEach((_, id) => {
            const w = windows.get(id);
            if (w && !w.minimized) focusWindow(id);
          });
        },
      },
    ],
    help: [{ label: "GlassOS Help", action: () => openApp("about") }],
  };

  function showDropdown(anchor, items) {
    closeOverlays();
    const host = dropdownContent || dropdown;
    host.innerHTML = "";
    items.forEach((item) => {
      if (item.sep) {
        const sep = document.createElement("div");
        sep.className = "menu-sep";
        host.appendChild(sep);
        return;
      }
      const row = document.createElement("button");
      row.type = "button";
      row.className = "menu-row";
      row.setAttribute("role", "menuitem");
      row.disabled = !!item.disabled;
      row.innerHTML = `<span>${escapeHtml(item.label)}</span>${
        item.shortcut ? `<span class="shortcut">${escapeHtml(item.shortcut)}</span>` : ""
      }`;
      row.addEventListener("click", () => {
        closeOverlays();
        item.action?.();
      });
      host.appendChild(row);
    });

    const rect = anchor.getBoundingClientRect();
    dropdown.hidden = false;
    dropdown.style.left = `${rect.left}px`;
    dropdown.style.top = `${rect.bottom + 2}px`;
    anchor.setAttribute("aria-expanded", "true");
  }

  document.getElementById("appleMenuBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    const btn = e.currentTarget;
    if (btn.getAttribute("aria-expanded") === "true") {
      closeOverlays();
      return;
    }
    showDropdown(btn, MENU_ITEMS.apple);
  });

  document.querySelectorAll(".menu-item[data-menu]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const key = btn.dataset.menu;
      if (btn.getAttribute("aria-expanded") === "true") {
        closeOverlays();
        return;
      }
      showDropdown(btn, MENU_ITEMS[key] || []);
    });
  });

  // ── Control Center ────────────────────────────────────────────

  controlCenterBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = !controlCenter.hidden;
    closeOverlays();
    if (!open) controlCenter.hidden = false;
  });

  controlCenter.addEventListener("click", (e) => e.stopPropagation());

  document.querySelectorAll(".cc-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.classList.toggle("active");
    });
  });

  document.getElementById("ccOpenWallpaper").addEventListener("click", (e) => {
    e.stopPropagation();
    closeOverlays();
    openApp("wallpaper");
  });

  const brightness = document.getElementById("brightness");
  brightness.addEventListener("input", () => {
    document.documentElement.style.setProperty("--brightness", brightness.value);
  });

  // ── Desktop icons ─────────────────────────────────────────────

  desktop.querySelectorAll(".desktop-icon").forEach((icon) => {
    icon.addEventListener("click", (e) => {
      e.stopPropagation();
      desktop.querySelectorAll(".desktop-icon").forEach((i) => i.classList.remove("selected"));
      icon.classList.add("selected");
    });
    icon.addEventListener("dblclick", () => {
      openApp(icon.dataset.app);
    });
  });

  // ── Context menu ──────────────────────────────────────────────

  desktop.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    closeOverlays();
    const items = [
      { label: "New Folder", disabled: true },
      { sep: true },
      { label: "Change Wallpaper…", action: () => openApp("wallpaper") },
    ];

    WALLPAPERS.forEach((wp) => {
      items.push({
        label: `${wp.name}${wp.id === currentWallpaper ? "  ✓" : ""}`,
        action: () => setWallpaper(wp.id),
      });
    });

    items.push(
      { sep: true },
      { label: "Open Finder", action: () => openApp("finder") },
      { label: "Open Notes", action: () => openApp("notes") },
      { label: "About GlassOS", action: () => openApp("about") }
    );

    const host = contextContent || contextMenu;
    host.innerHTML = "";
    items.forEach((item) => {
      if (item.sep) {
        const sep = document.createElement("div");
        sep.className = "menu-sep";
        host.appendChild(sep);
        return;
      }
      const row = document.createElement("button");
      row.type = "button";
      row.className = "menu-row";
      row.disabled = !!item.disabled;
      row.textContent = item.label;
      row.addEventListener("click", () => {
        closeOverlays();
        item.action?.();
      });
      host.appendChild(row);
    });
    contextMenu.hidden = false;
    const x = Math.min(e.clientX, window.innerWidth - 220);
    const y = Math.min(e.clientY, window.innerHeight - 280);
    contextMenu.style.left = `${x}px`;
    contextMenu.style.top = `${y}px`;
  });

  // ── Global click / keys ───────────────────────────────────────

  document.addEventListener("mousedown", (e) => {
    if (
      !e.target.closest(".dropdown") &&
      !e.target.closest(".menu-item") &&
      !e.target.closest(".control-center") &&
      !e.target.closest("#controlCenterBtn") &&
      !e.target.closest(".context-menu")
    ) {
      closeOverlays();
    }
    if (!e.target.closest(".desktop-icon")) {
      desktop.querySelectorAll(".desktop-icon").forEach((i) => i.classList.remove("selected"));
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeOverlays();
      return;
    }
    const meta = e.metaKey || e.ctrlKey;
    if (!meta) return;
    if (e.key === "w" || e.key === "W") {
      if (focusedId) {
        e.preventDefault();
        closeWindow(focusedId);
      }
    } else if (e.key === "m" || e.key === "M") {
      if (focusedId) {
        e.preventDefault();
        minimizeWindow(focusedId);
      }
    } else if (e.key === "n" || e.key === "N") {
      e.preventDefault();
      openApp("finder");
    }
  });

  // ── Boot ──────────────────────────────────────────────────────

  function boot() {
    wallpaperEl.dataset.wallpaper = currentWallpaper;
    applyWallpaperAnimState();
    buildDock();
    buildCcWallpaperStrip();

    // Prefer reduced motion: skip theatrical boot
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce) {
      document.body.classList.remove("booting");
      bootVeil.classList.add("done");
      setTimeout(() => openApp("wallpaper"), 100);
      return;
    }

    setTimeout(() => {
      bootVeil.classList.add("done");
      document.body.classList.remove("booting");
    }, 900);

    setTimeout(() => openApp("wallpaper"), 1400);
  }

  boot();
})();
