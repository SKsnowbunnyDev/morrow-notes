import { useEffect } from 'react'

export function Toast({ message, type = 'info', onClose, duration = 2800 }) {
  useEffect(() => {
    if (!message) return undefined
    const id = window.setTimeout(onClose, duration)
    return () => window.clearTimeout(id)
  }, [message, duration, onClose])

  if (!message) return null

  return (
    <div className={`toast toast-${type}`} role="status" aria-live="polite">
      <span>{message}</span>
      <button type="button" className="toast-close" aria-label="Dismiss" onClick={onClose}>
        ×
      </button>
    </div>
  )
}
