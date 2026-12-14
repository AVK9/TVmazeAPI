import { useContext } from 'react';
import { ShowDetailsContext } from '../context/ShowDetailsContext';
import type { ShowDetailsContextValue } from '../context/ShowDetailsContext';

/** Open/close the show-details modal. Must be used inside <ShowDetailsProvider>. */
export function useShowDetails(): ShowDetailsContextValue {
  const ctx = useContext(ShowDetailsContext);
  if (!ctx) {
    throw new Error('useShowDetails must be used within a ShowDetailsProvider');
  }
  return ctx;
}
