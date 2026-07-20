/**
 * @nexus/ai — AI Service Tests
 */

import { AIService, NullAIProvider } from '../packages/ai/src/ai-service';
import type { IAIProvider, IAICompletionRequest, IAICompletionResponse } from '../packages/ai/src/ai-service';

beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => undefined);
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterAll(() => jest.restoreAllMocks());

// ── Fixtures ──────────────────────────────────────────────────────────────────

const makeMockProvider = (id: string, response?: Partial<IAICompletionResponse>): IAIProvider => ({
  id,
  name: `Mock Provider (${id})`,
  isAvailable: true,
  complete: async (_req): Promise<IAICompletionResponse> => ({
    id: 'resp-1',
    content: 'Hello from mock',
    model: 'mock-model',
    usage: { promptTokens: 10, completionTokens: 5, totalTokens: 15 },
    finishReason: 'stop',
    ...response,
  }),
});

// ── NullAIProvider ────────────────────────────────────────────────────────────

describe('NullAIProvider', () => {
  it('isAvailable is false', () => {
    expect(new NullAIProvider().isAvailable).toBe(false);
  });

  it('complete() throws with a helpful message', async () => {
    const provider = new NullAIProvider();
    await expect(
      provider.complete({ messages: [{ role: 'user', content: 'hello' }] })
    ).rejects.toThrow(/No AI provider configured/);
  });
});

// ── AIService ─────────────────────────────────────────────────────────────────

describe('AIService', () => {
  let service: AIService;

  beforeEach(() => { service = new AIService(); });
  afterEach(() => { service.dispose(); });

  it('starts with the null provider active', () => {
    expect(service.getActiveProvider().id).toBe('null');
  });

  it('registerProvider() adds a provider', () => {
    const mock = makeMockProvider('openai');
    service.registerProvider(mock);
    service.setProvider('openai');
    expect(service.getActiveProvider().id).toBe('openai');
  });

  it('registerProvider() returns a disposable that unregisters', () => {
    const mock = makeMockProvider('temp');
    const d = service.registerProvider(mock);
    service.setProvider('temp');
    d.dispose();
    // After disposal, active reverts to null provider
    expect(service.getActiveProvider().id).toBe('null');
  });

  it('setProvider() throws for unknown provider', () => {
    expect(() => service.setProvider('ghost')).toThrow(/not registered/);
  });

  it('setProvider() emits provider:changed event', () => {
    let changedId = '';
    service.on('provider:changed', (id) => { changedId = id; });
    service.registerProvider(makeMockProvider('anthropic'));
    service.setProvider('anthropic');
    expect(changedId).toBe('anthropic');
  });

  it('complete() succeeds with an available provider', async () => {
    service.registerProvider(makeMockProvider('openai'));
    service.setProvider('openai');
    const response = await service.complete({
      messages: [{ role: 'user', content: 'test' }],
    });
    expect(response.content).toBe('Hello from mock');
    expect(response.finishReason).toBe('stop');
  });

  it('complete() emits request:started and request:completed', async () => {
    service.registerProvider(makeMockProvider('openai'));
    service.setProvider('openai');

    let started = false;
    let completed = false;
    service.on('request:started', () => { started = true; });
    service.on('request:completed', () => { completed = true; });

    await service.complete({ messages: [{ role: 'user', content: 'hi' }] });
    expect(started).toBe(true);
    expect(completed).toBe(true);
  });

  it('complete() throws when provider is not available', async () => {
    // NullAIProvider.isAvailable === false
    await expect(
      service.complete({ messages: [{ role: 'user', content: 'hi' }] })
    ).rejects.toThrow(/not available/);
  });

  it('complete() emits request:failed when provider throws', async () => {
    const failingProvider: IAIProvider = {
      id: 'failing',
      name: 'Failing',
      isAvailable: true,
      complete: async () => { throw new Error('API error'); },
    };
    service.registerProvider(failingProvider);
    service.setProvider('failing');

    let failedEvent: { id: string; error: Error } | null = null;
    service.on('request:failed', (e) => { failedEvent = e; });

    await expect(
      service.complete({ messages: [{ role: 'user', content: 'hi' }] })
    ).rejects.toThrow('API error');

    expect(failedEvent).not.toBeNull();
    expect(failedEvent!.error.message).toBe('API error');
  });
});
