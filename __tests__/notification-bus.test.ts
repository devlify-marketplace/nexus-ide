/**
 * @nexus/services — Notification Bus Tests
 */

import { NotificationBus } from '../packages/services/src/notification-bus';
import type { INotification } from '../packages/services/src/notification-bus';

beforeAll(() => {
  jest.useFakeTimers();
  jest.spyOn(console, 'log').mockImplementation(() => undefined);
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterAll(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('NotificationBus', () => {
  let bus: NotificationBus;

  beforeEach(() => { bus = new NotificationBus(); });
  afterEach(() => { bus.clear(); });

  it('starts empty', () => {
    expect(bus.getAll()).toHaveLength(0);
  });

  it('post() creates and returns a notification ID', () => {
    const id = bus.post('info', 'Hello');
    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);
  });

  it('post() stores the notification', () => {
    bus.post('success', 'Saved!');
    expect(bus.getAll()).toHaveLength(1);
    expect(bus.getAll()[0]!.kind).toBe('success');
    expect(bus.getAll()[0]!.title).toBe('Saved!');
  });

  it('post() emits notification:added', () => {
    let received: INotification | null = null;
    bus.on('notification:added', (n) => { received = n; });
    bus.post('warning', 'Watch out');
    expect(received).not.toBeNull();
    expect(received!.kind).toBe('warning');
  });

  it('info() posts an info notification with 5s duration', () => {
    bus.info('Info message');
    const n = bus.getAll()[0]!;
    expect(n.kind).toBe('info');
    expect(n.duration).toBe(5000);
  });

  it('success() posts a success notification', () => {
    bus.success('Done');
    expect(bus.getAll()[0]!.kind).toBe('success');
  });

  it('warning() posts a warning notification', () => {
    bus.warning('Be careful');
    expect(bus.getAll()[0]!.kind).toBe('warning');
  });

  it('error() posts an error notification with no auto-dismiss', () => {
    bus.error('Error occurred');
    expect(bus.getAll()[0]!.kind).toBe('error');
    expect(bus.getAll()[0]!.duration).toBeUndefined();
  });

  it('dismiss() removes a notification by id', () => {
    const id = bus.post('info', 'Temp');
    bus.dismiss(id);
    expect(bus.getAll()).toHaveLength(0);
  });

  it('dismiss() emits notification:removed', () => {
    let removedId = '';
    bus.on('notification:removed', (id) => { removedId = id; });
    const id = bus.post('info', 'Gone');
    bus.dismiss(id);
    expect(removedId).toBe(id);
  });

  it('dismiss() is a no-op for unknown id', () => {
    expect(() => bus.dismiss('nonexistent')).not.toThrow();
  });

  it('auto-dismisses notifications with a duration', () => {
    bus.info('Auto-dismiss', { duration: 3000 });
    expect(bus.getAll()).toHaveLength(1);
    jest.advanceTimersByTime(3001);
    expect(bus.getAll()).toHaveLength(0);
  });

  it('clear() removes all notifications', () => {
    bus.post('info', 'A');
    bus.post('info', 'B');
    bus.post('error', 'C');
    bus.clear();
    expect(bus.getAll()).toHaveLength(0);
  });

  it('clear() emits notification:cleared', () => {
    let fired = false;
    bus.on('notification:cleared', () => { fired = true; });
    bus.post('info', 'X');
    bus.clear();
    expect(fired).toBe(true);
  });

  it('can store multiple notifications at once', () => {
    bus.info('One');
    bus.success('Two');
    bus.warning('Three');
    expect(bus.getAll()).toHaveLength(3);
  });

  it('post() attaches message when provided', () => {
    bus.post('info', 'Title', { message: 'More details' });
    expect(bus.getAll()[0]!.message).toBe('More details');
  });

  it('post() attaches action when provided', () => {
    const handler = jest.fn();
    bus.post('info', 'Actionable', { action: { label: 'Retry', handler } });
    const n = bus.getAll()[0]!;
    expect(n.action?.label).toBe('Retry');
    n.action?.handler();
    expect(handler).toHaveBeenCalled();
  });
});
