pub struct WasmSandbox;

impl WasmSandbox {
    pub fn execute_plugin_wasm(wasm_bytes: &[u8]) -> bool {
        !wasm_bytes.is_empty()
    }
}
