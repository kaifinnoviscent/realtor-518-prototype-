import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { usePrototype, type ToastMessage } from '../state/PrototypeContext';

/**
 * Plain confirmations disappear after a short delay. Toasts with an action (e.g. Undo) are
 * never removed on a timer (WCAG 2.2.1): they stay until dismissed, used or replaced by newer
 * toasts (at most three are shown), so keyboard users can always reach the action.
 */
const TOAST_DURATION_MS = 4200;

function ToastItem({ toast, onDismiss }: { toast: ToastMessage; onDismiss: (id: string) => void }) {
  const [paused, setPaused] = useState(false);
  const remaining = useRef(TOAST_DURATION_MS);
  const persistent = Boolean(toast.action);

  // WCAG 2.2.1: the countdown pauses while the pointer is over the toast or focus is inside it,
  // so keyboard and screen-reader users can reach the action before it disappears.
  useEffect(() => {
    if (paused || persistent) return undefined;
    const startedAt = Date.now();
    const timer = window.setTimeout(() => onDismiss(toast.id), remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current = Math.max(1500, remaining.current - (Date.now() - startedAt));
    };
  }, [paused, persistent, onDismiss, toast.id]);

  return (
    <div
      className="toast"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false);
      }}
    >
      <span>{toast.text}</span>
      <div className="toast__actions">
        {toast.action && (
          <button
            type="button"
            className="toast__action"
            onClick={() => {
              toast.action?.onAction();
              onDismiss(toast.id);
            }}
          >
            {toast.action.label}
          </button>
        )}
        <button
          type="button"
          className="toast__close"
          aria-label="Dismiss notification"
          onClick={() => onDismiss(toast.id)}
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/** Shared, polite live region for prototype notifications (public site and admin console). */
export function ToastViewport({ label = 'Notifications' }: { label?: string }) {
  const { toasts, dismissToast } = usePrototype();

  return (
    <div className="toast-viewport" role="region" aria-label={label} aria-live="polite">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={dismissToast} />
      ))}
    </div>
  );
}
