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

  // The first Watch posts: Clarity60's latest reels, with their Instagram posting times.
  await db.execute(sql`
   INSERT INTO "watch_posts" ("link", "title", "published_at")
    SELECT v.link, v.title, v.published_at::timestamptz FROM (VALUES
    ('https://www.instagram.com/reel/Da7L0iKpQ_W/', 'Woman leaps from a moving golf cart to help a thrown passenger', '2026-07-18T06:49:25Z'),
    ('https://www.instagram.com/reel/DY1_Jv4JkWR/', 'What are São Paulo’s “running raves”?', '2026-05-27T13:19:44Z'),
    ('https://www.instagram.com/reel/DgQS5-pynK3/', 'Range Rover reverses into a neighbour’s house in Yorkshire', '2026-11-27T18:12:21Z'),
    ('https://www.instagram.com/reel/DgPwUqyuMSP/', 'Pet lamb in a diaper follows its owner into a Malaysian supermarket', '2026-11-27T13:10:10Z'),
    ('https://www.instagram.com/reel/DgPgRMPsADM/', 'Why a street fight between two elderly men in Singapore went viral', '2026-11-27T10:49:53Z'),
    ('https://www.instagram.com/reel/DgLMnkiy_hg/', 'Woman caught smuggling 21 live snakes in her socks in Shenzhen', '2026-11-25T18:41:13Z'),
    ('https://www.instagram.com/reel/DgLEjyoSJi7/', 'Storm smashes a racetrack in Cascavel, Brazil', '2026-11-25T17:30:47Z'),
    ('https://www.instagram.com/reel/DgKywRkvCLn/', 'Sneaker wave sweeps a man and his dog into the sea in Oregon', '2026-11-25T14:55:13Z'),
    ('https://www.instagram.com/reel/DgImZtqSaEO/', 'Mobility scooter hits a boy at Disney’s Toy Story Land', '2026-11-24T18:28:47Z'),
    ('https://www.instagram.com/reel/DgF9MLXS7UY/', 'Why a Chinese zoo let its chubby leopard stay chubby', '2026-11-23T17:50:12Z'),
    ('https://www.instagram.com/reel/DgF3thhgDZ2/', 'Off-duty officer disarms a knife-wielding woman in Nanning', '2026-11-23T17:02:19Z'),
    ('https://www.instagram.com/reel/DgDamDjS8cB/', 'Why a man’s eye movements at Mayor Mamdani’s speech went viral', '2026-11-22T18:09:25Z')
    ) AS v(link, title, published_at)
    WHERE NOT EXISTS (SELECT 1 FROM "watch_posts" w WHERE w."link" = v.link);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_watch_posts_fk";
  DROP INDEX "payload_locked_documents_rels_watch_posts_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "watch_posts_id";
  DROP TABLE "watch_posts" CASCADE;
  ALTER TABLE "site_settings" DROP COLUMN "watch_intro";`)
}
