/**
 * GlassOS — macOS-style liquid glass desktop shell
 * Vanilla JS window manager + dock + menus
 */

(() => {
  "use strict";

  // ── App registry (add new apps here) ──────────────────────────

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
              <p>Welcome to GlassOS. This is a liquid-glass desktop shell — tell me what apps and features to add next.</p>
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
            <div class="version">Version 1.0 — Liquid Glass</div>
            <p>A macOS-inspired desktop built with vanilla HTML, CSS, and JavaScript. Frosted panels, traffic lights, dock magnification, and a real window manager.</p>
            <div class="hint">Tell me what to add — apps, widgets, wallpapers, sounds, file system…</div>
          </div>`;
      },
    },
  };

  const DOCK_ORDER = ["finder", "notes", "about", "|", "trash"];

  // ── State ─────────────────────────────────────────────────────

  let zTop = 10;
  /** @type {Map<string, { el: HTMLElement, appId: string, minimized: boolean }>} */
  const windows = new Map();
  let focusedId = null;
  let windowSeq = 0;

  // ── DOM refs ──────────────────────────────────────────────────

  const windowsRoot = document.getElementById("windowsRoot");
  const dockEl = document.getElementById("dock");
  const clockEl = document.getElementById("clock");
  const dropdown = document.getElementById("dropdown");
  const controlCenter = document.getElementById("controlCenter");
  const controlCenterBtn = document.getElementById("controlCenterBtn");
  const contextMenu = document.getElementById("contextMenu");
  const desktop = document.getElementById("desktop");
  const menubarAppName = document.querySelector(".menu-app-name");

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
    dropdown.innerHTML = "";
    controlCenter.hidden = true;
    contextMenu.hidden = true;
    document.querySelectorAll(".menu-item[aria-expanded]").forEach((b) => {
      b.setAttribute("aria-expanded", "false");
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

  function buildDock() {
    dockEl.innerHTML = "";
    for (const id of DOCK_ORDER) {
      if (id === "|") {
        const sep = document.createElement("div");
        sep.className = "dock-sep";
        sep.setAttribute("aria-hidden", "true");
        dockEl.appendChild(sep);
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
        btn.addEventListener("click", () => {
          // placeholder — ready for trash behavior
        });
        dockEl.appendChild(btn);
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
      dockEl.appendChild(btn);
    }
    refreshDockDots();
  }

  function refreshDockDots() {
    const openApps = new Set([...windows.values()].map((w) => w.appId));
    dockEl.querySelectorAll(".dock-item[data-dock]").forEach((btn) => {
      const id = btn.dataset.dock;
      btn.classList.toggle("open", openApps.has(id));
    });
  }

  // ── Window manager ────────────────────────────────────────────

  function openApp(appId) {
    // Focus existing window of same app if only one allowed
    for (const [id, win] of windows) {
      if (win.appId === appId) {
        if (win.minimized) restoreWindow(id);
        focusWindow(id);
        return;
      }
    }

    const app = APPS[appId];
    if (!app) return;

    const id = uid(appId);
    const el = document.createElement("div");
    el.className = "window";
    el.dataset.windowId = id;
    el.style.width = `${app.width}px`;
    el.style.height = `${app.height}px`;

    // Cascade position
    const offset = (windows.size % 6) * 28;
    const maxLeft = Math.max(40, window.innerWidth - app.width - 40);
    const maxTop = Math.max(40, window.innerHeight - app.height - 120);
    el.style.left = `${Math.min(80 + offset, maxLeft)}px`;
    el.style.top = `${Math.min(40 + offset, maxTop)}px`;

    el.innerHTML = `
      <div class="window-titlebar">
        <div class="traffic-lights">
          <button type="button" class="traffic close" data-action="close" aria-label="Close"></button>
          <button type="button" class="traffic min" data-action="min" aria-label="Minimize"></button>
          <button type="button" class="traffic max" data-action="max" aria-label="Zoom"></button>
        </div>
        <div class="window-title">${escapeHtml(app.title)}</div>
      </div>
      <div class="window-body"></div>
      <div class="window-resize" aria-hidden="true"></div>`;

    const body = el.querySelector(".window-body");
    app.render(body);

    // Traffic lights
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

    // Focus on mousedown
    el.addEventListener("mousedown", () => focusWindow(id));

    // Drag
    setupDrag(el, id);
    setupResize(el, id, app);

    // Double-click titlebar to zoom
    el.querySelector(".window-titlebar").addEventListener("dblclick", () => toggleMaximize(id));

    windowsRoot.appendChild(el);
    windows.set(id, { el, appId, minimized: false, maximized: false });
    focusWindow(id);
    refreshDockDots();
  }

  function closeWindow(id) {
    const win = windows.get(id);
    if (!win) return;
    win.el.remove();
    windows.delete(id);
    if (focusedId === id) {
      focusedId = null;
      // Focus next topmost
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
  }

  function minimizeWindow(id) {
    const win = windows.get(id);
    if (!win) return;
    win.minimized = true;
    win.el.classList.add("minimized");
    if (focusedId === id) {
      focusedId = null;
      updateMenuAppName(null);
      win.el.classList.remove("focused");
    }
    refreshDockDots();
  }

  function restoreWindow(id) {
    const win = windows.get(id);
    if (!win) return;
    win.minimized = false;
    win.el.classList.remove("minimized");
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
      startX = e.clientX;
      startY = e.clientY;
      origLeft = parseFloat(el.style.left) || 0;
      origTop = parseFloat(el.style.top) || 0;
      e.preventDefault();
    });

    window.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      el.style.left = `${origLeft + dx}px`;
      el.style.top = `${Math.max(0, origTop + dy)}px`;
    });

    window.addEventListener("mouseup", () => {
      dragging = false;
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
      startX = e.clientX;
      startY = e.clientY;
      startW = el.offsetWidth;
      startH = el.offsetHeight;
      e.preventDefault();
      e.stopPropagation();
    });

    window.addEventListener("mousemove", (e) => {
      if (!resizing) return;
      const w = Math.max(app.minWidth || 280, startW + (e.clientX - startX));
      const h = Math.max(app.minHeight || 180, startH + (e.clientY - startY));
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
    });

    window.addEventListener("mouseup", () => {
      resizing = false;
    });
  }

  // ── Menus ─────────────────────────────────────────────────────

  const MENU_ITEMS = {
    apple: [
      { label: "About GlassOS", action: () => openApp("about") },
      { sep: true },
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
      { label: "Show Desktop Icons", disabled: true },
      { label: "Enter Full Screen", action: () => focusedId && toggleMaximize(focusedId) },
    ],
    go: [
      { label: "Home", action: () => openApp("finder") },
      { label: "Notes", action: () => openApp("notes") },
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
    help: [
      { label: "GlassOS Help", action: () => openApp("about") },
    ],
  };

  function showDropdown(anchor, items) {
    closeOverlays();
    dropdown.innerHTML = "";
    items.forEach((item) => {
      if (item.sep) {
        const sep = document.createElement("div");
        sep.className = "menu-sep";
        dropdown.appendChild(sep);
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
      dropdown.appendChild(row);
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
      { label: "Get Info", disabled: true },
      { label: "Change Wallpaper…", disabled: true },
      { sep: true },
      { label: "Open Finder", action: () => openApp("finder") },
      { label: "Open Notes", action: () => openApp("notes") },
      { label: "About GlassOS", action: () => openApp("about") },
    ];
    contextMenu.innerHTML = "";
    items.forEach((item) => {
      if (item.sep) {
        const sep = document.createElement("div");
        sep.className = "menu-sep";
        contextMenu.appendChild(sep);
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
      contextMenu.appendChild(row);
    });
    contextMenu.hidden = false;
    const x = Math.min(e.clientX, window.innerWidth - 220);
    const y = Math.min(e.clientY, window.innerHeight - 200);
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

  buildDock();
  // Soft landing: open About once so the glass UI is obvious
  setTimeout(() => openApp("about"), 280);
})();
