import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Back to the pre-Watch menu: World News returns, Explainers sits second, Watch leaves the menu.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  UPDATE "sections" SET "show_in_nav" = true, "sort_order" = 1 WHERE "slug" = 'news';
  UPDATE "sections" SET "sort_order" = 0 WHERE "slug" = 'explainers';
  DELETE FROM "site_settings_nav_extras" WHERE "url" = '/watch';`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  UPDATE "sections" SET "show_in_nav" = false, "sort_order" = 0 WHERE "slug" = 'news';
  UPDATE "sections" SET "sort_order" = 1 WHERE "slug" = 'explainers';`)
}
