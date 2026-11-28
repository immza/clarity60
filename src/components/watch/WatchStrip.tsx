import Link from 'next/link'

import { MediaImage } from '@/components/media/MediaImage'
import type { WatchItem } from '@/lib/data'

import './watch.css'

/**
 * Front-page strip of the newest Watch posts, scrolled sideways. Each card is a cover (or
 * the title on the paper hatch) linking to the post in the feed, so the front page loads
 * nothing from Instagram.
 */
export function WatchStrip({ items }: { items: WatchItem[] }) {
  if (items.length === 0) return null
  return (
    <section className="watchstrip" aria-labelledby="watchstrip-title">
      <div className="watchstrip__head">
        <h2 id="watchstrip-title" className="kicker">
          Watch
        </h2>
        <Link href="/watch" prefetch={false}>
          See all →
        </Link>
      </div>
      <ul className="watchstrip__list">
        {items.map((item) => {
          const hasCover = Boolean(item.cover && typeof item.cover === 'object')
          return (
            <li key={item.id}>
              <Link href={`/watch#w-${item.id}`} className="watchstrip__card" prefetch={false}>
                <span className="watchstrip__thumb">
                  <MediaImage media={item.cover} sizes="140px" />
                  {/* No cover: the title sits on the paper hatch instead. */}
                  {!hasCover && <span className="watchstrip__overlay">{item.title}</span>}
                  <span className="watchstrip__play" aria-hidden="true">
                    ▶
                  </span>
                </span>
                {hasCover && <span className="watchstrip__title">{item.title}</span>}
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
