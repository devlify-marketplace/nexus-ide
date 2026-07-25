# NEXUS IDE — DEVELOPER ONBOARDING & ARCHITECTURE GUIDE

## 1. Environment Setup

### System Prerequisites (Linux / Windows / macOS)
- **C++ Compiler**: GCC 11+ or Clang 13+ with C++20 support (`-std=c++20`).
- **CMake**: Version 3.20 or newer.
- **Rust Toolchain**: 1.70+ (`cargo`).
- **Python**: Version 3.11+ with `pip`.
- **Go**: Version 1.20+.
- **Qt 6**: Qt 6.5+ Core, GUI, Widgets modules.

---

## 2. Building Native C++ Core

```bash
cd native/core
mkdir build && cd build
cmake ..
make -j$(nproc)
./test_core_runtime
```

---

## 3. System Architecture Principles

- **Zero Allocation in Critical Paths**: Editor text buffer operations must use pooled allocation via `nexus::core::MemoryManager`.
- **Thread Safety**: Multithreaded tasks must be submitted via `nexus::core::TaskScheduler`.
- **Asynchronous IPC**: GUI threads must never block on disk I/O or AI inference calls.
