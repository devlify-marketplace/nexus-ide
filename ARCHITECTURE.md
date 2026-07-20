# Nexus IDE — Architecture Overview

## Phase 1: Foundation Architecture

```
nexus-ide/
├── packages/
│   ├── core/               # Bootstrap, DI container, event bus, lifecycle
│   ├── shared/             # Shared utilities, types, constants, helpers
│   ├── config/             # Configuration loading, validation, schema
│   ├── theme/              # Theme engine, token registry, palette manager
│   ├── ui/                 # UI component library (framework-agnostic contracts)
│   ├── editor/             # Editor abstraction layer (Monaco adapter placeholder)
│   ├── workspace/          # Project/file system management
│   ├── terminal/           # Terminal emulation abstraction
│   ├── git/                # Git integration service
│   ├── debugger/           # Debug adapter protocol abstraction
│   ├── ai/                 # AI engine & provider abstraction
│   ├── plugins/            # Plugin loader, registry, sandbox
│   ├── services/           # Cross-cutting services (logging, telemetry, IPC)
│   └── assets/             # Static assets, icons, fonts
├── apps/
│   └── desktop/            # Electron main + renderer processes
├── tools/                  # Build tools, code generators
├── .eslintrc.js
├── .prettierrc
├── tsconfig.base.json
├── jest.config.js
└── package.json            # Monorepo root (npm workspaces)
```

## Design Principles
- **Dependency Injection**: All services registered in the DI container
- **Event-Driven**: Components communicate via typed event bus
- **Module Isolation**: Each package has its own tsconfig and tests
- **Plugin-First**: Core features are implemented as first-class plugins
- **Platform Agnostic**: Business logic separated from platform specifics
