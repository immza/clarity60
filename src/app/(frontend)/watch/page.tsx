import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Masthead } from '@/components/header/Masthead'
import { WatchFeed } from '@/components/watch/WatchFeed'
import { getSiteSettings, listWatch } from '@/lib/data'
import { toFeedItem, WATCH_PAGE_SIZE } from '@/lib/watch'

import '../[section]/section.css'

type Props = { searchParams: Promise<{ page?: string }> }

const pageNumber = (raw?: string) =>
  Math.max(1, Math.min(1000, Number.parseInt(raw ?? '1', 10) || 1))

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const [page, settings] = await Promise.all([
    pageNumber((await searchParams).page),
    getSiteSettings(),
  ])
  return {
    title: page > 1 ? `Watch · Page ${page}` : 'Watch',
    description: settings.watchIntro,
    alternates: { canonical: page > 1 ? `/watch?page=${page}` : '/watch' },
  }
}

export default async function WatchPage({ searchParams }: Props) {
  const page = pageNumber((await searchParams).page)
  const [result, settings] = await Promise.all([
    listWatch(page, WATCH_PAGE_SIZE),
    getSiteSettings(),
  ])
  if (page > 1 && result.docs.length === 0) notFound()

  return (
    <>
      <Masthead variant="compact" />
      <main id="main" className="wrap section-page">
        <h1 className="section-page__title">Watch</h1>
        <p className="section-page__dek">{settings.watchIntro}</p>
        <hr className="rule" />
        <WatchFeed initial={result.docs.map(toFeedItem)} page={page} hasMore={result.hasNextPage} />
      </main>
    </>
  )
}
