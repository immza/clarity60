import { listWatch } from '@/lib/data'
import { toFeedItem, WATCH_PAGE_SIZE } from '@/lib/watch'

/** The next page of the Watch feed, fetched as the reader scrolls. */
export async function GET(req: Request) {
  const page = Math.max(
    2,
    Math.min(1000, Number.parseInt(new URL(req.url).searchParams.get('page') ?? '2', 10) || 2),
  )
  const result = await listWatch(page, WATCH_PAGE_SIZE)
  return Response.json(
    { items: result.docs.map(toFeedItem), hasMore: result.hasNextPage },
    { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' } },
  )
}
