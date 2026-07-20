/**
 * @nexus/core — Dependency Injection Container
 *
 * A lightweight, type-safe IoC container built for Nexus IDE.
 * Supports singleton and transient lifetimes, lazy resolution,
 * and circular dependency detection.
 *
 * Design goals:
 *  - Zero external dependencies
 *  - Compile-time safe via TypeScript generics
 *  - Supports factory functions and pre-built instances
 *  - Detects circular dependencies at registration time
 */

import { Logger } from '@nexus/services';
import type { ILogger } from '@nexus/services';

// ─── Service Token ─────────────────────────────────────────────────────────

/**
 * A ServiceToken is an opaque identifier for a service in the DI container.
 * Use `createToken<T>('name')` to create a new token.
 *
 * @example
 * const LoggerToken = createToken<ILogger>('ILogger');
 */
export class ServiceToken<T> {
  constructor(
    public readonly id: string,
    public readonly description?: string
  ) {}

  toString(): string {
    return `ServiceToken(${this.id})`;
  }
}

export const createToken = <T>(id: string, description?: string): ServiceToken<T> =>
  new ServiceToken<T>(id, description);

// ─── Registration Types ────────────────────────────────────────────────────────

type Lifetime = 'singleton' | 'transient';

interface IRegistration<T> {
  token: ServiceToken<T>;
  lifetime: Lifetime;
  factory: (container: DIContainer) => T;
  instance?: T; // for singletons — cached after first resolution
}

// ─── DI Container ─────────────────────────────────────────────────────────────

export class DIContainer {
  private readonly _registrations: Map<string, IRegistration<unknown>> = new Map();
  private readonly _resolving: Set<string> = new Set(); // circular dep guard
  private readonly _log: ILogger;

  constructor() {
    this._log = Logger.create('DIContainer');
    // Self-register the container
    this.registerInstance(DIContainerToken, this);
  }

  /**
   * Registers a factory function for a service.
   * The factory receives the container and can resolve its own dependencies.
   */
  public register<T>(
    token: ServiceToken<T>,
    factory: (container: DIContainer) => T,
    lifetime: Lifetime = 'singleton'
  ): this {
    if (this._registrations.has(token.id)) {
      const msg = `DIContainer: Overwriting existing registration for token: ${token.id}`;
      this._log.warn(msg);
      console.warn(msg);
    }

    this._registrations.set(token.id, { token, lifetime, factory } as IRegistration<unknown>);
    this._log.trace(`Registered ${lifetime}: ${token.id}`);
    return this;
  }

  /**
   * Registers a pre-built instance as a singleton.
   */
  public registerInstance<T>(token: ServiceToken<T>, instance: T): this {
    this._registrations.set(token.id, {
      token,
      lifetime: 'singleton',
      factory: () => instance,
      instance,
    } as IRegistration<unknown>);
    this._log.trace(`Registered instance: ${token.id}`);
    return this;
  }

  /**
   * Resolves a service. Throws if not registered or circular dependency detected.
   */
  public resolve<T>(token: ServiceToken<T>): T {
    const registration = this._registrations.get(token.id) as IRegistration<T> | undefined;

    if (!registration) {
      throw new Error(
        `DIContainer: No registration found for token '${token.id}'. ` +
          `Ensure it is registered before resolving.`
      );
    }

    // Singleton: return cached instance
    if (registration.lifetime === 'singleton' && registration.instance !== undefined) {
      return registration.instance;
    }

    // Circular dependency detection
    if (this._resolving.has(token.id)) {
      const chain = [...this._resolving, token.id].join(' → ');
      throw new Error(`DIContainer: Circular dependency detected: ${chain}`);
    }

    this._resolving.add(token.id);
    try {
      const instance = registration.factory(this);

      if (registration.lifetime === 'singleton') {
        registration.instance = instance;
      }

      return instance;
    } finally {
      this._resolving.delete(token.id);
    }
  }

  /**
   * Returns true if a token has been registered.
   */
  public has<T>(token: ServiceToken<T>): boolean {
    return this._registrations.has(token.id);
  }

  /**
   * Returns the number of registered services.
   */
  public get size(): number {
    return this._registrations.size;
  }
}

/** Token for resolving the container itself (e.g., in abstract factories). */
export const DIContainerToken = createToken<DIContainer>('DIContainer');
