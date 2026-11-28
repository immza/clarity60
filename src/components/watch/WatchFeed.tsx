'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'

import { EmbedCard } from '@/components/embed/EmbedCard'
import { CONSENT_KEY } from '@/components/consent/consent'
import { parseEmbed } from '@/lib/embeds'

import './watch.css'

export type FeedItem = { id: number; title: string; link: string }

const ALLOW_KEY = 'c60-embeds'
const ALLOW_EVENT = 'c60:embeds'

const subscribe = (onChange: () => void) => {
  window.addEventListener('storage', onChange)
  window.addEventListener(ALLOW_EVENT, onChange)
  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener(ALLOW_EVENT, onChange)
  }
}
const readAllowed = () => {
  try {
    return (
      localStorage.getItem(ALLOW_KEY) === 'on' || localStorage.getItem(CONSENT_KEY) === 'granted'
    )
  } catch {
    return false
  }
}

/**
 * The Watch feed. Posts load from the platform as they scroll into view once the reader
 * has agreed (one tap, remembered, or "Accept all" on the cookie banner), and more posts
 * are fetched as the reader nears the end. Without JavaScript, "Older posts" is a plain link.
 */
export function WatchFeed({
  initial,
  page,
  hasMore,
}: {
  initial: FeedItem[]
  page: number
  hasMore: boolean
}) {
  const [items, setItems] = useState(initial)
  const [next, setNext] = useState(hasMore ? page + 1 : null)
  const [loading, setLoading] = useState(false)
  const [tapped, setTapped] = useState(false)
  const stored = useSyncExternalStore(subscribe, readAllowed, () => false)
  const allowed = stored || tapped
  const more = useRef<HTMLAnchorElement>(null)

  const allow = () => {
    setTapped(true)
    try {
      localStorage.setItem(ALLOW_KEY, 'on')
      window.dispatchEvent(new Event(ALLOW_EVENT))
    } catch {
      // Blocked storage: the choice still applies for this visit.
    }
  }

  const loadMore = useCallback(async () => {
    if (!next || loading) return
    setLoading(true)
    try {
      const res = await fetch(`/watch/feed?page=${next}`)
      if (!res.ok) throw new Error(String(res.status))
      const data = (await res.json()) as { items: FeedItem[]; hasMore: boolean }
      setItems((prev) => [...prev, ...data.items.filter((i) => !prev.some((p) => p.id === i.id))])
      setNext(data.hasMore ? next + 1 : null)
    } catch {
      // Leave the "Older posts" link in place; tapping it still works.
    } finally {
      setLoading(false)
    }
  }, [next, loading])

  useEffect(() => {
    const el = more.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && loadMore(),
      {
        rootMargin: '1200px 0px',
      },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [loadMore])

  return (
    <div className="watch">
      {!allowed && items.length > 0 && (
        <div className="watch__gate">
          <p>Posts play from Instagram and other platforms, which may set their own cookies.</p>
          <button type="button" className="watch__allow" onClick={allow}>
            ▶ Show posts
          </button>
        </div>
      )}
      {items.length === 0 && (
        <p className="watch__empty">The first posts are on their way. Check back soon.</p>
      )}
      {items.map((item) => {
        const embed = parseEmbed(item.link)
        if (!embed) return null
        return (
          <article key={item.id} id={`w-${item.id}`} className="watch__item">
            <h2 className="watch__title">{item.title}</h2>
            <EmbedCard embed={embed} autoLoad={allowed} />
          </article>
        )
      })}
      {next && (
        <p className="watch__more">
          <a
            ref={more}
            href={`/watch?page=${next}`}
            onClick={(e) => (e.preventDefault(), loadMore())}
          >
            {loading ? 'Loading…' : 'Older posts →'}
          </a>
        </p>
      )}
    </div>
  )
}
