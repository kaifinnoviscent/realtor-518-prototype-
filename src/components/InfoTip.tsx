import React, { useEffect, useId, useRef, useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface InfoTipProps {
  /** Short topic, e.g. "lead stages". Read out as "Help: lead stages". */
  topic: string;
  children: React.ReactNode;
}

const MAX_WIDTH = 288;
const GAP = 8;

/**
 * A "?" button that explains the thing next to it. Opens on click or tap (so it works on touch
 * screens), and the native popover gives Escape and click-outside dismissal.
 */
export function InfoTip({ topic, children }: InfoTipProps) {
  const id = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  /** Place the panel next to the button, inside the viewport. Runs before it is shown. */
  const place = () => {
    const button = buttonRef.current;
    const panel = panelRef.current;
    if (!button || !panel) return;
    const rect = button.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight;
    const width = Math.min(MAX_WIDTH, viewportWidth - GAP * 2);
    const left = Math.min(Math.max(GAP, rect.left + rect.width / 2 - width / 2), viewportWidth - width - GAP);
    const openUp = rect.bottom > viewportHeight * 0.6;
    panel.style.width = `${width}px`;
    panel.style.left = `${left}px`;
    panel.style.top = openUp ? 'auto' : `${rect.bottom + GAP}px`;
    panel.style.bottom = openUp ? `${viewportHeight - rect.top + GAP}px` : 'auto';
    panel.style.maxHeight = `${(openUp ? rect.top : viewportHeight - rect.bottom) - GAP * 2}px`;
  };

  // The panel is fixed-positioned: close it rather than let it drift when the page moves.
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e.target instanceof Node && panelRef.current?.contains(e.target)) return;
      panelRef.current?.hidePopover();
    };
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  return (
    <span className="infotip">
      <button
        ref={buttonRef}
        type="button"
        className="infotip__btn"
        popoverTarget={id}
        aria-label={`Help: ${topic}`}
      >
        <HelpCircle size={16} aria-hidden="true" />
      </button>
      <div
        ref={panelRef}
        id={id}
        popover="auto"
        className="infotip__panel"
        onBeforeToggle={(e) => {
          if ((e as unknown as { newState: string }).newState === 'open') place();
        }}
        onToggle={(e) => setOpen((e as unknown as { newState: string }).newState === 'open')}
      >
        {children}
      </div>
    </span>
  );
}
