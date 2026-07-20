/**
 * @nexus/shared — Unit Tests
 *
 * Tests for shared utilities, types, and the event emitter.
 */

import {
  ok, err, DisposableCollection, parseVersion, versionToString,
  generateId, CancellationTokenSource, Severity, deepMerge, deepClone,
  debounce, toCamelCase, toKebabCase, truncate, groupBy, unique,
  isString, isNumber, isObject, isDefined
} from '../packages/shared/src/index';

import { TypedEventEmitter } from '../packages/shared/src/event-emitter';

// ─── Result Type ─────────────────────────────────────────────────────────────

describe('Result', () => {
  it('ok() creates a successful result', () => {
    const r = ok(42);
    expect(r.ok).toBe(true);
    if (r.ok) { expect(r.value).toBe(42); }
  });

  it('err() creates a failed result', () => {
    const e = new Error('fail');
    const r = err(e);
    expect(r.ok).toBe(false);
    if (!r.ok) { expect(r.error).toBe(e); }
  });
});

// ─── Disposable Collection ────────────────────────────────────────────────────

describe('DisposableCollection', () => {
  it('disposes all registered items', () => {
    const col = new DisposableCollection();
    let count = 0;
    col.add({ dispose: () => { count++; } });
    col.add({ dispose: () => { count++; } });
    col.dispose();
    expect(count).toBe(2);
  });

  it('is empty after dispose', () => {
    const col = new DisposableCollection();
    const disposed: number[] = [];
    col.add({ dispose: () => disposed.push(1) });
    col.dispose();
    col.dispose(); // second dispose should be a no-op
    expect(disposed.length).toBe(1);
  });
});

// ─── Version Parsing ─────────────────────────────────────────────────────────

describe('parseVersion / versionToString', () => {
  it('parses a standard semver string', () => {
    const v = parseVersion('1.2.3');
    expect(v).toEqual({ major: 1, minor: 2, patch: 3, label: undefined });
  });

  it('parses a prelease version', () => {
    const v = parseVersion('2.0.0-beta.1');
    expect(v.label).toBe('beta.1');
  });

  it('round-trips through toString', () => {
    const raw = '1.0.0-alpha';
    expect(versionToString(parseVersion(raw))).toBe(raw);
  });
});

// ─── ID Generation ────────────────────────────────────────────────────────────

describe('generateId', () => {
  it('generates unique IDs', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateId()));
    expect(ids.size).toBe(100);
  });

  it('includes the prefix', () => {
    const id = generateId('tab');
    expect(id.startsWith('tab_')).toBe(true);
  });
});

// ─── Cancellation ─────────────────────────────────────────────────────────────

describe('CancellationTokenSource', () => {
  it('starts as not cancelled', () => {
    const src = new CancellationTokenSource();
    expect(src.token.isCancellationRequested).toBe(false);
  });

  it('triggers listeners on cancel', () => {
    const src = new CancellationTokenSource();
    let triggered = false;
    src.token.onCancellationRequested(() => { triggered = true; });
    src.cancel();
    expect(triggered).toBe(true);
    expect(src.token.isCancellationRequested).toBe(true);
  });

  it('allows listener disposal before cancel', () => {
    const src = new CancellationTokenSource();
    let triggered = false;
    const d = src.token.onCancellationRequested(() => { triggered = true; });
    d.dispose();
    src.cancel();
    expect(triggered).toBe(false);
  });
});

// ─── TypedEventEmitter ─────────────────────────────────────────────────────

describe('TypedEventEmitter', () => {
  type TestEvents = { greet: string; ping: void };

  it('calls listeners when event is emitted', () => {
    const emitter = new TypedEventEmitter<TestEvents>();
    const received: string[] = [];
    emitter.on('greet', (msg) => received.push(msg));
    emitter.emit('greet', 'hello');
    emitter.emit('greet', 'world');
    expect(received).toEqual(['hello', 'world']);
  });

  it('disposes subscription correctly', () => {
    const emitter = new TypedEventEmitter<TestEvents>();
    const received: string[] = [];
    const d = emitter.on('greet', (msg) => received.push(msg));
    emitter.emit('greet', 'first');
    d.dispose();
    emitter.emit('greet', 'second');
    expect(received).toEqual(['first']);
  });

  it('once() fires exactly once', () => {
    const emitter = new TypedEventEmitter<TestEvents>();
    let count = 0;
    emitter.once('greet', () => { count++; });
    emitter.emit('greet', 'a');
    emitter.emit('greet', 'b');
    expect(count).toBe(1);
  });

  it('void event emits without payload', () => {
    const emitter = new TypedEventEmitter<TestEvents>();
    let fired = false;
    emitter.on('ping', () => { fired = true; });
    emitter.emit('ping');
    expect(fired).toBe(true);
  });

  it('listenerCount returns correct count', () => {
    const emitter = new TypedEventEmitter<TestEvents>();
    emitter.on('greet', () => undefined);
    emitter.on('greet', () => undefined);
    expect(emitter.listenerCount('greet')).toBe(2);
  });
});

// ─── Utilities ────────────────────────────────────────────────────────────────

describe('deepMerge', () => {
  it('merges nested objects', () => {
    const a = { x: 1, nested: { y: 2, z: 3 } };
    const b = { nested: { y: 99 } };
    const r = deepMerge(a, b);
    expect(r).toEqual({ x: 1, nested: { y: 99, z: 3 } });
  });

  it('does not mutate the original', () => {
    const a = { x: 1 };
    deepMerge(a, { x: 2 });
    expect(a.x).toBe(1);
  });
});

describe('deepClone', () => {
  it('creates an independent copy', () => {
    const a = { x: { y: 1 } };
    const b = deepClone(a);
    b.x.y = 99;
    expect(a.x.y).toBe(1);
  });
});

describe('debounce', () => {
  it('only calls once after the delay', () => {
    jest.useFakeTimers();
    let calls = 0;
    const fn = debounce(() => { calls++; }, 100);
    fn(); fn(); fn();
    jest.advanceTimersByTime(150);
    expect(calls).toBe(1);
    jest.useRealTimers();
  });
});

describe('String utils', () => {
  it('toCamelCase converts kebab-case', () => {
    expect(toCamelCase('hello-world')).toBe('helloWorld');
  });
  it('toKebabCase converts camelCase', () => {
    expect(toKebabCase('helloWorld')).toBe('hello-world');
  });
  it('truncate clips long strings', () => {
    const r = truncate('hello world', 8);
    expect(r).toBe('hello...');
    expect(r.length).toBe(8);
  });
  it('truncate returns short strings unchanged', () => {
    expect(truncate('hi', 10)).toBe('hi');
  });
});

describe('Array utils', () => {
  it('groupBy groups items by key', () => {
    const items = [{ t: 'a' }, { t: 'b' }, { t: 'a' }];
    const g = groupBy(items, (i) => i.t);
    expect(g['a'].length).toBe(2);
    expect(g['b'].length).toBe(1);
  });

  it('unique removes duplicates', () => {
    expect(unique([1, 2, 1, 3, 2])).toEqual([1, 2, 3]);
  });
});

describe('Type guards', () => {
  it('isString', () => { expect(isString('a')).toBe(true); expect(isString(1)).toBe(false); });
  it('isNumber', () => { expect(isNumber(5)).toBe(true); expect(isNumber('5')).toBe(false); });
  it('isObject', () => { expect(isObject({})).toBe(true); expect(isObject([])).toBe(false); });
  it('isDefined', () => { expect(isDefined(0)).toBe(true); expect(isDefined(null)).toBe(false); });
});
