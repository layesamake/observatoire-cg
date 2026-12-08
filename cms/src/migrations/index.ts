import * as migration_20261208_223336_initial from './20261208_223336_initial';
import * as migration_20261208_225842_synchro_actualites from './20261208_225842_synchro_actualites';

export const migrations = [
  {
    up: migration_20261208_223336_initial.up,
    down: migration_20261208_223336_initial.down,
    name: '20261208_223336_initial',
  },
  {
    up: migration_20261208_225842_synchro_actualites.up,
    down: migration_20261208_225842_synchro_actualites.down,
    name: '20261208_225842_synchro_actualites'
  },
];
