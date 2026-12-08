import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import { Icon } from './components/Icon'
import { MarkdownPreview } from './components/MarkdownPreview'
import { Toast } from './components/Toast'
import { useLocalStorage } from './hooks/useLocalStorage'
import { initialNotes, initialProjects, initialTasks, PROJECT_COLORS } from './data/initialData'
import { createId } from './utils/id'
import { buildBackup, parseBackup, downloadJson } from './utils/storage'

function App() {
  const [projects, setProjects] = useLocalStorage('morrow-projects', initialProjects)
  const [notes, setNotes] = useLocalStorage('morrow-notes', initialNotes)
  const [tasks, setTasks] = useLocalStorage('morrow-tasks', initialTasks)
  const [selectedId, setSelectedId] = useLocalStorage('morrow-selected', 'kickoff')
  const [theme, setTheme] = useLocalStorage('morrow-theme', 'light')
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [mode, setMode] = useState('write')
  const [taskDraft, setTaskDraft] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [listOpen, setListOpen] = useState(true)
  const searchRef = useRef(null)
  const fileInputRef = useRef(null)
  const backupInputRef = useRef(null)
  const [toast, setToast] = useState(null)

  const notify = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() })
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const createNote = useCallback(() => {
    const projectId = projects.some((p) => p.id === filter) ? filter : projects[0]?.id
    const note = {
      id: createId('note'),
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
    setSidebarOpen(false)
  }, [filter, projects, setNotes, setSelectedId])

  useEffect(() => {
    const handleShortcut = (event) => {
      const meta = event.ctrlKey || event.metaKey
      if (meta && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchRef.current?.focus()
      }
      if (meta && event.shiftKey && event.key.toLowerCase() === 'n') {
        event.preventDefault()
        createNote()
      }
      if (meta && event.key.toLowerCase() === 'e') {
        event.preventDefault()
        setMode((m) => (m === 'write' ? 'preview' : 'write'))
      }
      if (event.key === 'Escape') {
        setSidebarOpen(false)
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [createNote])

  const selectedNote = notes.find((note) => note.id === selectedId) ?? notes[0] ?? null
  const selectedProject = projects.find((p) => p.id === selectedNote?.projectId) ?? projects[0]
  const projectTasks = tasks.filter((t) => t.projectId === selectedProject?.id)
  const completedTasks = projectTasks.filter((t) => t.done).length

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase()
    return notes
      .filter((note) => {
        if (filter === 'favorites' && !note.favorite) return false
        if (projects.some((p) => p.id === filter) && note.projectId !== filter) return false
        if (!q) return true
        return `${note.title} ${note.content}`.toLowerCase().includes(q)
      })
      .sort((a, b) => new Date(b.updated) - new Date(a.updated))
      .slice(0, filter === 'recent' ? 5 : undefined)
  }, [filter, notes, projects, query])

  function updateSelectedNote(changes) {
    if (!selectedNote) return
    setNotes((current) =>
      current.map((note) =>
        note.id === selectedNote.id ? { ...note, ...changes, updated: new Date().toISOString() } : note,
      ),
    )
  }

  function deleteSelectedNote() {
    if (!selectedNote) return
    if (!window.confirm(`Delete “${selectedNote.title || 'Untitled note'}”? This cannot be undone.`)) return
    const remaining = notes.filter((n) => n.id !== selectedNote.id)
    setNotes(remaining)
    setSelectedId(remaining[0]?.id ?? null)
  }

  function addProject() {
    const name = window.prompt('What is this project called?')
    if (!name?.trim()) return
    const project = {
      id: createId('project'),
      name: name.trim(),
      description: 'A new space for your ideas.',
      color: PROJECT_COLORS[projects.length % PROJECT_COLORS.length],
    }
    setProjects((current) => [...current, project])
    setFilter(project.id)
  }

  function renameProject(project) {
    const name = window.prompt('Rename project', project.name)
    if (!name?.trim() || name.trim() === project.name) return
    setProjects((current) => current.map((p) => (p.id === project.id ? { ...p, name: name.trim() } : p)))
  }

  function deleteProject(project) {
    if (projects.length <= 1) {
      window.alert('Keep at least one project.')
      return
    }
    if (!window.confirm(`Delete project “${project.name}” and move its notes to the first remaining project?`)) return
    const fallback = projects.find((p) => p.id !== project.id)
    setNotes((current) => current.map((n) => (n.projectId === project.id ? { ...n, projectId: fallback.id } : n)))
    setTasks((current) => current.filter((t) => t.projectId !== project.id))
    setProjects((current) => current.filter((p) => p.id !== project.id))
    if (filter === project.id) setFilter('all')
  }

  function addTask(event) {
    event.preventDefault()
    if (!taskDraft.trim() || !selectedProject) return
    setTasks((current) => [
      ...current,
      {
        id: createId('task'),
        projectId: selectedProject.id,
        title: taskDraft.trim(),
        done: false,
        due: 'No date',
      },
    ])
    setTaskDraft('')
  }

  function deleteTask(taskId) {
    setTasks((current) => current.filter((t) => t.id !== taskId))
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
    notify('Note exported as Markdown', 'success')
  }

  function exportBackup() {
    const payload = buildBackup({ projects, notes, tasks, theme })
    const stamp = new Date().toISOString().slice(0, 10)
    downloadJson(`morrow-backup-${stamp}.json`, payload)
    notify('Full backup downloaded', 'success')
  }

  function importBackup(event) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const payload = JSON.parse(String(reader.result || ''))
        const data = parseBackup(payload)
        if (!data) {
          notify('That file is not a valid Morrow backup', 'error')
          return
        }
        if (!window.confirm('Replace all notes, projects, and tasks on this device with the backup?')) return
        setProjects(data.projects)
        setNotes(data.notes)
        setTasks(data.tasks)
        setTheme(data.theme)
        setSelectedId(data.notes[0]?.id ?? null)
        setFilter('all')
        notify('Backup restored', 'success')
      } catch {
        notify('Could not read that backup file', 'error')
      }
    }
    reader.readAsText(file)
    event.target.value = ''
  }

  function importMarkdown(event) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const content = String(reader.result || '')
      const firstLine = content.split('\n').find((l) => l.trim()) || ''
      const title = firstLine.replace(/^#\s+/, '').trim() || file.name.replace(/\.md$/i, '') || 'Imported note'
      const note = {
        id: createId('note'),
        title,
        projectId: selectedProject?.id ?? projects[0]?.id,
        favorite: false,
        updated: new Date().toISOString(),
        content: content.startsWith('#') ? content : `# ${title}\n\n${content}`,
      }
      setNotes((current) => [note, ...current])
      setSelectedId(note.id)
      setMode('write')
      notify('Markdown imported', 'success')
    }
    reader.readAsText(file)
    event.target.value = ''
  }

  const heading =
    filter === 'favorites'
      ? 'Starred notes'
      : filter === 'recent'
        ? 'Recent activity'
        : projects.find((p) => p.id === filter)?.name ?? 'All notes'

  const progress = projectTasks.length ? Math.round((completedTasks / projectTasks.length) * 100) : 0

  return (
      <div className={`app-shell ${sidebarOpen ? 'sidebar-open' : ''} ${listOpen ? '' : 'list-collapsed'}`}>
        <button
          type="button"
          className="mobile-menu-btn"
          aria-label="Open navigation"
          onClick={() => setSidebarOpen(true)}
        >
          <Icon name="menu" size={18} />
        </button>

        {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} aria-hidden="true" />}

        <aside className="sidebar">
          <div className="sidebar-top-row">
            <a
              className="brand"
              href="#"
              aria-label="Morrow home"
              onClick={(e) => {
                e.preventDefault()
                setFilter('all')
                setSidebarOpen(false)
              }}
            >
              <span className="brand-mark">
                <Icon name="sparkle" size={19} />
              </span>
              <span>
                morrow<span className="brand-period">.</span>
              </span>
            </a>
            <button type="button" className="icon-button mobile-close" aria-label="Close navigation" onClick={() => setSidebarOpen(false)}>
              <Icon name="x" size={18} />
            </button>
          </div>

          <label className="search-box">
            <Icon name="search" size={16} />
            <input
              ref={searchRef}
              aria-label="Search notes"
              placeholder="Search anything"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <kbd>⌘ K</kbd>
          </label>

          <div className="sidebar-section">
            <p className="section-label">LIBRARY</p>
            <button type="button" className={`nav-item ${filter === 'all' ? 'is-active' : ''}`} onClick={() => { setFilter('all'); setSidebarOpen(false) }}>
              <Icon name="grid" size={17} />
              <span>All notes</span>
              <span className="nav-count">{notes.length}</span>
            </button>
            <button type="button" className={`nav-item ${filter === 'favorites' ? 'is-active' : ''}`} onClick={() => { setFilter('favorites'); setSidebarOpen(false) }}>
              <Icon name="star" size={17} />
              <span>Starred</span>
            </button>
            <button
              type="button"
              className={`nav-item ${filter === 'recent' ? 'is-active' : ''}`}
              onClick={() => {
                setFilter('recent')
                setQuery('')
                setSidebarOpen(false)
              }}
            >
              <Icon name="clock" size={17} />
              <span>Recently viewed</span>
            </button>
          </div>

          <div className="sidebar-section project-nav">
            <div className="section-heading">
              <p className="section-label">PROJECTS</p>
              <button type="button" className="icon-button subtle-button" aria-label="Create a project" onClick={addProject}>
                <Icon name="plus" size={16} />
              </button>
            </div>
            {projects.map((project) => {
              const count = notes.filter((n) => n.projectId === project.id).length
              return (
                <div key={project.id} className="project-row">
                  <button
                    type="button"
                    className={`nav-item project-item ${filter === project.id ? 'is-active' : ''}`}
                    onClick={() => {
                      setFilter(project.id)
                      setSidebarOpen(false)
                    }}
                  >
                    <span className="project-dot" style={{ '--project-color': project.color }} />
                    <span>{project.name}</span>
                    <span className="nav-count">{count}</span>
                  </button>
                  <div className="project-actions">
                    <button type="button" className="icon-button subtle-button" aria-label={`Rename ${project.name}`} onClick={() => renameProject(project)}>
                      <Icon name="dots" size={14} />
                    </button>
                    <button type="button" className="icon-button subtle-button danger" aria-label={`Delete ${project.name}`} onClick={() => deleteProject(project)}>
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                </div>
              )
            })}
            <button type="button" className="add-project" onClick={addProject}>
              <Icon name="plus" size={15} /> New project
            </button>
          </div>

          <div className="sidebar-bottom">
            <div className="storage-card">
              <div className="storage-icon">
                <Icon name="book" size={17} />
              </div>
              <div>
                <strong>Your space</strong>
                <span>Saved on this device</span>
              </div>
              <span className="sync-dot" title="Saved on this device" />
            </div>
            <div className="backup-row">
              <button type="button" className="backup-btn" onClick={exportBackup} title="Download a full JSON backup">
                Backup
              </button>
              <button type="button" className="backup-btn" onClick={() => backupInputRef.current?.click()} title="Restore from a Morrow JSON backup">
                Restore
              </button>
            </div>
            <div className="theme-row">
              <button
                type="button"
                className="theme-toggle"
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              >
                <Icon name={theme === 'light' ? 'moon' : 'sun'} size={16} />
                <span>{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
              </button>
            </div>
            <div className="profile-button">
              <span className="avatar">M</span>
              <span className="profile-copy">
                <strong>Morrow</strong>
                <small>Personal workspace</small>
              </span>
            </div>
          </div>
        </aside>

        <aside className="note-sidebar">
          <div className="note-sidebar-top">
            <div className="eyebrow">
              <span className="eyebrow-dot" /> YOUR WORKSPACE
            </div>
            <div className="notes-heading-row">
              <h1>{heading}</h1>
              <div className="notes-heading-actions">
                <button type="button" className="icon-button create-note-button" aria-label="Import Markdown" title="Import .md" onClick={() => fileInputRef.current?.click()}>
                  <Icon name="upload" size={16} />
                </button>
                <button type="button" className="icon-button create-note-button" aria-label="Create a new note" onClick={createNote}>
                  <Icon name="plus" size={18} />
                </button>
              </div>
            </div>
            <p className="notes-subtitle">
              {filteredNotes.length} {filteredNotes.length === 1 ? 'note' : 'notes'} to come back to
            </p>
            <input ref={fileInputRef} type="file" accept=".md,text/markdown,text/plain" hidden onChange={importMarkdown} />
          </div>
          <div className="note-list">
            {filteredNotes.map((note) => {
              const project = projects.find((p) => p.id === note.projectId)
              const preview = note.content.split('\n').find((line) => line.trim() && !line.startsWith('#')) ?? 'A new note'
              return (
                <button
                  type="button"
                  className={`note-card ${selectedNote?.id === note.id ? 'is-selected' : ''}`}
                  key={note.id}
                  onClick={() => {
                    setSelectedId(note.id)
                    setMode('write')
                    setSidebarOpen(false)
                  }}
                >
                  <div className="note-card-top">
                    <span className="note-project-dot" style={{ '--project-color': project?.color }} />
                    <span>{project?.name ?? 'Unsorted'}</span>
                    {note.favorite && <Icon className="note-star" name="star" size={13} />}
                  </div>
                  <strong>{note.title || 'Untitled note'}</strong>
                  <span className="note-preview">{preview.replace(/^[-*>]\s*/, '')}</span>
                  <span className="note-date">
                    {new Date(note.updated).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </button>
              )
            })}
            {!filteredNotes.length && (
              <div className="empty-notes">
                <span className="empty-icon">
                  <Icon name="search" size={20} />
                </span>
                <strong>Nothing here just yet</strong>
                <p>Try a different search, or make a fresh note.</p>
                <button type="button" className="text-button" onClick={createNote}>
                  Create a note <Icon name="chevron" size={14} />
                </button>
              </div>
            )}
          </div>
          <button type="button" className="quick-capture" onClick={createNote}>
            <span className="quick-capture-icon">
              <Icon name="plus" size={16} />
            </span>
            <span>
              <strong>Catch a thought</strong>
              <small>A blank page is a good start.</small>
            </span>
            <span className="capture-shortcut">⌘⇧N</span>
          </button>
        </aside>

        <main className="main-panel">
          {selectedNote ? (
            <>
              <header className="editor-topbar">
                <div className="breadcrumbs">
                  <span>Notes</span>
                  <Icon name="chevron" size={14} />
                  <span>{selectedProject?.name ?? 'Unsorted'}</span>
                  <Icon name="chevron" size={14} />
                  <span className="breadcrumb-current">{selectedNote.title || 'Untitled note'}</span>
                </div>
                <div className="topbar-actions">
                  <span className="saved-status">
                    <span className="sync-dot" /> All changes saved
                  </span>
                  <button type="button" className="icon-button topbar-icon" aria-label="Export Markdown" title="Download Markdown" onClick={exportNote}>
                    <Icon name="download" size={17} />
                  </button>
                  <button
                    type="button"
                    className={`icon-button topbar-icon star-button ${selectedNote.favorite ? 'is-starred' : ''}`}
                    aria-label={selectedNote.favorite ? 'Remove from starred' : 'Add to starred'}
                    onClick={() => updateSelectedNote({ favorite: !selectedNote.favorite })}
                  >
                    <Icon name="star" size={17} />
                  </button>
                  <button type="button" className="icon-button topbar-icon danger" aria-label="Delete note" title="Delete note" onClick={deleteSelectedNote}>
                    <Icon name="trash" size={17} />
                  </button>
                  <span className="topbar-divider" />
                  <button
                    type="button"
                    className="icon-button topbar-icon"
                    aria-label={theme === 'light' ? 'Dark mode' : 'Light mode'}
                    onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                  >
                    <Icon name={theme === 'light' ? 'moon' : 'sun'} size={17} />
                  </button>
                </div>
              </header>

              <div className="editor-grid">
                <div className="document-column">
                  <div className="document-toolbar">
                    <div className="document-meta">
                      <span className="meta-project-dot" style={{ '--project-color': selectedProject?.color }} />
                      <span>{selectedProject?.name}</span>
                      <span className="meta-separator">·</span>
                      <span>
                        Updated{' '}
                        {new Date(selectedNote.updated).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <div className="view-switch" role="tablist">
                      <button type="button" role="tab" aria-selected={mode === 'write'} className={mode === 'write' ? 'is-active' : ''} onClick={() => setMode('write')}>
                        <Icon name="note" size={13} /> Write
                      </button>
                      <button type="button" role="tab" aria-selected={mode === 'preview'} className={mode === 'preview' ? 'is-active' : ''} onClick={() => setMode('preview')}>
                        <Icon name="book" size={13} /> Preview
                      </button>
                    </div>
                  </div>

                  {mode === 'write' ? (
                    <div className="writing-surface">
                      <input
                        className="document-title"
                        value={selectedNote.title}
                        onChange={(e) => updateSelectedNote({ title: e.target.value })}
                        placeholder="Untitled note"
                        aria-label="Note title"
                      />
                      <div className="markdown-hint">
                        <Icon name="command" size={12} />
                        Markdown · <kbd>⌘ E</kbd> toggles preview
                      </div>
                      <textarea
                        className="markdown-editor"
                        value={selectedNote.content}
                        onChange={(e) => updateSelectedNote({ content: e.target.value })}
                        placeholder="Start writing in Markdown…"
                        aria-label="Note content"
                        spellCheck
                      />
                      <div className="editor-footer">
                        <span>
                          <Icon name="list" size={12} /> {selectedNote.content.split(/\s+/).filter(Boolean).length} words
                        </span>
                        <span>{selectedNote.content.length} characters</span>
                      </div>
                    </div>
                  ) : (
                    <div className="preview-surface">
                      <h1 className="preview-title">{selectedNote.title || 'Untitled note'}</h1>
                      <MarkdownPreview content={selectedNote.content} />
                      <div className="preview-footer">
                        <span className="preview-footer-dot" />
                        Preview · edits happen in Write mode
                      </div>
                    </div>
                  )}
                </div>

                <aside className="project-panel">
                  <div className="project-panel-head">
                    <div className="panel-title-row">
                      <span className="panel-project-dot" style={{ '--project-color': selectedProject?.color }} />
                      <span className="panel-kicker">PROJECT</span>
                    </div>
                    <h2>{selectedProject?.name}</h2>
                    <p>{selectedProject?.description}</p>
                  </div>

                  <div className="progress-caption">
                    <span>Progress</span>
                    <strong>
                      {completedTasks}/{projectTasks.length}
                    </strong>
                  </div>
                  <div className="progress-track" aria-hidden="true">
                    <div className="progress-fill" style={{ width: `${progress}%` }} />
                  </div>

                  <div className="task-section">
                    <p className="section-label">TASKS</p>
                    <div className="task-list">
                      {projectTasks.map((task) => (
                        <div key={task.id} className={`task-row ${task.done ? 'is-done' : ''}`}>
                          <label className="task-item">
                            <input
                              type="checkbox"
                              checked={task.done}
                              onChange={() =>
                                setTasks((current) =>
                                  current.map((item) => (item.id === task.id ? { ...item, done: !item.done } : item)),
                                )
                              }
                            />
                            <span className="custom-checkbox">
                              <Icon name="check" size={12} />
                            </span>
                            <span className="task-copy">
                              <span>{task.title}</span>
                              <small>{task.due}</small>
                            </span>
                          </label>
                          <button type="button" className="icon-button subtle-button danger" aria-label="Delete task" onClick={() => deleteTask(task.id)}>
                            <Icon name="trash" size={13} />
                          </button>
                        </div>
                      ))}
                      {!projectTasks.length && <p className="empty-tasks">A fresh project. Add your first little step.</p>}
                    </div>
                    <form className="add-task-form" onSubmit={addTask}>
                      <Icon name="plus" size={15} />
                      <input
                        aria-label="Add a project task"
                        placeholder="Add a small next step…"
                        value={taskDraft}
                        onChange={(e) => setTaskDraft(e.target.value)}
                      />
                      {taskDraft && (
                        <button type="submit" aria-label="Save task">
                          <Icon name="arrow" size={15} />
                        </button>
                      )}
                    </form>
                  </div>

                  <button type="button" className="project-link" onClick={() => setFilter(selectedProject?.id ?? 'all')}>
                    <span className="project-link-icon">
                      <Icon name="panel" size={16} />
                    </span>
                    <span>
                      <strong>View project notes</strong>
                      <small>{notes.filter((n) => n.projectId === selectedProject?.id).length} notes in this space</small>
                    </span>
                    <Icon name="chevron" size={15} />
                  </button>
                  <div className="gentle-note">
                    <span className="gentle-spark">
                      <Icon name="sparkle" size={14} />
                    </span>
                    <span>
                      <strong>Make room for ideas.</strong>
                      <small>There’s no wrong way to begin.</small>
                    </span>
                  </div>
                </aside>
              </div>

              <footer className="main-footer">
                <span>
                  <span className="footer-status" /> Your notes are yours, always.
                </span>
                <span>
                  MADE FOR THE WAY YOU THINK <span className="footer-heart">✳</span>
                </span>
              </footer>
            </>
          ) : (
            <div className="empty-editor">
              <span className="empty-editor-icon">
                <Icon name="note" size={25} />
              </span>
              <h2>A clean page, all yours.</h2>
              <p>Start a new note and see where your thoughts take you.</p>
              <button type="button" className="primary-button" onClick={createNote}>
                <Icon name="plus" size={16} /> Create a note
              </button>
            </div>
          )}
        </main>
      <Toast
        message={toast?.message}
        type={toast?.type}
        onClose={() => setToast(null)}
      />
      <input
        ref={backupInputRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={importBackup}
      />
    </div>
  )
}

export default App
