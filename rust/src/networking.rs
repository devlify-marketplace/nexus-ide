pub struct NetworkTransport {
    pub connected: bool,
}

impl NetworkTransport {
    pub fn new() -> Self {
        Self { connected: false }
    }

    pub fn connect(&mut self, _url: &str) -> bool {
        self.connected = true;
        self.connected
    }
}
