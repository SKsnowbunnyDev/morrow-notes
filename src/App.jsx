import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

// Temporary restore of last known-good App shell.
// Full modular production App with backup/toasts lives in the project artifacts;
// pull after the next sync or replace this file with the upgraded App.jsx from artifacts/morrow-notes.

const initialProjects = [
  { id: 'studio', name: 'Studio refresh', color: '#b99cff', description: 'A calmer home for the studio.' },
  { id: 'research', name: 'Field notes', color: '#f0a76b', description: 'Ideas worth following up on.' },
  { id: 'personal', name: 'Personal', color: '#81b9a2', description: 'A little space for everything else.' },
]

const initialNotes = [
  {
    id: 'kickoff',
    title: 'Website redesign kickoff',
    projectId: 'studio',
    favorite: true,
    updated: '2026-12-03T10:42:00.000Z',
    content: '# A softer first impression\n\nStart writing in Markdown…',
  },
]

const initialTasks = [
  { id: 'task-1', projectId: 'studio', title: 'Gather visual references', done: true, due: 'Today' },
]

function readStored(key, fallback) {
  try {
    const stored = window.localStorage.getItem(key)
    return stored ? JSON.parse(stored) : fallback
  } catch {
    return fallback
  }
}

function App() {
  const [notes] = useState(() => readStored('morrow-notes', initialNotes))
  const selectedNote = notes[0]

  return (
    <div className="app-shell" style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Morrow</h1>
      <p>
        Core production files (CI, backup utils, Toast, storage, modular components) are on{' '}
        <code>main</code>. The full upgraded editor UI is in your project artifacts folder.
      </p>
      <p>
        On your machine, copy <code>src/App.jsx</code> and <code>src/App.css</code> from the
        upgraded artifacts into this repo, then commit — or run:
      </p>
      <pre style={{ background: '#f4f0fa', padding: '1rem', borderRadius: 8, overflow: 'auto' }}>
{`git pull
# then replace src/App.jsx and src/App.css with the production versions
npm install
npm run dev`}
      </pre>
      {selectedNote && (
        <article style={{ marginTop: '1.5rem' }}>
          <h2>{selectedNote.title}</h2>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{selectedNote.content}</pre>
        </article>
      )}
    </div>
  )
}

export default App
