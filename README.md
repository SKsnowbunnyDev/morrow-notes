# Morrow

A calm, Markdown-first space for notes and project planning.  
Everything stays in your browser — no account, no cloud, no tracking.

![Status](https://img.shields.io/badge/status-production--ready-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

## Features

- Write and preview Markdown (headings, lists, tasks, quotes, code, tables, links)
- Organize notes into colored projects; star favorites; search titles and content
- Project tasks with progress
- Import / export individual `.md` files
- **Full JSON backup & restore** of all notes, projects, and tasks
- Dark mode, responsive layout, keyboard shortcuts
- Data lives in `localStorage` on this device (namespaced `morrow-*`)
- Error boundary so a single failure never wipes the UI
- Deploy-ready (Netlify, Vercel, static hosts)

### Shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘/Ctrl + K` | Focus search |
| `⌘/Ctrl + Shift + N` | New note |
| `⌘/Ctrl + E` | Toggle write / preview |
| `Esc` | Close mobile nav |

## Quick start

```sh
npm install
npm run dev
```

Build for production:

```sh
npm run build
npm run preview
```

## Architecture

```
src/
  App.jsx                 # Shell, state, orchestration
  components/
    Icon.jsx              # Inline SVG icon set
    MarkdownPreview.jsx   # Safe Markdown renderer
    ErrorBoundary.jsx     # UI crash recovery
    Toast.jsx             # Transient feedback
  hooks/
    useLocalStorage.js    # Persisted state + quota awareness
  data/
    initialData.js        # Seed projects, notes, tasks
  utils/
    id.js                 # ID generation
    markdown.js           # Markdown → React elements
    storage.js            # Backup build / parse / download
```

## Backup & restore

Use **Backup** / **Restore** in the sidebar to download or load a full JSON snapshot.  
Individual notes can still be exported/imported as Markdown from the editor toolbar.

## Deploy

Static SPA — any host that serves `dist/` works.

**Netlify / Vercel:** connect the repo; build command `npm run build`, publish directory `dist`.  
Config files (`netlify.toml`, `vercel.json`) are included for SPA routing.

**GitHub Pages:** build, then publish the `dist` folder (or use a GitHub Action).

## Production checklist

- [x] Modular source layout
- [x] localStorage namespacing & safe parse
- [x] Error boundary at root
- [x] Full data backup / restore
- [x] Toast feedback for user actions
- [x] CI workflow (lint + build)
- [x] PWA web manifest + theme-color meta
- [x] Optimized Vite build (manual chunks, sourcemaps)
- [x] MIT license

## License

MIT — use it, fork it, make it yours.
