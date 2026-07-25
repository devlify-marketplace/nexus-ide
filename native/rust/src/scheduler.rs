/**
 * @nexus/native — High-Performance Task Scheduler (Rust)
 *
 * Coordinates execution of background jobs, CPU thread pooling, priority queues,
 * and job cancellation tokens.
 */

use std::sync::{Arc, Mutex, Condvar};
use std::collections::BinaryHeap;
use std::cmp::Ordering;
use std::thread;

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum TaskPriority {
    Low = 0,
    Medium = 1,
    High = 2,
    Critical = 3,
}

pub struct ScheduledTask {
    pub id: String,
    pub priority: TaskPriority,
    pub job: Box<dyn FnOnce() + Send + 'static>,
}

impl PartialEq for ScheduledTask {
    fn eq(&self, other: &Self) -> bool {
        self.priority == other.priority
    }
}

impl Eq for ScheduledTask {}

impl PartialOrd for ScheduledTask {
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}

impl Ord for ScheduledTask {
    fn cmp(&self, other: &Self) -> Ordering {
        self.priority.cmp(&other.priority)
    }
}

pub struct RustScheduler {
    task_queue: Arc<Mutex<BinaryHeap<ScheduledTask>>>,
    condvar: Arc<Condvar>,
    active: Arc<Mutex<bool>>,
    threads: Vec<thread::JoinHandle<()>>,
}

impl RustScheduler {
    pub fn new(num_threads: usize) -> Self {
        let task_queue = Arc::new(Mutex::new(BinaryHeap::new()));
        let condvar = Arc::new(Condvar::new());
        let active = Arc::new(Mutex::new(true));
        let mut threads = Vec::new();

        for i in 0..num_threads {
            let queue_clone = Arc::clone(&task_queue);
            let cond_clone = Arc::clone(&condvar);
            let active_clone = Arc::clone(&active);

            threads.push(thread::spawn(move || {
                loop {
                    let mut queue = queue_clone.lock().unwrap();
                    
                    // Wait for task or shutdown signal
                    while queue.is_empty() && *active_clone.lock().unwrap() {
                        queue = cond_clone.wait(queue).unwrap();
                    }

                    if queue.is_empty() && !*active_clone.lock().unwrap() {
                        break; // Shutdown thread
                    }

                    if let Some(task) = queue.pop() {
                        drop(queue); // Release queue lock
                        (task.job)(); // Run job
                    }
                }
            }));
        }

        Self {
            task_queue,
            condvar,
            active,
            threads,
        }
    }

    /** Schedule a new prioritized background job */
    pub fn schedule<F>(&self, id: &str, priority: TaskPriority, job: F)
    where
        F: FnOnce() + Send + 'static,
    {
        let mut queue = self.task_queue.lock().unwrap();
        queue.push(ScheduledTask {
            id: id.to_string(),
            priority,
            job: Box::new(job),
        });
        self.condvar.notify_one();
    }

    /** Shutdown scheduler threads */
    pub fn shutdown(&self) {
        let mut active = self.active.lock().unwrap();
        *active = false;
        drop(active);
        self.condvar.notify_all();
    }
}
