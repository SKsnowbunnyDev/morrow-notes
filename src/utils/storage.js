const BACKUP_VERSION = 1

/**
 * Export all Morrow data as a portable JSON backup.
 */
export function buildBackup({ projects, notes, tasks, theme }) {
  return {
    app: 'morrow-notes',
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data: { projects, notes, tasks, theme },
  }
}

/**
 * Validate and extract data from a backup payload.
 * Returns null if the payload is not a valid Morrow backup.
 */
export function parseBackup(payload) {
  if (!payload || typeof payload !== 'object') return null
  if (payload.app !== 'morrow-notes') return null
  if (!payload.data || typeof payload.data !== 'object') return null

  const { projects, notes, tasks, theme } = payload.data
  if (!Array.isArray(projects) || !Array.isArray(notes) || !Array.isArray(tasks)) return null

  return {
    projects,
    notes,
    tasks,
    theme: theme === 'dark' || theme === 'light' ? theme : 'light',
  }
}

export function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
