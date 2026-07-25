/**
 * @nexus/native — High-Performance File Watcher (Rust)
 *
 * Implements OS-native directory watching (inotify, FSEvents, ReadDirectoryChangesW)
 * leveraging the Rust `notify` crate.
 */

use notify::{Watcher, RecursiveMode, Result, Event};
use std::path::Path;
use std::sync::mpsc::{channel, Receiver, Sender};
use std::sync::Mutex;
use std::time::Duration;

pub struct RustWatcher {
    watcher: Option<notify::RecommendedWatcher>,
    rx: Receiver<Result<Event>>,
    tx: Sender<Result<Event>>,
}

impl RustWatcher {
    pub fn new() -> Self {
        let (tx, rx) = channel();
        Self {
            watcher: None,
            rx,
            tx,
        }
    }

    /** Watch a directory recursively */
    pub fn watch_dir(&mut self, path_str: &str) -> Result<()> {
        let path = Path::new(path_str);
        if !path.exists() {
            return Err(notify::Error::path_not_found().into());
        }

        let tx_clone = self.tx.clone();
        let mut watcher = notify::recommended_watcher(move |res| {
            let _ = tx_clone.send(res);
        })?;

        watcher.watch(path, RecursiveMode::Recursive)?;
        self.watcher = Some(watcher);
        Ok(())
    }

    /** Retrieve buffered events (non-blocking) */
    pub fn poll_events(&self) -> Vec<String> {
        let mut events = Vec::new();
        // Read all currently available events in the channel
        while let Ok(res) = self.rx.try_recv() {
            if let Ok(event) = res {
                let paths: Vec<String> = event
                    .paths
                    .iter()
                    .map(|p| p.to_string_lossy().to_string())
                    .collect();
                
                let kind_str = match event.kind {
                    notify::EventKind::Create(_) => "create",
                    notify::EventKind::Modify(_) => "modify",
                    notify::EventKind::Remove(_) => "delete",
                    _ => "other",
                };

                for p in paths {
                    events.push(format!("{}:{}", kind_str, p));
                }
            }
        }
        events
    }

    /** Unregister directory watch */
    pub fn unwatch_dir(&mut self, path_str: &str) -> Result<()> {
        if let Some(ref mut watcher) = self.watcher {
            watcher.unwatch(Path::new(path_str))?;
        }
        Ok(())
    }
}
