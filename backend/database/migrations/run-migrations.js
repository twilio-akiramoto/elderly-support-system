const fs = require('fs');
const path = require('path');
const dbManager = require('../../config/database');

// Intent: Run SQL migrations to set up database schema
// Simple file-based migrations for SQLite
async function runMigrations() {
  console.log('🔄 Running database migrations...\n');

  const db = dbManager.connect();

  // Read all SQL migration files
  const migrationsDir = __dirname;
  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const filePath = path.join(migrationsDir, file);
    const sql = fs.readFileSync(filePath, 'utf8');

    console.log(`⚙️  Executing: ${file}`);

    try {
      // Split on semicolons and execute each statement
      const statements = sql
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0);

      for (const statement of statements) {
        db.exec(statement);
      }

      console.log(`✓ Completed: ${file}\n`);
    } catch (error) {
      console.error(`✗ Failed: ${file}`);
      console.error(error.message);
      process.exit(1);
    }
  }

  console.log('✓ All migrations completed successfully!\n');
  dbManager.close();
}

// Run if called directly
if (require.main === module) {
  runMigrations()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Migration failed:', err);
      process.exit(1);
    });
}

module.exports = runMigrations;
