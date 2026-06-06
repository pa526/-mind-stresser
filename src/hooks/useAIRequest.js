import { useState, useCallback } from 'react';

/**
 * A custom hook to manage loading, error, and data state for async API requests.
 * 
 * @template T, Args
 * @param {(...args: Args[]) => Promise<T>} apiFunc - The async function that performs the API call.
 * @returns {{
 *   loading: boolean,
 *   error: { code: string, userMessage: string } | null,
 *   data: T | null,
 *   execute: (...args: Args[]) => Promise<{ success: boolean, data?: T, error?: any }>
 * }}
 */
export function useAIRequest(apiFunc) {
  const [state, setState] = useState({
    loading: false,
    error: null,
    data: null,
  });

  const execute = useCallback(async (...args) => {
    setState({ loading: true, error: null, data: null });
    try {
      const result = await apiFunc(...args);
      setState({ loading: false, error: null, data: result });
      return { success: true, data: result };
    } catch (err) {
      console.error('AI Request Execution Error:', err);
      const friendlyError = {
        code: err.code || 'EXECUTION_ERROR',
        userMessage: err.userMessage || 'Something went wrong. Please check your connection and try again.',
      };
      setState({ loading: false, error: friendlyError, data: null });
      return { success: false, error: friendlyError };
    }
  }, [apiFunc]);

  return {
    ...state,
    execute,
  };
}
