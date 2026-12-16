import * as migration_20261216_134532_initial from './20261216_134532_initial';
import * as migration_20261216_152947_initial from './20261216_152947_initial';

export const migrations = [
  {
    up: migration_20261216_134532_initial.up,
    down: migration_20261216_134532_initial.down,
    name: '20261216_134532_initial',
  },
  {
    up: migration_20261216_152947_initial.up,
    down: migration_20261216_152947_initial.down,
    name: '20261216_152947_initial'
  },
];
