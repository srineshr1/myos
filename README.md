# GlassOS

macOS-style desktop shell with liquid glass UI (vanilla HTML/CSS/JS).

## Open

From repo root:

```bash
python3 -m http.server 8765
```

Then open: http://localhost:8765/projects/glassos/

Or open `index.html` directly in a browser.

## What’s included

| Piece | Behavior |
|-------|----------|
| **Menu bar** | Apple menu, File/Edit/View/…, clock, Control Center |
| **Dock** | App icons, hover magnification, open-app dots |
| **Windows** | Drag, resize, close / minimize / zoom, focus stacking |
| **Finder** | Sidebar + file grid (shell UI) |
| **Notes** | Text editor; auto-saves to `localStorage` |
| **About** | Version card |
| **Desktop** | Icons (double-click to open), right-click menu |

## Shortcuts

| Key | Action |
|-----|--------|
| ⌘/Ctrl+N | Open Finder |
| ⌘/Ctrl+W | Close focused window |
| ⌘/Ctrl+M | Minimize focused window |
| Esc | Dismiss menus / Control Center |

## Extending

Apps are registered in `app.js` under `APPS`. Add an entry, put its id in `DOCK_ORDER`, and optionally add a desktop icon in `index.html`.

## Stack

No build step, no frameworks, no npm.
# myos
