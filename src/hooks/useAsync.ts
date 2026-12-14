import { useEffect, useRef, useState } from 'react';

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

/** Shallow, order-sensitive compare of two dependency arrays. */
function depsEqual(a: unknown[], b: unknown[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (!Object.is(a[i], b[i])) return false;
  }
  return true;
}

/**
 * Runs an async function once on mount and tracks { data, loading, error }.
 * Each data region (catalog, schedule, recent) gets its own instance so it
 * can show its own spinner or error message.
 *
 * `deps` lets callers re-run the fetch when inputs change.
 */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    loading: true,
    error: null,
  });

  // Reset to the loading state synchronously when deps change, so the previous
  // run's data (or empty state) never paints for one frame before the effect
  // below re-runs. Guarded against re-render loops by the state check.
  const depsRef = useRef<unknown[] | null>(null);
  if (depsRef.current === null || !depsEqual(depsRef.current, deps)) {
    depsRef.current = deps;
    if (!state.loading || state.data !== null || state.error !== null) {
      setState({ data: null, loading: true, error: null });
    }
  }

  useEffect(() => {
    let active = true;
    fn()
      .then((data) => {
        if (active) setState({ data, loading: false, error: null });
      })
      .catch((err: unknown) => {
        if (active) {
          const message = err instanceof Error ? err.message : 'Сталася невідома помилка.';
          setState({ data: null, loading: false, error: message });
        }
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}
