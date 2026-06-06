import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { parseJSONResponse, getChatResponse } from './claudeService';

describe('parseJSONResponse', () => {
  it('parses plain JSON', () => {
    expect(parseJSONResponse('{"insight":"You are doing great"}')).toEqual({
      insight: 'You are doing great',
    });
  });

  it('strips markdown code fences', () => {
    const input = '```json\n{"starters":["a","b","c"]}\n```';
    expect(parseJSONResponse(input)).toEqual({ starters: ['a', 'b', 'c'] });
  });

  it('throws structured error on invalid JSON', () => {
    try {
      parseJSONResponse('not json');
      expect.unreachable('should have thrown');
    } catch (err) {
      expect(err.code).toBe('JSON_PARSE_ERROR');
      expect(err.userMessage).toBeTruthy();
    }
  });
});

describe('getChatResponse', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns crisis response without calling API for crisis language', async () => {
    const response = await getChatResponse({
      chatHistory: [{ role: 'user', content: 'I want to end my life' }],
      examContext: 'JEE',
    });

    expect(fetch).not.toHaveBeenCalled();
    expect(response).toContain('Tele-MANAS');
  });

  it('maps auth errors without leaking key details', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({
        error: { code: 'API_ERROR', message: 'Incorrect API key provided: sk-redacted' },
      }),
    });

    await expect(
      getChatResponse({
        chatHistory: [{ role: 'user', content: 'Hello' }],
        examContext: 'JEE',
      })
    ).rejects.toMatchObject({
      code: 'AUTH_ERROR',
      userMessage: expect.stringContaining('Invalid API key'),
    });
  });

  it('calls proxy API for normal messages', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: 'Hey, I hear you.' } }],
      }),
    });

    const response = await getChatResponse({
      chatHistory: [{ role: 'user', content: 'Feeling anxious today' }],
      examContext: 'NEET',
    });

    expect(fetch).toHaveBeenCalledWith(
      '/api/ai',
      expect.objectContaining({ method: 'POST' })
    );
    expect(response).toBe('Hey, I hear you.');
  });
});
