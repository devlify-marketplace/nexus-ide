/**
 * @nexus/native — Rust Performance Engine
 *
 * Exposes core Rust modules for high-speed indexing, file system watching,
 * fast searching, thread-safe scheduling, database caches, and memory helpers.
 */

pub mod indexer;
pub mod watcher;
pub mod search;
pub mod scheduler;
pub mod cache;
pub mod utils;

pub use indexer::RustIndexer;
pub use watcher::RustWatcher;
pub use search::RustSearchEngine;
pub use scheduler::RustScheduler;
pub use cache::RustCache;
pub use utils::RustUtils;
