pub struct CrdtStateSync {
    pub vector_clock: u64,
}

impl CrdtStateSync {
    pub fn new() -> Self {
        Self { vector_clock: 0 }
    }

    pub fn apply_delta(&mut self, delta_size: u64) -> u64 {
        self.vector_clock += delta_size;
        self.vector_clock
    }
}
