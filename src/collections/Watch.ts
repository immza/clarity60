import type { Access, CollectionConfig } from 'payload'

import { editorsOnly, isVerifiedStaff, staffOnly } from '@/access/roles'
import { parseEmbed, SUPPORTED_EMBEDS } from '@/lib/embeds'

/** Readers see every post that isn't hidden; verified staff see them all. */
const visibleOrStaff: Access = async (args) =>
  (await isVerifiedStaff(args)) ? true : { hidden: { not_equals: true } }

/**
 * The Watch feed: Instagram (or TikTok, YouTube, X) posts shown one after another at
 * /watch, newest first, with the latest few in a strip on the front page.
 * Adding one is just pasting a link and a one-line title.
 */
export const Watch: CollectionConfig = {
  slug: 'watch-posts',
  labels: { singular: 'Watch post', plural: 'Watch' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'publishedAt', 'hidden'],
    group: 'Content',
    description: 'Posts for the Watch feed. Paste a link, add a one-line title, save.',
  },
  access: { read: visibleOrStaff, create: staffOnly, update: staffOnly, delete: editorsOnly },
  custom: { totp: { disableAccessWrapper: { read: true } } },
  defaultSort: '-publishedAt',
  fields: [
    {
      name: 'link',
      type: 'text',
      required: true,
      validate: (value: unknown) =>
        parseEmbed(typeof value === 'string' ? value : '')
          ? true
          : `Paste the full link to a single post on ${SUPPORTED_EMBEDS}.`,
      admin: { description: 'The post link, e.g. https://www.instagram.com/reel/ABC123/' },
    },
    {
      name: 'title',
      type: 'text',
      required: true,
      maxLength: 140,
      admin: {
        description:
          'One line on what it shows, e.g. "Why Japan’s trains are never late". Shown on the card, and read by Google, which can’t see inside the post.',
      },
    },
    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { like: 'image/' } },
      admin: {
        description:
          'Optional. A tall image for the front-page strip; without one the card shows the title.',
      },
    },
    {
      name: 'publishedAt',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
        description: 'Newest shows first.',
      },
    },
    {
      name: 'hidden',
      type: 'checkbox',
      defaultValue: false,
      label: 'Hide from the site',
      admin: { position: 'sidebar' },
    },
  ],
}
