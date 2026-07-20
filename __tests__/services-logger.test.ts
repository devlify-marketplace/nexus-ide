/**
 * @nexus/services — Logger Tests
 */

import { Logger, consoleTransport } from '../packages/services/src/logger';
import type { ILogRecord } from '../packages/services/src/logger';
import { Severity } from '../packages/shared/src/types';

// Reset logger state between tests by clearing transports
// (Logger._transports is module-level, so we need to add/remove deliberately)

describe('Logger', () => {
  it('creates a named logger via Logger.create()', () => {
    const log = Logger.create('TestService');
    expect(log).toBeDefined();
    expect(typeof log.info).toBe('function');
  });

  it('routes messages to registered transports', () => {
    const records: ILogRecord[] = [];
    const d = Logger.addTransport((r) => records.push(r));
    Logger.setMinSeverity(Severity.Trace);

    const log = Logger.create('TestRouter');
    log.info('hello', { x: 1 });

    expect(records.some((r) => r.message === 'hello' && r.namespace === 'TestRouter')).toBe(true);
    d.dispose();
  });

  it('respects minimum severity filter', () => {
    const records: ILogRecord[] = [];
    const d = Logger.addTransport((r) => records.push(r));
    Logger.setMinSeverity(Severity.Error);

    const log = Logger.create('FilterTest');
    log.debug('debug msg');
    log.info('info msg');
    log.warn('warn msg');
    log.error('error msg');

    const messages = records.map((r) => r.message);
    expect(messages).not.toContain('debug msg');
    expect(messages).not.toContain('info msg');
    expect(messages).not.toContain('warn msg');
    expect(messages).toContain('error msg');

    Logger.setMinSeverity(Severity.Debug); // reset
    d.dispose();
  });

  it('transport dispose stops receiving messages', () => {
    const records: ILogRecord[] = [];
    const d = Logger.addTransport((r) => records.push(r));
    Logger.setMinSeverity(Severity.Trace);

    const log = Logger.create('DisposeTest');
    log.info('before dispose');
    d.dispose();
    log.info('after dispose');

    const messages = records.map((r) => r.message);
    expect(messages).toContain('before dispose');
    expect(messages).not.toContain('after dispose');
  });

  it('child() creates a namespaced sub-logger', () => {
    const records: ILogRecord[] = [];
    const d = Logger.addTransport((r) => records.push(r));
    Logger.setMinSeverity(Severity.Trace);

    const parent = Logger.create('Parent');
    const child  = parent.child('Child');
    child.info('from child');

    const record = records.find((r) => r.message === 'from child');
    expect(record?.namespace).toBe('Parent:Child');
    d.dispose();
  });

  it('error() attaches the error object to the record', () => {
    const records: ILogRecord[] = [];
    const d = Logger.addTransport((r) => records.push(r));
    Logger.setMinSeverity(Severity.Trace);

    const log = Logger.create('ErrorTest');
    const err = new Error('something broke');
    log.error('error occurred', err);

    const record = records.find((r) => r.message === 'error occurred');
    expect(record?.error).toBe(err);
    d.dispose();
  });

  it('error() normalizes non-Error objects', () => {
    const records: ILogRecord[] = [];
    const d = Logger.addTransport((r) => records.push(r));
    Logger.setMinSeverity(Severity.Trace);

    const log = Logger.create('NormalizeTest');
    log.error('plain string error', 'just a string');

    const record = records.find((r) => r.message === 'plain string error');
    expect(record?.error).toBeInstanceOf(Error);
    d.dispose();
  });

  it('transport exceptions do not propagate', () => {
    const d = Logger.addTransport(() => { throw new Error('transport exploded'); });
    Logger.setMinSeverity(Severity.Trace);

    const log = Logger.create('SafeTransport');
    expect(() => log.info('test')).not.toThrow();
    d.dispose();
  });
});
