import {
  createContext,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import ShowDetailsModal from '../components/ShowDetailsModal';

export interface ShowDetailsContextValue {
  openShow: (id: number) => void;
  closeShow: () => void;
}

// eslint-disable-next-line react-refresh/only-export-components
export const ShowDetailsContext = createContext<ShowDetailsContextValue | null>(null);

/**
 * Holds which show's details modal is open and renders the modal once, so any
 * card (catalog, search, sidebar lists) can open it via openShow(id). The modal
 * is only mounted while a show is open; closing unmounts it, which resets its
 * internal state (loading/error/retry) for the next open.
 */
export function ShowDetailsProvider({ children }: { children: ReactNode }) {
  const [openId, setOpenId] = useState<number | null>(null);

  const openShow = useCallback((id: number) => setOpenId(id), []);
  const closeShow = useCallback(() => setOpenId(null), []);

  // Stable value: cards consuming only openShow never re-render when openId changes.
  const value = useMemo<ShowDetailsContextValue>(
    () => ({ openShow, closeShow }),
    [openShow, closeShow],
  );

  return (
    <ShowDetailsContext.Provider value={value}>
      {children}
      {openId !== null && (
        // key forces a remount when the open show changes, so the modal's
        // mount-only effects (scroll lock, focus capture) and retry state reset.
        <ShowDetailsModal key={openId} id={openId} onClose={closeShow} />
      )}
    </ShowDetailsContext.Provider>
  );
}
