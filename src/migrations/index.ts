import * as migration_20250120000000_fix_delivery_duration_type from './20250120000000_fix_delivery_duration_type';
import * as migration_20250916_020349 from './20250916_020349';
import * as migration_20250917_105142 from './20250917_105142';
import * as migration_20260301_145045 from './20260301_145045';

export const migrations = [
  {
    up: migration_20250120000000_fix_delivery_duration_type.up,
    down: migration_20250120000000_fix_delivery_duration_type.down,
    name: '20250120000000_fix_delivery_duration_type',
  },
  {
    up: migration_20250916_020349.up,
    down: migration_20250916_020349.down,
    name: '20250916_020349',
  },
  {
    up: migration_20250917_105142.up,
    down: migration_20250917_105142.down,
    name: '20250917_105142',
  },
  {
    up: migration_20260301_145045.up,
    down: migration_20260301_145045.down,
    name: '20260301_145045'
  },
];
