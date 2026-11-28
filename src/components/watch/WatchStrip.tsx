import Link from 'next/link'

import { MediaImage } from '@/components/media/MediaImage'
import type { WatchItem } from '@/lib/data'
import { parseEmbed } from '@/lib/embeds'

import { ReelThumb } from './ReelThumb'
import './watch.css'

/**
 * Front-page strip of the newest Watch posts, scrolled sideways. Each card shows the post's
 * own cover (or an uploaded one) and links to that post in the Watch feed.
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
          const embed = parseEmbed(item.link)
          const hasCover = Boolean(item.cover && typeof item.cover === 'object')
          return (
            <li key={item.id}>
              <Link href={`/watch#w-${item.id}`} className="watchstrip__card" prefetch={false}>
                <span className="watchstrip__thumb">
                  {hasCover || !embed ? (
                    <>
                      <MediaImage media={item.cover} sizes="160px" />
                      <span className="watchstrip__play" aria-hidden="true">
                        ▶
                      </span>
                    </>
                  ) : (
                    // The embed brings its own play button.
                    <ReelThumb src={embed.src.replace('/embed/captioned/', '/embed/')} />
                  )}
                </span>
                <span className="watchstrip__title">{item.title}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
