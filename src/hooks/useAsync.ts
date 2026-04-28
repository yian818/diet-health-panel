import { useState, useCallback, useRef, useEffect } from 'react';
import type { LoadingState } from '../types';

export interface AsyncState<T, E = Error> {
  data: T | null;
  loadingState: LoadingState;
  error: E | null;
}

export interface AsyncActions<T, E = Error> {
  execute: (...args: any[]) => Promise<T>;
  reset: () => void;
  setData: (data: T | ((prev: T | null) => T | null)) => void;
}

export function useAsync<T, E = Error>(
  asyncFunction: (...args: any[]) => Promise<T>,
  options: {
    immediate?: boolean;
    retries?: number;
    retryDelay?: number;
    onSuccess?: (data: T) => void;
    onError?: (error: E) => void;
  } = {}
): AsyncState<T, E> & AsyncActions<T, E> {
  const {
    immediate = false,
    retries = 0,
    retryDelay = 1000,
    onSuccess,
    onError
  } = options;

  const [state, setState] = useState<AsyncState<T, E>>({
    data: null,
    loadingState: 'idle',
    error: null
  });

  const retriesRef = useRef(0);
  const isMountedRef = useRef(true);
  const asyncFunctionRef = useRef(asyncFunction);

  useEffect(() => {
    asyncFunctionRef.current = asyncFunction;
  }, [asyncFunction]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const execute = useCallback(
    async (...args: any[]): Promise<T> => {
      if (!isMountedRef.current) return Promise.reject(new Error('Component unmounted'));

      setState((prev) => ({ ...prev, loadingState: 'loading', error: null }));

      try {
        const result = await asyncFunctionRef.current(...args);
        
        if (!isMountedRef.current) return result;

        setState({
          data: result,
          loadingState: 'success',
          error: null
        });

        onSuccess?.(result);
        retriesRef.current = 0;

        return result;
      } catch (error) {
        if (!isMountedRef.current) throw error;

        if (retriesRef.current < retries) {
          retriesRef.current++;
          await new Promise((resolve) => setTimeout(resolve, retryDelay));
          return execute(...args);
        }

        setState((prev) => ({
          ...prev,
          loadingState: 'error',
          error: error as E
        }));

        onError?.(error as E);
        retriesRef.current = 0;

        throw error;
      }
    },
    [retries, retryDelay, onSuccess, onError]
  );

  const reset = useCallback(() => {
    retriesRef.current = 0;
    setState({
      data: null,
      loadingState: 'idle',
      error: null
    });
  }, []);

  const setData = useCallback(
    (data: T | ((prev: T | null) => T | null)) => {
      setState((prev) => ({
        ...prev,
        data: typeof data === 'function' ? (data as (prev: T | null) => T | null)(prev.data) : data
      }));
    },
    []
  );

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, []);

  return {
    ...state,
    execute,
    reset,
    setData
  };
}

export function useFetch<T, E = Error>(
  url: string,
  options?: {
    method?: string;
    body?: any;
    headers?: Record<string, string>;
  },
  asyncOptions?: Parameters<typeof useAsync>[1]
): AsyncState<T, E> & AsyncActions<T, E> {
  const fetchFunction = useCallback(async (): Promise<T> => {
    const response = await fetch(url, {
      method: options?.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers
      },
      body: options?.body ? JSON.stringify(options.body) : undefined
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }, [url, options]);

  return useAsync<T, E>(fetchFunction, asyncOptions);
}
