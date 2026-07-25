pub mod networking;
pub mod security;
pub mod encryption;
pub mod crdt_sync;
pub mod sandbox;

#[no_mangle]
pub extern "C" fn nexus_rust_init() -> i32 {
    println!("[Rust Infra] Initialized Native Rust Security & Networking Layer");
    0
}
