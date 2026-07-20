/**
 * @nexus/core — Application Bootstrap
 *
 * The root composition root for Nexus IDE.
 * Wires together all core services into the DI container and
 * orchestrates the startup/shutdown lifecycle.
 *
 * Usage (main process):
 *   const app = await NexusApplication.create();
 *   await app.start();
 *   // on quit:
 *   await app.stop();
 */

import { Logger, consoleTransport, NotificationBus, TelemetryService } from '@nexus/services';
import { ConfigurationManager } from '@nexus/config';
import { ThemeEngine } from '@nexus/theme';
import { PluginLoader } from '@nexus/plugins';

import { DIContainer } from './di-container';
import { NexusEventBus } from './event-bus';
import { LifecycleManager } from './lifecycle-manager';
import {
  EventBusToken,
  LifecycleToken,
  ContainerToken,
  NotificationBusToken,
  TelemetryToken,
  ConfigToken,
  ThemeToken,
  PluginLoaderToken,
} from './tokens';

import type { ILifecycleParticipant } from './lifecycle-manager';

// ─── Bootstrap ────────────────────────────────────────────────────────────────

export class NexusApplication {
  private readonly _container: DIContainer;
  private readonly _lifecycle: LifecycleManager;
  private readonly _log = Logger.create('NexusApplication');
  private static _instance: NexusApplication | null = null;

  private constructor(container: DIContainer, lifecycle: LifecycleManager) {
    this._container = container;
    this._lifecycle = lifecycle;
  }

  /**
   * Creates and wires the application.
   * This is the composition root — all registrations happen here.
   */
  public static async create(options?: {
    configOverrides?: Partial<import('@nexus/config').INexusConfig>;
    logToConsole?: boolean;
  }): Promise<NexusApplication> {
    if (NexusApplication._instance) {
      throw new Error('NexusApplication is already created. Use NexusApplication.getInstance().');
    }

    const { configOverrides, logToConsole = true } = options ?? {};

    // ── Step 1: Install logging transports ────────────────────────────────────
    if (logToConsole) {
      Logger.addTransport(consoleTransport);
    }

    const log = Logger.create('Bootstrap');
    log.info('Creating Nexus IDE application...');

    // ── Step 2: Build DI container ────────────────────────────────────────────
    const container = new DIContainer();

    // Core singletons
    const eventBus   = new NexusEventBus();
    const lifecycle  = new LifecycleManager();

    container.registerInstance(EventBusToken,  eventBus);
    container.registerInstance(LifecycleToken, lifecycle);
    container.registerInstance(ContainerToken, container);

    // Services
    container.register(NotificationBusToken, () => new NotificationBus());
    container.register(TelemetryToken,       () => new TelemetryService());

    // Config
    container.register(ConfigToken, () => {
      const cfg = new ConfigurationManager();
      if (configOverrides) {
        cfg.load(configOverrides);
      }
      return cfg;
    });

    // Theme
    container.register(ThemeToken, (c) => {
      const config = c.resolve(ConfigToken);
      const themeId = config.getSection('appearance').theme;
      return new ThemeEngine(themeId);
    });

    // Plugin system
    container.register(PluginLoaderToken, () => new PluginLoader());

    log.info(`DI container built with ${container.size} registrations`);

    // ── Step 3: Register lifecycle participants ────────────────────────────────
    const configParticipant: ILifecycleParticipant = {
      name: 'ConfigurationManager',
      priority: 10,
      initialize: () => {
        container.resolve(ConfigToken); // eagerly resolve (validates config)
        log.info('Configuration loaded');
      },
      dispose: () => {
        container.resolve(ConfigToken).dispose();
      },
    };

    const themeParticipant: ILifecycleParticipant = {
      name: 'ThemeEngine',
      priority: 20,
      initialize: () => {
        container.resolve(ThemeToken); // eagerly initialize
        log.info('Theme engine ready');
      },
      dispose: () => {
        container.resolve(ThemeToken).dispose();
      },
    };

    const telemetryParticipant: ILifecycleParticipant = {
      name: 'TelemetryService',
      priority: 30,
      initialize: () => {
        const config = container.resolve(ConfigToken);
        const telemetry = container.resolve(TelemetryToken);
        const telConfig = config.getSection('telemetry');
        telemetry.setOptIn(telConfig.enabled);
        telemetry.record('app.startup');
      },
      dispose: () => {
        container.resolve(TelemetryToken).record('app.shutdown');
        container.resolve(TelemetryToken).dispose();
      },
    };

    const pluginParticipant: ILifecycleParticipant = {
      name: 'PluginLoader',
      priority: 100,
      initialize: async () => {
        // Phase 1: No plugins to load from disk yet; system is ready for registration.
        log.info('Plugin system initialized (no plugins registered in Phase 1)');
      },
      dispose: async () => {
        await container.resolve(PluginLoaderToken).deactivateAll();
        container.resolve(PluginLoaderToken).dispose();
      },
    };

    lifecycle.register(configParticipant);
    lifecycle.register(themeParticipant);
    lifecycle.register(telemetryParticipant);
    lifecycle.register(pluginParticipant);

    // Wire lifecycle events to the event bus
    lifecycle.on('phase:changed', ({ to }) => {
      eventBus.emit('app:lifecycle-changed', { state: to });
    });

    const application = new NexusApplication(container, lifecycle);
    NexusApplication._instance = application;

    log.info('Application composition complete');
    return application;
  }

  /**
   * Returns the previously created application instance.
   */
  public static getInstance(): NexusApplication {
    if (!NexusApplication._instance) {
      throw new Error('NexusApplication has not been created yet. Call NexusApplication.create().');
    }
    return NexusApplication._instance;
  }

  /**
   * Starts the application by running all lifecycle participants.
   */
  public async start(): Promise<void> {
    this._log.info('Starting Nexus IDE...');
    await this._lifecycle.startup();
    this._container.resolve(EventBusToken).emit('app:ready');
    this._log.info('Nexus IDE is ready.');
  }

  /**
   * Gracefully stops the application.
   */
  public async stop(): Promise<void> {
    this._log.info('Stopping Nexus IDE...');
    this._container.resolve(EventBusToken).emit('app:before-quit');
    await this._lifecycle.shutdown();
    this._container.resolve(EventBusToken).emit('app:quit');
    NexusApplication._instance = null;
    this._log.info('Nexus IDE stopped.');
  }

  /**
   * Returns the DI container for resolving services.
   */
  public get container(): DIContainer {
    return this._container;
  }

  /**
   * Returns the lifecycle manager.
   */
  public get lifecycle(): LifecycleManager {
    return this._lifecycle;
  }
}
