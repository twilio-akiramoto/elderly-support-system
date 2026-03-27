const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Intent: Single SQLite database connection for all family coordination data
// This provides a simple, file-based database perfect for local development
class DatabaseManager {
  constructor() {
    this.db = null;
  }

  connect() {
    const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../database/elderly-support.db');

    // Ensure database directory exists
    const dbDir = path.dirname(dbPath);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    this.db = new Database(dbPath, {
      verbose: process.env.NODE_ENV === 'development' ? console.log : null
    });

    // Enable foreign keys (critical for referential integrity)
    this.db.pragma('foreign_keys = ON');

    // Enable WAL mode for better concurrent access
    this.db.pragma('journal_mode = WAL');

    console.log('✓ Database connected:', dbPath);
    return this.db;
  }

  getConnection() {
    if (!this.db) {
      throw new Error('Database not connected. Call connect() first.');
    }
    return this.db;
  }

  close() {
    if (this.db) {
      this.db.close();
      console.log('✓ Database connection closed');
    }
  }
}

module.exports = new DatabaseManager();
