/**
 * @nexus/native — High-Performance Native Cache (Rust)
 *
 * Implements SQLite database caching for workspace files, symbols, dependency graphs,
 * and AI vector embeddings.
 */

use rusqlite::{Connection, Result};
use std::sync::{Arc, Mutex};

pub struct RustCache {
    conn: Arc<Mutex<Connection>>,
}

impl RustCache {
    /** Initialize a SQLite file or in-memory cache database */
    pub fn new(db_path: &str) -> Result<Self> {
        let conn = if db_path.is_empty() {
            Connection::open_in_memory()?
        } else {
            Connection::open(db_path)?
        };

        // Create key-value cache table structure
        conn.execute(
            "CREATE TABLE IF NOT EXISTS cache (
                key TEXT PRIMARY KEY,
                value TEXT,
                category TEXT,
                updated_at INTEGER
            )",
            [],
        )?;

        Ok(Self {
            conn: Arc::new(Mutex::new(conn)),
        })
    }

    /** Write value to cache */
    pub fn put(&self, key: &str, value: &str, category: &str) -> Result<()> {
        let conn = self.conn.lock().unwrap();
        conn.execute(
            "INSERT OR REPLACE INTO cache (key, value, category, updated_at)
             VALUES (?1, ?2, ?3, strftime('%s', 'now'))",
            [key, value, category],
        )?;
        Ok(())
    }

    /** Retrieve value from cache */
    pub fn get(&self, key: &str) -> Result<Option<String>> {
        let conn = self.conn.lock().unwrap();
        let mut stmt = conn.prepare("SELECT value FROM cache WHERE key = ?1")?;
        let mut rows = stmt.query([key])?;

        if let Some(row) = rows.next()? {
            let value: String = row.get(0)?;
            Ok(Some(value))
        } else {
            Ok(None)
        }
    }

    /** Delete entry from cache */
    pub fn invalidate(&self, key: &str) -> Result<()> {
        let conn = self.conn.lock().unwrap();
        conn.execute("DELETE FROM cache WHERE key = ?1", [key])?;
        Ok(())
    }

    /** Invalidate entire category */
    pub fn invalidate_category(&self, category: &str) -> Result<()> {
        let conn = self.conn.lock().unwrap();
        conn.execute("DELETE FROM cache WHERE category = ?1", [category])?;
        Ok(())
    }
}
