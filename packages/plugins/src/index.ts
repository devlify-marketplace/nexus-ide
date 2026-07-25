/**
 * @nexus/plugins — Public API
 *
 * Phase 12: Plugin SDK, Extension Marketplace & AI Plugin Ecosystem.
 *
 * Import from '@nexus/plugins' to access the full plugin platform.
 */

// ── Models ────────────────────────────────────────────────────────────────────
export * from './models/plugin-manifest';
export * from './models/plugin-permission';
export * from './models/plugin-events';

// ── SDK ───────────────────────────────────────────────────────────────────────
export * from './sdk/index';

// ── Core Subsystems ───────────────────────────────────────────────────────────
export * from './registry/plugin-registry';
export * from './runtime/plugin-runtime';
export * from './permissions/permission-engine';
export * from './validator/manifest-validator';
export * from './lifecycle/dependency-resolver';
export * from './loader/module-loader';

// ── Installation ──────────────────────────────────────────────────────────────
export * from './installer/plugin-installer';
export * from './installer/signature-verifier';

// ── Updates ───────────────────────────────────────────────────────────────────
export * from './updater/plugin-updater';

// ── Marketplace ───────────────────────────────────────────────────────────────
export * from './marketplace/marketplace-types';
export * from './marketplace/marketplace-client';

// ── Communication ─────────────────────────────────────────────────────────────
export * from './communication/plugin-event-bus';

// ── Storage ───────────────────────────────────────────────────────────────────
export * from './storage/plugin-storage';

// ── Sandbox ───────────────────────────────────────────────────────────────────
export * from './sandbox/sandbox-context';

// ── Analytics ────────────────────────────────────────────────────────────────
export * from './analytics/plugin-analytics';

// ── Services (top-level) ──────────────────────────────────────────────────────
export * from './services/plugin-service';

// ── Utilities ────────────────────────────────────────────────────────────────
export * from './utils/semver';
export * from './utils/hash';
export * from './utils/logger';
