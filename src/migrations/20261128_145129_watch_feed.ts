import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "watch_posts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"link" varchar NOT NULL,
  	"title" varchar NOT NULL,
  	"cover_id" integer,
  	"published_at" timestamp(3) with time zone NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "watch_posts_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "watch_intro" varchar DEFAULT 'Short videos and posts, explained. Scroll as far as you like.' NOT NULL;
  ALTER TABLE "watch_posts" ADD CONSTRAINT "watch_posts_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "watch_posts_cover_idx" ON "watch_posts" USING btree ("cover_id");
  CREATE INDEX "watch_posts_updated_at_idx" ON "watch_posts" USING btree ("updated_at");
  CREATE INDEX "watch_posts_created_at_idx" ON "watch_posts" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_watch_posts_fk" FOREIGN KEY ("watch_posts_id") REFERENCES "public"."watch_posts"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_watch_posts_id_idx" ON "payload_locked_documents_rels" USING btree ("watch_posts_id");`)

  // Menu becomes Front Page · Explainers · Watch: World News leaves the menu (its stories
  // stay live) and Watch joins the extra links. Both stay editable in the admin.
  await db.execute(sql`
   UPDATE "sections" SET "show_in_nav" = false WHERE "slug" = 'news';
  INSERT INTO "site_settings_nav_extras" ("_order", "_parent_id", "id", "label", "url")
    SELECT COALESCE((SELECT MAX("_order") FROM "site_settings_nav_extras"), 0) + 1, s."id", substr(md5(random()::text), 1, 24), 'Watch', '/watch'
    FROM "site_settings" s
    WHERE NOT EXISTS (SELECT 1 FROM "site_settings_nav_extras" WHERE "url" = '/watch')
    LIMIT 1;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_watch_posts_fk";
  DROP INDEX "payload_locked_documents_rels_watch_posts_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "watch_posts_id";
  DROP TABLE "watch_posts" CASCADE;
  ALTER TABLE "site_settings" DROP COLUMN "watch_intro";`)
}
