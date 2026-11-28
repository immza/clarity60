import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'

let payload: Payload
const created: number[] = []

beforeAll(async () => {
  payload = await getPayload({ config })
})

afterAll(async () => {
  for (const id of created) await payload.delete({ collection: 'watch-posts', id })
})

const add = async (data: { title: string; link: string; hidden?: boolean }) => {
  const doc = await payload.create({
    collection: 'watch-posts',
    data: { ...data, publishedAt: new Date().toISOString() },
  })
  created.push(doc.id)
  return doc
}

describe('Watch posts', () => {
  it('accepts a post link and refuses anything else', async () => {
    await expect(
      add({ title: 'A reel', link: 'https://www.instagram.com/reel/ABC123xyz/' }),
    ).resolves.toBeTruthy()
    await expect(add({ title: 'Not a post', link: 'https://example.com/video' })).rejects.toThrow()
  })

  it('keeps hidden posts off the public feed', async () => {
    const hidden = await add({
      title: 'Hidden reel',
      link: 'https://www.instagram.com/reel/HID123xyz/',
      hidden: true,
    })
    const { docs } = await payload.find({
      collection: 'watch-posts',
      overrideAccess: false,
      limit: 100,
    })
    expect(docs.some((d) => d.id === hidden.id)).toBe(false)
  })

  it('does not let readers add posts', async () => {
    await expect(
      payload.create({
        collection: 'watch-posts',
        overrideAccess: false,
        data: {
          title: 'Spam',
          link: 'https://www.instagram.com/reel/SPAM12345/',
          publishedAt: new Date().toISOString(),
        },
      }),
    ).rejects.toThrow()
  })
})
