import { createContext, useContext, useEffect, useMemo, useCallback, useState } from 'react'
import { contentAPI } from '../services/api'

const SiteContentContext = createContext(null)

export function SiteContentProvider({ children, refreshMs = 10000 }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async (isInitial = false) => {
    if (isInitial) setLoading(true)
    try {
      const res = await contentAPI.getPublic()
      setItems(Array.isArray(res.data) ? res.data : [])
    } catch {
      setItems([])
    } finally {
      if (isInitial) setLoading(false)
    }
  }, [])

  useEffect(() => {
    load(true)
    if (!refreshMs) return
    const interval = setInterval(() => load(false), refreshMs)
    return () => clearInterval(interval)
  }, [load, refreshMs])

  const map = useMemo(() => {
    return items.reduce((acc, item) => {
      acc[item.key] = item.value
      return acc
    }, {})
  }, [items])

  const value = useMemo(() => ({ items, map, loading, reload: load }), [items, map, loading, load])

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>
}

export function useSiteContentContext() {
  return useContext(SiteContentContext)
}
