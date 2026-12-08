import { useCallback, useEffect, useState } from 'react'

/**
 * Persist state in localStorage with safe parse/stringify and quota handling.
 * Falls back to the provided default when storage is unavailable.
 */
export function useLocalStorage(key, fallback) {
  const [value, setValue] = useState(() => {
    if (typeof window === 'undefined') return fallback
    try {
      const stored = window.localStorage.getItem(key)
      if (stored == null) return fallback
      return JSON.parse(stored)
    } catch {
      return fallback
    }
  })

  const [storageError, setStorageError] = useState(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
      setStorageError(null)
    } catch (err) {
      // QuotaExceededError or private mode
      setStorageError(err?.name === 'QuotaExceededError' ? 'quota' : 'unavailable')
      console.warn(`[morrow] could not persist "${key}":`, err)
    }
  }, [key, value])

  const clear = useCallback(() => {
    try {
      window.localStorage.removeItem(key)
    } catch {
      /* ignore */
    }
    setValue(fallback)
  }, [key, fallback])

  return [value, setValue, { storageError, clear }]
}
