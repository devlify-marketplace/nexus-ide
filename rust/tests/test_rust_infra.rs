#[cfg(test)]
mod tests {
    use nexus_rust_infra::networking::NetworkTransport;
    use nexus_rust_infra::security::SecurityVerifier;
    use nexus_rust_infra::encryption::EncryptionEngine;
    use nexus_rust_infra::crdt_sync::CrdtStateSync;
    use nexus_rust_infra::sandbox::WasmSandbox;

    #[test]
    fn test_rust_infra_modules() {
        // 1. Networking
        let mut transport = NetworkTransport::new();
        assert!(transport.connect("wss://nexus-sync.cloud"));

        // 2. Security
        assert!(SecurityVerifier::verify_signature("plugin.wasm", "sig_key"));

        // 3. Encryption
        let secret = b"Nexus Secret Key";
        let encrypted = EncryptionEngine::encrypt_aes256(secret, "key");
        let decrypted = EncryptionEngine::decrypt_aes256(&encrypted, "key");
        assert_eq!(secret.to_vec(), decrypted);

        // 4. CRDT Sync
        let mut crdt = CrdtStateSync::new();
        assert_eq!(crdt.apply_delta(5), 5);

        // 5. WASI Sandbox
        assert!(WasmSandbox::execute_plugin_wasm(b"WASM_MAGIC_BYTES"));
    }
}
