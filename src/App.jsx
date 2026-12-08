import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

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
    content: `# A softer first impression

The new site should feel **warm, useful, and unmistakably ours**. Less noise, more room for the work to speak.

## What we’re solving
- Make the portfolio easier to explore
- Tell the studio story in fewer, better words
- Give every project a little more breathing room

> Good design is as much about what you leave out.

## Next up
- [ ] Gather references from the team
- [ ] Map the new home page
- [ ] Share first directions on Friday`,
  },
  {
    id: 'ideas',
    title: 'Small ideas, big feeling',
    projectId: 'studio',
    favorite: true,
    updated: '2026-12-02T16:20:00.000Z',
    content: `# Small ideas, big feeling

A running list of the little details that make a product feel considered.

- A friendly empty state that still feels useful
- **One clear next step** on every screen
- A tiny moment of delight after a task is done

\`Less, but with more feeling.\``,
  },
  {
    id: 'interview',
    title: 'Interview notes — Maya',
    projectId: 'research',
    favorite: false,
    updated: '2026-12-01T11:05:00.000Z',
    content: `# Maya Chen · 01 Dec

### The best part
“I want to capture something quickly and trust that I’ll find it again.”

### Patterns to explore
- People organize around **projects**, not file types
- Search is where people go when their system gets fuzzy
- A preview makes Markdown feel much less intimidating

## Follow-up
- [ ] Send a thank-you note`,
  },
  {
    id: 'sunday',
    title: 'A slower Sunday',
    projectId: 'personal',
    favorite: false,
    updated: '2026-11-29T09:10:00.000Z',
    content: `# A slower Sunday

Leave a little white space in the week. Make soup. Take the long way home.

> Not every good idea needs to become a plan.`,
  },
]

const initialTasks = [
  { id: 'task-1', projectId: 'studio', title: 'Gather visual references', done: true, due: 'Today' },
  { id: 'task-2', projectId: 'studio', title: 'Sketch the home page', done: false, due: 'Today' },
  { id: 'task-3', projectId: 'studio', title: 'Review with the team', done: false, due: 'Tomorrow' },
  { id: 'task-4', projectId: 'research', title: 'Send a thank-you note', done: false, due: 'Tomorrow' },
  { id: 'task-5', projectId: 'personal', title: 'Pick up fresh flowers', done: true, due: 'This week' },
]

function readStored(key, fallback) {
  try {
    const stored = window.localStorage.getItem(key)
    return stored ? JSON.parse(stored) : fallback
  } catch {
    return fallback
  }
}

function Icon({ name, size = 18, ...props }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></>,
    note: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
    star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3z" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    dots: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    list: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4 6h.01M4 12h.01M4 18h.01" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z" /><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20" /></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5M12 15V3" /></>,
    panel: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M9 3v18" /></>,
    command: <><path d="M9 7V5a2 2 0 1 0-2 2h10a2 2 0 1 0-2-2v14a2 2 0 1 0 2-2H7a2 2 0 1 0 2 2z" /></>,
    sparkle: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z" /><path d="m19 14 1 2.5 2.5 1-2.5 1L19 21l-1-2.5-2.5-1 2.5-1L19 14z" /></>,
  }

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {paths[name]}
    </svg>
  )
}

function InlineMarkdown({ text }) {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g)
  return tokens.map((token, index) => {
    if (token.startsWith('`') && token.endsWith('`')) return <code key={index}>{token.slice(1, -1)}</code>
    if (token.startsWith('**') && token.endsWith('**')) return <strong key={index}>{token.slice(2, -2)}</strong>
    if (token.startsWith('*') && token.endsWith('*')) return <em key={index}>{token.slice(1, -1)}</em>
    const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (link) {
      const safeUrl = /^(https?:|mailto:)/i.test(link[2])
      return safeUrl
        ? <a key={index} href={link[2]} target="_blank" rel="noreferrer">{link[1]}</a>
        : <span key={index}>{link[1]}</span>
    }
    return token
  })
}

function MarkdownPreview({ content }) {
  const lines = content.split('\n')
  const rendered = []
  let listItems = []
  let codeLines = []
  let inCode = false

  const flushList = () => {
    if (!listItems.length) return
    rendered.push(<ul key={`list-${rendered.length}`}>{listItems}</ul>)
    listItems = []
  }

  lines.forEach((line, index) => {
    if (line.trim().startsWith('```')) {
      flushList()
      if (inCode) {
        rendered.push(<pre key={`code-${index}`}><code>{codeLines.join('\n')}</code></pre>)
        codeLines = []
      }
      inCode = !inCode
      return
    }
    if (inCode) {
      codeLines.push(line)
      return
    }
    const bullet = line.match(/^\s*[-*]\s+(.*)$/)
    if (bullet) {
      const task = bullet[1].match(/^\[([ xX])\]\s+(.*)$/)
      listItems.push(
        <li className={task ? 'preview-task' : ''} key={index}>
          {task && <span className={task[1].toLowerCase() === 'x' ? 'preview-check is-checked' : 'preview-check'}>{task[1].toLowerCase() === 'x' ? <Icon name="check" size={11} /> : null}</span>}
          <InlineMarkdown text={task ? task[2] : bullet[1]} />
        </li>,
      )
      return
    }
    flushList()
    if (!line.trim()) return
    if (/^###\s/.test(line)) rendered.push(<h3 key={index}><InlineMarkdown text={line.replace(/^###\s+/, '')} /></h3>)
    else if (/^##\s/.test(line)) rendered.push(<h2 key={index}><InlineMarkdown text={line.replace(/^##\s+/, '')} /></h2>)
    else if (/^#\s/.test(line)) rendered.push(<h1 key={index}><InlineMarkdown text={line.replace(/^#\s+/, '')} /></h1>)
    else if (/^>\s?/.test(line)) rendered.push(<blockquote key={index}><InlineMarkdown text={line.replace(/^>\s?/, '')} /></blockquote>)
    else rendered.push(<p key={index}><InlineMarkdown text={line} /></p>)
  })
  flushList()
  if (inCode) rendered.push(<pre key="code-end"><code>{codeLines.join('\n')}</code></pre>)

  return <div className="markdown-body">{rendered}</div>
}

function App() {
  const [projects, setProjects] = useState(() => readStored('little-notes-projects', initialProjects))
  const [notes, setNotes] = useState(() => readStored('little-notes-notes', initialNotes))
  const [tasks, setTasks] = useState(() => readStored('little-notes-tasks', initialTasks))
  const [selectedId, setSelectedId] = useState(() => readStored('little-notes-selected', 'kickoff'))
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [mode, setMode] = useState('write')
  const [taskDraft, setTaskDraft] = useState('')
  const searchRef = useRef(null)

  useEffect(() => window.localStorage.setItem('little-notes-projects', JSON.stringify(projects)), [projects])
  useEffect(() => window.localStorage.setItem('little-notes-notes', JSON.stringify(notes)), [notes])
  useEffect(() => window.localStorage.setItem('little-notes-tasks', JSON.stringify(tasks)), [tasks])
  useEffect(() => window.localStorage.setItem('little-notes-selected', JSON.stringify(selectedId)), [selectedId])

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchRef.current?.focus()
      }
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'n') {
        event.preventDefault()
        createNote()
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  })

  const selectedNote = notes.find((note) => note.id === selectedId) ?? notes[0]
  const selectedProject = projects.find((project) => project.id === selectedNote?.projectId) ?? projects[0]
  const projectTasks = tasks.filter((task) => task.projectId === selectedProject?.id)
  const completedTasks = projectTasks.filter((task) => task.done).length
  const filteredNotes = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return notes
      .filter((note) => {
        if (filter === 'favorites' && !note.favorite) return false
        if (projects.some((project) => project.id === filter) && note.projectId !== filter) return false
        if (!normalizedQuery) return true
        return `${note.title} ${note.content}`.toLowerCase().includes(normalizedQuery)
      })
      .sort((a, b) => new Date(b.updated) - new Date(a.updated))
      .slice(0, filter === 'recent' ? 3 : undefined)
  }, [filter, notes, projects, query])

  function createNote() {
    const projectId = projects.some((project) => project.id === filter) ? filter : selectedProject?.id ?? projects[0]?.id
    const note = {
      id: `note-${Date.now()}`,
      title: 'Untitled note',
      projectId,
      favorite: false,
      updated: new Date().toISOString(),
      content: '# Untitled note\n\nStart writing in Markdown…',
    }
    setNotes((current) => [note, ...current])
    setSelectedId(note.id)
    setFilter('all')
    setMode('write')
  }

  function updateSelectedNote(changes) {
    if (!selectedNote) return
    setNotes((current) => current.map((note) => (
      note.id === selectedNote.id
        ? { ...note, ...changes, updated: new Date().toISOString() }
        : note
    )))
  }

  function addProject() {
    const name = window.prompt('What is this project called?')
    if (!name?.trim()) return
    const colors = ['#b99cff', '#f0a76b', '#81b9a2', '#e58a9a', '#79a7cf']
    const project = {
      id: `project-${Date.now()}`,
      name: name.trim(),
      description: 'A new space for your ideas.',
      color: colors[projects.length % colors.length],
    }
    setProjects((current) => [...current, project])
    setFilter(project.id)
  }

  function addTask(event) {
    event.preventDefault()
    if (!taskDraft.trim() || !selectedProject) return
    setTasks((current) => [...current, {
      id: `task-${Date.now()}`,
      projectId: selectedProject.id,
      title: taskDraft.trim(),
      done: false,
      due: 'No date',
    }])
    setTaskDraft('')
  }

  function exportNote() {
    if (!selectedNote) return
    const file = new Blob([selectedNote.content], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = `${selectedNote.title.trim().replace(/[^\w-]+/g, '-').replace(/^-|-$/g, '') || 'note'}.md`
    link.click()
    URL.revokeObjectURL(url)
  }

  const heading = filter === 'favorites'
    ? 'Starred notes'
    : filter === 'recent'
      ? 'Recent activity'
    : projects.find((project) => project.id === filter)?.name ?? 'All notes'

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Morrow home" onClick={(event) => { event.preventDefault(); setFilter('all') }}>
          <span className="brand-mark"><Icon name="sparkle" size={19} /></span>
          <span>morrow<span className="brand-period">.</span></span>
        </a>

        <label className="search-box">
          <Icon name="search" size={16} />
          <input
            ref={searchRef}
            aria-label="Search notes"
            placeholder="Search anything"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <kbd>⌘ K</kbd>
        </label>

        <div className="sidebar-section">
          <p className="section-label">LIBRARY</p>
          <button className={`nav-item ${filter === 'all' ? 'is-active' : ''}`} onClick={() => setFilter('all')}>
            <Icon name="grid" size={17} /><span>All notes</span><span className="nav-count">{notes.length}</span>
          </button>
          <button className={`nav-item ${filter === 'favorites' ? 'is-active' : ''}`} onClick={() => setFilter('favorites')}>
            <Icon name="star" size={17} /><span>Starred</span>
          </button>
          <button className={`nav-item ${filter === 'recent' ? 'is-active' : ''}`} onClick={() => { setFilter('recent'); setQuery('') }}>
            <Icon name="clock" size={17} /><span>Recently viewed</span>
          </button>
        </div>

        <div className="sidebar-section project-nav">
          <div className="section-heading">
            <p className="section-label">PROJECTS</p>
            <button className="icon-button subtle-button" aria-label="Create a project" onClick={addProject}><Icon name="plus" size={16} /></button>
          </div>
          {projects.map((project) => {
            const count = notes.filter((note) => note.projectId === project.id).length
            return (
              <button
                className={`nav-item project-item ${filter === project.id ? 'is-active' : ''}`}
                key={project.id}
                onClick={() => setFilter(project.id)}
              >
                <span className="project-dot" style={{ '--project-color': project.color }} />
                <span>{project.name}</span><span className="nav-count">{count}</span>
              </button>
            )
          })}
          <button className="add-project" onClick={addProject}><Icon name="plus" size={15} /> New project</button>
        </div>

        <div className="sidebar-bottom">
          <div className="storage-card">
            <div className="storage-icon"><Icon name="book" size={17} /></div>
            <div><strong>Your space</strong><span>Just for your thoughts</span></div>
            <span className="sync-dot" title="Saved on this device" />
          </div>
          <button className="profile-button">
            <span className="avatar">A</span>
            <span className="profile-copy"><strong>Alex Morgan</strong><small>Personal workspace</small></span>
            <Icon name="dots" size={17} />
          </button>
        </div>
      </aside>

      <aside className="note-sidebar">
        <div className="note-sidebar-top">
          <div className="eyebrow"><span className="eyebrow-dot" /> YOUR WORKSPACE</div>
          <div className="notes-heading-row">
            <h1>{heading}</h1>
            <button className="icon-button create-note-button" aria-label="Create a new note" onClick={createNote}><Icon name="plus" size={18} /></button>
          </div>
          <p className="notes-subtitle">{filteredNotes.length} {filteredNotes.length === 1 ? 'note' : 'notes'} to come back to</p>
        </div>
        <div className="note-list">
          {filteredNotes.map((note) => {
            const project = projects.find((item) => item.id === note.projectId)
            const preview = note.content.split('\n').find((line) => line.trim() && !line.startsWith('#')) ?? 'A new note'
            return (
              <button
                className={`note-card ${selectedNote?.id === note.id ? 'is-selected' : ''}`}
                key={note.id}
                onClick={() => { setSelectedId(note.id); setMode('write') }}
              >
                <div className="note-card-top">
                  <span className="note-project-dot" style={{ '--project-color': project?.color }} />
                  <span>{project?.name ?? 'Unsorted'}</span>
                  {note.favorite && <Icon className="note-star" name="star" size={13} />}
                </div>
                <strong>{note.title || 'Untitled note'}</strong>
                <span className="note-preview">{preview.replace(/^[-*>]\s*/, '')}</span>
                <span className="note-date">{new Date(note.updated).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
              </button>
            )
          })}
          {!filteredNotes.length && (
            <div className="empty-notes">
              <span className="empty-icon"><Icon name="search" size={20} /></span>
              <strong>Nothing here just yet</strong>
              <p>Try a different search, or make a fresh note.</p>
              <button className="text-button" onClick={createNote}>Create a note <Icon name="chevron" size={14} /></button>
            </div>
          )}
        </div>
        <button className="quick-capture" onClick={createNote}>
          <span className="quick-capture-icon"><Icon name="plus" size={16} /></span>
          <span><strong>Catch a thought</strong><small>A blank page is a good start.</small></span>
          <span className="capture-shortcut">↵</span>
        </button>
      </aside>

      <main className="main-panel">
        {selectedNote ? (
          <>
            <header className="editor-topbar">
              <div className="breadcrumbs">
                <span>Notes</span><Icon name="chevron" size={14} />
                <span>{selectedProject?.name ?? 'Unsorted'}</span><Icon name="chevron" size={14} />
                <span className="breadcrumb-current">{selectedNote.title || 'Untitled note'}</span>
              </div>
              <div className="topbar-actions">
                <span className="saved-status"><span className="sync-dot" /> All changes saved</span>
                <button className="icon-button topbar-icon" aria-label="Export Markdown file" title="Download Markdown" onClick={exportNote}><Icon name="download" size={17} /></button>
                <button className={`icon-button topbar-icon star-button ${selectedNote.favorite ? 'is-starred' : ''}`} aria-label={selectedNote.favorite ? 'Remove from starred' : 'Add to starred'} onClick={() => updateSelectedNote({ favorite: !selectedNote.favorite })}><Icon name="star" size={17} /></button>
                <span className="topbar-divider" />
                <span className="avatar avatar-small">A</span>
              </div>
            </header>

            <div className="editor-grid">
              <section className="document-column">
                <div className="document-toolbar">
                  <div className="document-meta"><span className="meta-project-dot" style={{ '--project-color': selectedProject?.color }} /> {selectedProject?.name ?? 'Unsorted'} <span className="meta-separator">·</span> Edited {new Date(selectedNote.updated).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                  <div className="view-switch" role="tablist" aria-label="Note view">
                    <button className={mode === 'write' ? 'is-active' : ''} role="tab" aria-selected={mode === 'write'} onClick={() => setMode('write')}><Icon name="note" size={14} /> Write</button>
                    <button className={mode === 'preview' ? 'is-active' : ''} role="tab" aria-selected={mode === 'preview'} onClick={() => setMode('preview')}><Icon name="book" size={14} /> Preview</button>
                  </div>
                </div>
                {mode === 'write' ? (
                  <div className="writing-surface">
                    <input
                      className="document-title"
                      aria-label="Note title"
                      value={selectedNote.title}
                      placeholder="Untitled note"
                      onChange={(event) => updateSelectedNote({ title: event.target.value })}
                    />
                    <div className="markdown-hint"><Icon name="sparkle" size={13} /> A little Markdown goes a long way</div>
                    <textarea
                      className="markdown-editor"
                      aria-label="Note content in Markdown"
                      value={selectedNote.content}
                      spellCheck="false"
                      onChange={(event) => updateSelectedNote({ content: event.target.value })}
                    />
                    <div className="editor-footer">
                      <span><Icon name="command" size={13} /> Markdown supported</span>
                      <span>{selectedNote.content.trim().split(/\s+/).filter(Boolean).length} words</span>
                    </div>
                  </div>
                ) : (
                  <article className="preview-surface" key={selectedNote.id}>
                    <h1 className="preview-title">{selectedNote.title || 'Untitled note'}</h1>
                    <MarkdownPreview content={selectedNote.content} />
                    <div className="preview-footer"><span className="preview-footer-dot" /> You’re all caught up</div>
                  </article>
                )}
              </section>

              <aside className="project-panel">
                <div className="project-panel-head">
                  <div className="panel-title-row"><span className="panel-project-dot" style={{ '--project-color': selectedProject?.color }} /><span className="panel-kicker">PROJECT</span><button className="icon-button panel-more" aria-label="Project options"><Icon name="dots" size={17} /></button></div>
                  <h2>{selectedProject?.name ?? 'Unsorted'}</h2>
                  <p>{selectedProject?.description ?? 'A space for your ideas.'}</p>
                  <div className="progress-caption"><span>Project progress</span><strong>{projectTasks.length ? Math.round((completedTasks / projectTasks.length) * 100) : 0}%</strong></div>
                  <div className="progress-track"><span style={{ width: `${projectTasks.length ? (completedTasks / projectTasks.length) * 100 : 0}%` }} /></div>
                  <div className="progress-foot"><span>{completedTasks} of {projectTasks.length} tasks done</span><span className="progress-spark"><Icon name="sparkle" size={13} /></span></div>
                </div>

                <div className="task-section">
                  <div className="task-heading"><div><Icon name="list" size={16} /><h3>Up next</h3></div><span className="task-count">{projectTasks.filter((task) => !task.done).length}</span></div>
                  <div className="task-list">
                    {projectTasks.map((task) => (
                      <label className={`task-row ${task.done ? 'is-done' : ''}`} key={task.id}>
                        <input
                          type="checkbox"
                          checked={task.done}
                          onChange={() => setTasks((current) => current.map((item) => item.id === task.id ? { ...item, done: !item.done } : item))}
                        />
                        <span className="custom-checkbox"><Icon name="check" size={12} /></span>
                        <span className="task-copy"><span>{task.title}</span><small>{task.due}</small></span>
                      </label>
                    ))}
                    {!projectTasks.length && <p className="empty-tasks">A fresh project. Add your first little step.</p>}
                  </div>
                  <form className="add-task-form" onSubmit={addTask}>
                    <Icon name="plus" size={15} />
                    <input aria-label="Add a project task" placeholder="Add a small next step…" value={taskDraft} onChange={(event) => setTaskDraft(event.target.value)} />
                    {taskDraft && <button aria-label="Save task" type="submit"><Icon name="arrow" size={15} /></button>}
                  </form>
                </div>

                <button className="project-link" onClick={() => setFilter(selectedProject?.id ?? 'all')}>
                  <span className="project-link-icon"><Icon name="panel" size={16} /></span>
                  <span><strong>View project notes</strong><small>{notes.filter((note) => note.projectId === selectedProject?.id).length} notes in this space</small></span>
                  <Icon name="chevron" size={15} />
                </button>
                <div className="gentle-note"><span className="gentle-spark"><Icon name="sparkle" size={14} /></span><span><strong>Make room for ideas.</strong><small>There’s no wrong way to begin.</small></span></div>
              </aside>
            </div>
            <footer className="main-footer">
              <span><span className="footer-status" /> Your notes are yours, always.</span>
              <span>MADE FOR THE WAY YOU THINK <span className="footer-heart">✳</span></span>
            </footer>
          </>
        ) : (
          <div className="empty-editor">
            <span className="empty-editor-icon"><Icon name="note" size={25} /></span>
            <h2>A clean page, all yours.</h2>
            <p>Start a new note and see where your thoughts take you.</p>
            <button className="primary-button" onClick={createNote}><Icon name="plus" size={16} /> Create a note</button>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
