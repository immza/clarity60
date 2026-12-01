import * as migration_20261025_104521_initial from './20261025_104521_initial';
import * as migration_20261029_155049_media_storage_fields from './20261029_155049_media_storage_fields';
import * as migration_20261030_104020_promotion_styles from './20261030_104020_promotion_styles';
import * as migration_20261030_111324_ticker_label from './20261030_111324_ticker_label';
import * as migration_20261030_122436_schema_coverage from './20261030_122436_schema_coverage';
import * as migration_20261128_145129_watch_feed from './20261128_145129_watch_feed';
import * as migration_20261201_120000_old_front_page from './20261201_120000_old_front_page';

export const migrations = [
  {
    up: migration_20261025_104521_initial.up,
    down: migration_20261025_104521_initial.down,
    name: '20261025_104521_initial',
  },
  {
    up: migration_20261029_155049_media_storage_fields.up,
    down: migration_20261029_155049_media_storage_fields.down,
    name: '20261029_155049_media_storage_fields',
  },
  {
    up: migration_20261030_104020_promotion_styles.up,
    down: migration_20261030_104020_promotion_styles.down,
    name: '20261030_104020_promotion_styles',
  },
  {
    up: migration_20261030_111324_ticker_label.up,
    down: migration_20261030_111324_ticker_label.down,
    name: '20261030_111324_ticker_label',
  },
  {
    up: migration_20261030_122436_schema_coverage.up,
    down: migration_20261030_122436_schema_coverage.down,
    name: '20261030_122436_schema_coverage',
  },
  {
    up: migration_20261128_145129_watch_feed.up,
    down: migration_20261128_145129_watch_feed.down,
    name: '20261128_145129_watch_feed',
  },
  {
    up: migration_20261201_120000_old_front_page.up,
    down: migration_20261201_120000_old_front_page.down,
    name: '20261201_120000_old_front_page',
  },
];
