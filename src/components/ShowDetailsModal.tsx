import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { getShowDetailsBundle } from '../api/tvmaze';
import { useAsync } from '../hooks/useAsync';
import Loader from './Loader';
import ErrorMessage from './ErrorMessage';
import ShowDetailsContent from './ShowDetailsContent';

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

export default function ShowDetailsModal({
  id,
  onClose,
}: {
  id: number;
  onClose: () => void;
}) {
  const [retryKey, setRetryKey] = useState(0);
  const { data, loading, error } = useAsync(
    () => getShowDetailsBundle(id),
    [id, retryKey],
  );

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  // Capture the originating element and move focus into the dialog on mount;
  // lock body scroll; restore both on unmount. Runs once (modal remounts per
  // open, so there is no stale id to track here).
  useEffect(() => {
    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    (closeButtonRef.current ?? dialogRef.current)?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
      restoreFocusRef.current?.focus();
    };
  }, []);

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== 'Tab') return;

    // Focus trap: query focusable elements now (the set changes when cast expands).
    const root = dialogRef.current;
    if (!root) return;
    const focusables = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => el.offsetParent !== null || el === document.activeElement,
    );
    if (focusables.length === 0) {
      e.preventDefault();
      root.focus();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === root)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50">
      {/* Static dim layer. It must NOT be the scroll container: when the
          translucent dim scrolled, Chromium occasionally failed to repaint a
          horizontal strip during fast scroll, leaving a full-width band where
          the live page showed through at full brightness. A separate, static
          layer is always fully rasterized, so the dim can never seam. */}
      <div className="fixed inset-0 bg-black/60" aria-hidden="true" />

      {/* Non-scrolling centering layer (+ outside-click close). */}
      <div
        className="fixed inset-0 flex items-stretch justify-center sm:items-center sm:p-4"
        onClick={onClose}
      >
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={data ? 'show-details-title' : undefined}
          aria-label={data ? undefined : 'Деталі серіалу'}
          tabIndex={-1}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={handleKeyDown}
          className="relative flex max-h-full w-full flex-col overflow-hidden border border-border bg-surface text-fg outline-none sm:max-w-3xl sm:rounded-2xl"
        >
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Закрити"
            className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-lg text-white transition hover:bg-black/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            ✕
          </button>

          {/* Scrolls INTERNALLY. The panel above is opaque (bg-surface) and
              static, so any tile a fast scroll has not rasterized yet reveals
              the panel's own surface, never the dim page — content can't tear. */}
          <div className="modal-scroll min-h-0 flex-1 overflow-y-auto">
            {loading && (
              <div className="p-10">
                <Loader label="Завантаження деталей…" />
              </div>
            )}

            {error && (
              <div className="flex flex-col items-start gap-3 p-6 pt-14">
                <ErrorMessage message={error} />
                <button
                  type="button"
                  onClick={() => setRetryKey((k) => k + 1)}
                  className="rounded-lg border border-border-strong px-3 py-1.5 text-sm text-fg transition hover:border-accent hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Спробувати ще раз
                </button>
              </div>
            )}

            {data && <ShowDetailsContent bundle={data} />}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
