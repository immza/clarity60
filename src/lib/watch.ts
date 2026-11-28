import type { FeedItem } from '@/components/watch/WatchFeed'
import type { WatchItem } from '@/lib/data'

/** Posts per page; the front-page strip shows the same number, so its links land on page 1. */
export const WATCH_PAGE_SIZE = 8

export const toFeedItem = (w: WatchItem): FeedItem => ({ id: w.id, title: w.title, link: w.link })
