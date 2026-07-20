/**
 * @nexus/core — DI Container Tests
 */

// Minimal inline stubs — no external imports needed to test the container logic
// The real Logger transport is noisy; we silence it in tests.

import { DIContainer, ServiceToken, createToken } from '../packages/core/src/di-container';

// Silence logger output during tests
beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => undefined);
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterAll(() => jest.restoreAllMocks());

// ─── ServiceToken ─────────────────────────────────────────────────────────────

describe('ServiceToken', () => {
  it('has a stable id', () => {
    const token = createToken<string>('MyService');
    expect(token.id).toBe('MyService');
  });

  it('toString includes id', () => {
    const token = createToken<number>('CountService');
    expect(token.toString()).toContain('CountService');
  });

  it('two tokens with the same id are equal by id but different objects', () => {
    const a = createToken<string>('X');
    const b = createToken<string>('X');
    expect(a.id).toBe(b.id);
    expect(a).not.toBe(b);
  });
});

// ─── DIContainer — Registration & Resolution ──────────────────────────────────

describe('DIContainer', () => {
  let container: DIContainer;

  beforeEach(() => {
    container = new DIContainer();
  });

  it('resolves a registered singleton factory', () => {
    interface IGreeter { greet(): string }
    const GreeterToken = createToken<IGreeter>('IGreeter');
    container.register(GreeterToken, () => ({ greet: () => 'Hello, Nexus!' }));
    const g = container.resolve(GreeterToken);
    expect(g.greet()).toBe('Hello, Nexus!');
  });

  it('returns the same instance for singletons', () => {
    const Token = createToken<{ id: number }>('Singleton');
    let counter = 0;
    container.register(Token, () => ({ id: ++counter }));
    const a = container.resolve(Token);
    const b = container.resolve(Token);
    expect(a).toBe(b);
    expect(counter).toBe(1);
  });

  it('returns a new instance for transients on each resolve', () => {
    const Token = createToken<{ id: number }>('Transient');
    let counter = 0;
    container.register(Token, () => ({ id: ++counter }), 'transient');
    const a = container.resolve(Token);
    const b = container.resolve(Token);
    expect(a).not.toBe(b);
    expect(counter).toBe(2);
  });

  it('registerInstance resolves to the provided instance', () => {
    const Token = createToken<string[]>('Tags');
    const tags = ['ts', 'electron'];
    container.registerInstance(Token, tags);
    expect(container.resolve(Token)).toBe(tags);
  });

  it('throws on unregistered token', () => {
    const Missing = createToken<string>('Missing');
    expect(() => container.resolve(Missing)).toThrow(/No registration found/);
  });

  it('detects circular dependencies', () => {
    interface IA { type: 'A' }
    interface IB { type: 'B' }
    const AToken = createToken<IA>('A');
    const BToken = createToken<IB>('B');

    // A depends on B, B depends on A — circular
    container.register(AToken, (c) => {
      c.resolve(BToken); // triggers B resolution
      return { type: 'A' };
    });
    container.register(BToken, (c) => {
      c.resolve(AToken); // triggers A resolution while A is resolving
      return { type: 'B' };
    });

    expect(() => container.resolve(AToken)).toThrow(/Circular dependency/);
  });

  it('has() returns true for registered tokens', () => {
    const Token = createToken<string>('HasTest');
    expect(container.has(Token)).toBe(false);
    container.register(Token, () => 'value');
    expect(container.has(Token)).toBe(true);
  });

  it('tracks size correctly', () => {
    const initialSize = container.size; // DIContainerToken is pre-registered
    const T1 = createToken<number>('N1');
    const T2 = createToken<number>('N2');
    container.register(T1, () => 1);
    container.register(T2, () => 2);
    expect(container.size).toBe(initialSize + 2);
  });

  it('resolves transitive dependencies', () => {
    interface ILogger  { log(msg: string): void }
    interface IService { doWork(): string }
    const LoggerToken  = createToken<ILogger>('Logger');
    const ServiceToken_ = createToken<IService>('Service');

    const logs: string[] = [];
    container.register(LoggerToken, () => ({ log: (m: string) => logs.push(m) }));
    container.register(ServiceToken_, (c) => ({
      doWork: () => {
        c.resolve(LoggerToken).log('working');
        return 'done';
      },
    }));

    const svc = container.resolve(ServiceToken_);
    expect(svc.doWork()).toBe('done');
    expect(logs).toEqual(['working']);
  });

  it('overwriting a registration logs a warning (does not throw)', () => {
    const warnSpy = jest.spyOn(console, 'warn');
    const Token = createToken<string>('Overwrite');
    container.register(Token, () => 'first');
    container.register(Token, () => 'second'); // overwrite — should warn
    expect(warnSpy).toHaveBeenCalled();
  });
});
