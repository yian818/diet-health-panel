import { useState, useEffect, useCallback, useRef } from 'react';

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export function useDebounceCallback<T extends (...args: any[]) => any>(
  callback: T,
  delay: number,
  options: { leading?: boolean; trailing?: boolean } = { leading: false, trailing: true }
): {
  debounced: (...args: Parameters<T>) => void;
  cancel: () => void;
  flush: () => void;
} {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastCallTimeRef = useRef<number>(0);
  const lastArgsRef = useRef<Parameters<T> | null>(null);
  const callbackRef = useRef<T>(callback);
  const leadingRef = useRef(options.leading ?? false);
  const trailingRef = useRef(options.trailing ?? true);

  useEffect(() => {
    callbackRef.current = callback;
    leadingRef.current = options.leading ?? false;
    trailingRef.current = options.trailing ?? true;
  }, [callback, options.leading, options.trailing]);

  const invokeFunc = useCallback(() => {
    if (lastArgsRef.current) {
      const result = callbackRef.current(...lastArgsRef.current);
      lastArgsRef.current = null;
      return result;
    }
  }, []);

  const startTimer = useCallback(() => {
    timeoutRef.current = setTimeout(() => {
      const timeSinceLastCall = Date.now() - lastCallTimeRef.current;
      
      if (timeSinceLastCall < delay && timeSinceLastCall >= 0) {
        startTimer();
      } else {
        timeoutRef.current = null;
        if (trailingRef.current) {
          invokeFunc();
        }
      }
    }, delay - (Date.now() - lastCallTimeRef.current));
  }, [delay, invokeFunc]);

  const debounced = useCallback(
    (...args: Parameters<T>) => {
      lastArgsRef.current = args;
      lastCallTimeRef.current = Date.now();

      if (!timeoutRef.current) {
        if (leadingRef.current) {
          invokeFunc();
        }
        startTimer();
      } else {
        clearTimeout(timeoutRef.current);
        startTimer();
      }
    },
    [invokeFunc, startTimer]
  );

  const cancel = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    lastArgsRef.current = null;
  }, []);

  const flush = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    return invokeFunc();
  }, [invokeFunc]);

  return { debounced, cancel, flush };
}

export function useThrottle<T extends (...args: any[]) => any>(
  callback: T,
  limit: number
): {
  throttled: (...args: Parameters<T>) => void;
  cancel: () => void;
} {
  const inThrottleRef = useRef(false);
  const lastArgsRef = useRef<Parameters<T> | null>(null);
  const callbackRef = useRef<T>(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const invokeFunc = useCallback(() => {
    if (lastArgsRef.current) {
      const result = callbackRef.current(...lastArgsRef.current);
      lastArgsRef.current = null;
      return result;
    }
  }, []);

  const throttled = useCallback(
    (...args: Parameters<T>) => {
      lastArgsRef.current = args;

      if (!inThrottleRef.current) {
        invokeFunc();
        inThrottleRef.current = true;

        setTimeout(() => {
          inThrottleRef.current = false;
          if (lastArgsRef.current) {
            invokeFunc();
          }
        }, limit);
      }
    },
    [limit, invokeFunc]
  );

  const cancel = useCallback(() => {
    lastArgsRef.current = null;
  }, []);

  return { throttled, cancel };
}
