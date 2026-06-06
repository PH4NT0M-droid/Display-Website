import { useMemo } from 'react'
import { useSiteContentContext } from '../context/SiteContentContext'

export default function useSiteContent(prefix = '') {
  const context = useSiteContentContext()

  const items = useMemo(() => {
    if (!context?.items) return []
    if (!prefix) return context.items
    return context.items.filter((item) => item.key.startsWith(prefix))
  }, [context?.items, prefix])

  const map = useMemo(() => {
    return items.reduce((acc, item) => {
      acc[item.key] = item.value
      return acc
    }, {})
  }, [items])

  const get = (key, fallback = '') => {
    return map[key] ?? fallback
  }

  return {
    items,
    map,
    get,
    loading: context?.loading ?? false,
    reload: context?.reload,
  }
}
