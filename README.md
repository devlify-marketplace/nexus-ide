# Nexus IDE — Monorepo README

<div align="center">

```
  ███╗   ██╗███████╗██╗  ██╗██╗   ██╗███████╗
  ████╗  ██║██╔════╝╚██╗██╔╝██║   ██║██╔════╝
  ██╔██╗ ██║█████╗   ╚███╔╝ ██║   ██║███████╗
  ██║╚██╗██║██╔══╝   ██╔██╗ ██║   ██║╚════██║
  ██║ ╚████║███████╗██╔╝ ██╗╚██████╔╝███████║
  ╚═╝  ╚═══╝╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚══════╝
```

**AI-Native Cross-Platform Integrated Development Environment**

[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Electron](https://img.shields.io/badge/Electron-43-47848F?logo=electron)](https://www.electronjs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Phase](https://img.shields.io/badge/Phase-1%20Foundation-blueviolet)](#roadmap)

</div>

---

## Overview

Nexus IDE is a production-grade, AI-native integrated development environment built on **Electron + TypeScript** with a fully modular monorepo architecture. Designed from the ground up to support AI-assisted coding, multi-language development, and extensibility through a first-class plugin system.

> **Phase 1** establishes the complete architectural foundation: dependency injection, event bus, lifecycle management, configuration, theming, plugin system, and placeholder implementations for all major subsystems. No editor features are implemented yet — the focus is on getting the architecture right.

---

## Architecture

```
nexus-ide/                          ← Monorepo root (npm workspaces)
├── packages/
│   ├── shared/                     ← Types, utilities, event emitter, constants
│   ├── services/                   ← Logger, IPC bridge, notification bus, telemetry
│   ├── config/                     ← Configuration schema, manager, validation
│   ├── theme/                      ← Theme engine, built-in themes (dark/light), CSS vars
│   ├── plugins/                    ← Plugin loader, registry, sandbox, lifecycle
│   ├── core/                       ← DI container, event bus, lifecycle, bootstrap
│   ├── workspace/                  ← File system abstraction, project management
│   ├── editor/                     ← Editor abstraction (Monaco adapter placeholder)
│   ├── terminal/                   ← Terminal session management (node-pty placeholder)
│   ├── git/                        ← Git integration (simple-git placeholder)
│   ├── debugger/                   ← Debug Adapter Protocol abstraction
│   ├── ai/                         ← AI provider interface, completion pipeline
│   ├── ui/                         ← UI component contracts, layout primitives
│   └── assets/                     ← Icon registry, font manifests
├── apps/
│   └── desktop/                    ← Electron main + preload + renderer processes
│       └── src/
│           ├── main/index.ts       ← Electron main process
│           ├── preload/index.ts    ← contextBridge API (secure IPC)
│           └── renderer/           ← HTML, CSS, TypeScript renderer entry
├── __tests__/                      ← Test suite (Jest + ts-jest)
├── scripts/                        ← Build, bootstrap, and utility scripts
├── tsconfig.base.json              ← Shared TypeScript configuration
├── jest.config.js                  ← Jest configuration
├── .eslintrc.js                    ← ESLint rules
└── .prettierrc                     ← Prettier formatting
```

---

## Key Design Principles

| Principle | Implementation |
|-----------|---------------|
| **Dependency Injection** | `DIContainer` with singleton/transient lifetimes and circular dep detection |
| **Event-Driven** | `NexusEventBus` (typed) decouples all subsystems — no direct cross-package imports |
| **Lifecycle Orchestration** | `LifecycleManager` handles ordered startup/shutdown with priority levels |
| **Plugin-First** | All features designed as first-class plugins via `PluginLoader` + `IPluginContext` |
| **Platform Agnostic** | Business logic lives in `packages/` — only `apps/desktop` imports Electron |
| **Type Safety** | Strict TypeScript throughout; all events, config, and APIs are fully typed |
| **Testability** | Every service is independently instantiable and testable without Electron |

---

## Quick Start

### Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 18.0.0 |
| npm | ≥ 9.0.0 |
| Git | any |

**Linux (Electron dependencies):**
```bash
sudo apt-get install -y libnss3 libatk1.0-0 libatk-bridge2.0-0 libgtk-3-0 libgbm1 libasound2
```

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/nexus-team/nexus-ide.git
cd nexus-ide

# 2. One-command bootstrap (installs, builds, tests)
bash scripts/bootstrap.sh

# 3. Launch
npm run electron
```

### Manual Setup

```bash
# Install all workspace dependencies
npm install

# Build all packages (in dependency order)
bash scripts/build.sh

# Run the test suite
npm test

# Launch Electron
npm run electron
```

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run electron` | Launch Nexus IDE (Electron) |
| `npm test` | Run the full test suite |
| `npm run test:coverage` | Run tests with coverage report |
| `npm run lint` | ESLint across all packages |
| `npm run lint:fix` | Auto-fix ESLint violations |
| `npm run format` | Prettier format all files |
| `npm run format:check` | Check formatting (CI) |
| `npm run typecheck` | TypeScript type-check (no emit) |
| `npm run clean` | Remove all build artifacts |
| `bash scripts/build.sh` | Build all packages in order |
| `bash scripts/build.sh --watch` | Watch mode for all packages |
| `bash scripts/bootstrap.sh` | Full first-time setup |

---

## Package Dependency Graph

```
shared ──────────────────────────────────────────► (no @nexus deps)
services ──────────────────────────────────────── shared
config ─────────────────────────────────────────── shared, services
theme ──────────────────────────────────────────── shared, services
plugins ────────────────────────────────────────── shared, services
core ───────────────────────────────────────────── shared, services, config, theme, plugins
workspace ──────────────────────────────────────── shared, services
editor ─────────────────────────────────────────── shared, services, workspace
terminal ───────────────────────────────────────── shared, services
git ────────────────────────────────────────────── shared, services, workspace
debugger ───────────────────────────────────────── shared, services, workspace
ai ─────────────────────────────────────────────── shared, services
ui ─────────────────────────────────────────────── shared, theme
assets ─────────────────────────────────────────── shared
apps/desktop ───────────────────────────────────── ALL packages above
```

---

## Module Overview

### `@nexus/shared`
Foundational types, utilities, and constants with **zero dependencies**.
- `Result<T, E>` type — discriminated union for error handling
- `TypedEventEmitter<TEvents>` — strongly typed, disposable event emitter
- `CancellationTokenSource` — async operation cancellation
- `DisposableCollection` — resource lifecycle management
- Utility functions: `deepMerge`, `deepClone`, `debounce`, `throttle`, `groupBy`, `unique`
- `IPC_CHANNELS` — all IPC channel names in one place

### `@nexus/services`
Cross-cutting services used by all other packages.
- `Logger` — structured, multi-transport logger with severity levels
- `IPCBridge` — type-safe Electron IPC abstraction
- `NotificationBus` — application-wide toast/notification system
- `TelemetryService` — opt-in, privacy-first analytics

### `@nexus/config`
Full configuration system.
- `INexusConfig` — typed schema for all IDE settings (editor, AI, git, terminal, etc.)
- `ConfigurationManager` — load, merge, set, reset, serialize with reactive events
- `DEFAULT_CONFIG` — factory defaults for all settings

### `@nexus/theme`
Design token system and theme engine.
- `IThemeTokens` — 80+ typed design tokens across background, foreground, syntax, git, terminal
- `ThemeEngine` — register, activate, CSS variable generation
- Built-in: **Nexus Dark** and **Nexus Light**

### `@nexus/plugins`
Plugin lifecycle management.
- `IPluginManifest` — typed plugin metadata schema
- `IPluginContext` — sandboxed API surface given to plugins
- `PluginLoader` — dynamic load, activate, deactivate with subscription cleanup

### `@nexus/core`
The application backbone.
- `DIContainer` — IoC container with circular dependency detection
- `NexusEventBus` — typed event bus for all IDE events
- `LifecycleManager` — ordered startup/shutdown with priority participants
- `NexusApplication` — composition root — wires everything together
- `tokens.ts` — centralized service token registry

### Domain Packages (Phase 1 Stubs)
All domain packages expose clean, typed APIs with stub implementations ready for Phase 2:

| Package | Key Class | Status |
|---------|-----------|--------|
| `@nexus/workspace` | `WorkspaceService` | Stub (Phase 2: Node.js fs) |
| `@nexus/editor` | `EditorService` | Stub (Phase 2: Monaco Editor) |
| `@nexus/terminal` | `TerminalService` | Stub (Phase 2: node-pty) |
| `@nexus/git` | `GitService` | Stub (Phase 2: simple-git) |
| `@nexus/debugger` | `DebuggerService` | Stub (Phase 2: DAP client) |
| `@nexus/ai` | `AIService` + `IAIProvider` | Null provider (Phase 2: OpenAI/Anthropic) |
| `@nexus/ui` | `ILayoutState` | Types only (Phase 2: React) |
| `@nexus/assets` | `ASSET_REGISTRY` | Stub registry (Phase 2: real assets) |

---

## Test Suite

```
__tests__/
├── shared.test.ts          ← Result, Disposable, EventEmitter, utils, type guards
├── core-di.test.ts         ← DI container: singletons, transients, circular deps
├── core-lifecycle.test.ts  ← Lifecycle: ordering, phases, error handling
├── services-logger.test.ts ← Logger: transports, severity, child namespacing
├── config-manager.test.ts  ← Config: merge, set/emit, reset, serialize
├── theme-engine.test.ts    ← Theme: activation, CSS vars, registration
├── plugins-loader.test.ts  ← Plugin: registration, activation, error states
├── editor-service.test.ts  ← Editor: tabs, models, dirty tracking, events
├── terminal-service.test.ts← Terminal: sessions, active, destroy
├── git-service.test.ts     ← Git: init, state, stub operations
├── debugger-service.test.ts← Debugger: sessions, breakpoints, events
├── ai-service.test.ts      ← AI: providers, complete(), event pipeline
├── notification-bus.test.ts← Notifications: post, dismiss, auto-dismiss
└── workspace-service.test.ts← Workspace: folders, recent files, stubs
```

Run all tests:
```bash
npm test                    # run once
npm run test:watch          # watch mode
npm run test:coverage       # with HTML coverage report
```

---

## Roadmap

| Phase | Focus | Status |
|-------|-------|--------|
| **1** | Foundation architecture, DI, lifecycle, all stubs | ✅ Done |
| **2** | UI Framework (React + Tailwind + Lucide Icons) | ✅ Done |
| **3** | Workspace Management \u0026 File System Engine | ✅ Done |
| **4** | Professional Code Editor Engine (Monaco Editor integration) | ✅ Done |
| **5** | Language Intelligence \u0026 Language Server Protocol (LSP) | ✅ **Current** |
| **6** | Integrated Terminal \u0026 Task Runner | 🔜 Next |
| **7** | Debug Adapter Protocol (DAP) | Planned |
| **8** | Git Integration | Planned |
| **9** | Plugin marketplace and sandboxed plugin execution | ✅ Done |
| **10** | Search, command palette, keybinding system | ✅ Done |
| **11** | Multi-platform builds (Windows, macOS, Linux, Web) | Planned |
| **12** | AI Engineering Partner (full context awareness) | Planned |


| Phase | Focus | Status |
|-------|-------|--------|
| **1** | Foundation architecture, DI, lifecycle, all stubs | ✅ Done |
| **2** | UI Framework (React + Tailwind + Lucide Icons) | ✅ Done |
| **3** | Workspace Management & File System Engine | ✅ Done |
| **4** | Professional Code Editor Engine (Monaco Editor integration) | ✅ Done |
| **5** | Language Intelligence & Language Server Protocol (LSP) | ✅ **Current** |
| **6** | Integrated Terminal & Task Runner | 🔜 Next |
| **7** | Debug Adapter Protocol (DAP) | Planned |
| **8** | Git Integration | Planned |
| **9** | Plugin marketplace and sandboxed plugin execution | Planned |
| **10** | Search, command palette, keybinding system | Planned |
| **11** | Multi-platform builds (Windows, macOS, Linux, Web) | Planned |
| **12** | AI Engineering Partner (full context awareness) | Future |

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/my-feature`
3. Follow the code style (ESLint + Prettier enforced)
4. Write tests for new functionality
5. Ensure `npm test` and `npm run typecheck` pass
6. Submit a pull request

---

## License

MIT © Nexus Team
