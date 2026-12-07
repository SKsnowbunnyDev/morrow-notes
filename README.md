# Morrow

A calm, Markdown-first space for notes and project planning. Everything stays in your browser — no account, no cloud.

## Get started

```sh
npm install
npm run dev
```

Build for production:

```sh
npm run build
npm run preview
```

## Features

- Write and preview Markdown (headings, lists, tasks, quotes, code, tables, links)
- Organize notes into colored projects; star favorites; search titles and content
- Project tasks with progress
- Import / export `.md` files
- Dark mode, responsive layout, keyboard shortcuts
- Data lives in `localStorage` on this device

### Shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘/Ctrl + K` | Focus search |
| `⌘/Ctrl + Shift + N` | New note |
| `⌘/Ctrl + E` | Toggle write / preview |
| `Esc` | Close mobile nav |

## Architecture

```
src/
  App.jsx              # Shell + orchestration
  components/          # Icon, MarkdownPreview, ErrorBoundary
  hooks/               # useLocalStorage
  data/                # Seed notes & projects
  utils/               # ids, markdown renderer
```

Storage keys are namespaced as `morrow-*` so older demo data does not collide.

## License

MIT — use it, fork it, make it yours.
