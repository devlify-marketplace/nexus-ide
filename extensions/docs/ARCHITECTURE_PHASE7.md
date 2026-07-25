# Phase 7: Extension SDK, Plugin Platform & Marketplace Architecture Guide

## Overview
Phase 7 implements the plugin runtime, WASI sandboxed execution, and extension marketplace client in `/extensions/`.

## Subsystems Implemented
1. `ExtensionRuntime`: WASI sandboxed extension loader & lifecycle manager.
2. `PermissionManager`: Capability-based permission prompt and policy engine.
3. `MarketplaceClient`: Extension publishing, discovery, and dependency resolution client.
