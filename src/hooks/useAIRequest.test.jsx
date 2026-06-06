import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAIRequest } from './useAIRequest';

describe('useAIRequest', () => {
  it('sets loading and returns data on success', async () => {
    const apiFunc = vi.fn().mockResolvedValue({ insight: 'Keep going!' });
    const { result } = renderHook(() => useAIRequest(apiFunc));

    let response;
    await act(async () => {
      response = await result.current.execute({ mood: 'Calm' });
    });

    expect(response.success).toBe(true);
    expect(response.data).toEqual({ insight: 'Keep going!' });
    expect(result.current.loading).toBe(false);
    expect(result.current.data).toEqual({ insight: 'Keep going!' });
  });

  it('handles errors with friendly messages', async () => {
    const apiFunc = vi.fn().mockRejectedValue({
      code: 'API_ERROR',
      userMessage: 'Server unavailable',
    });
    const { result } = renderHook(() => useAIRequest(apiFunc));

    let response;
    await act(async () => {
      response = await result.current.execute();
    });

    expect(response.success).toBe(false);
    expect(result.current.error.userMessage).toBe('Server unavailable');
  });
});
