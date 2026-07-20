/**
 * @nexus/core — Service Tokens Registry
 *
 * Central registry of all DI tokens used across Nexus IDE.
 * Import tokens from here — never create ad-hoc tokens in feature packages.
 *
 * This file defines the entire service graph interface without creating
 * concrete implementations, enabling clean dependency inversion.
 */

import { createToken } from './di-container';

import type { DIContainer } from './di-container';
import type { NexusEventBus } from './event-bus';
import type { LifecycleManager } from './lifecycle-manager';
import type { ConfigurationManager } from '@nexus/config';
import type { ThemeEngine } from '@nexus/theme';
import type { PluginLoader } from '@nexus/plugins';
import type { NotificationBus, TelemetryService } from '@nexus/services';

// ─── Core ─────────────────────────────────────────────────────────────────────
export const EventBusToken        = createToken<NexusEventBus>('NexusEventBus');
export const LifecycleToken       = createToken<LifecycleManager>('LifecycleManager');
export const ContainerToken       = createToken<DIContainer>('DIContainer');

// ─── Services ─────────────────────────────────────────────────────────────────
export const NotificationBusToken = createToken<NotificationBus>('NotificationBus');
export const TelemetryToken       = createToken<TelemetryService>('TelemetryService');

// ─── Config ───────────────────────────────────────────────────────────────────
export const ConfigToken          = createToken<ConfigurationManager>('ConfigurationManager');

// ─── Theme ────────────────────────────────────────────────────────────────────
export const ThemeToken           = createToken<ThemeEngine>('ThemeEngine');

// ─── Plugins ──────────────────────────────────────────────────────────────────
export const PluginLoaderToken    = createToken<PluginLoader>('PluginLoader');
