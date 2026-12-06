import { createTestDataSource } from './test-db.js';

/** Once per run: rebuild the test database's schema from the migrations. */
export default async () => {
  const dataSource = await createTestDataSource().initialize();
  try {
    await dataSource.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public');
    await dataSource.runMigrations();
  } finally {
    await dataSource.destroy();
  }
};
