import React, { useEffect, useState } from 'react';
import { ChevronDown, Lightbulb } from 'lucide-react';
import { onDemoReset } from '../utils/demoReset';

interface PageHelpProps {
  /** Stable key used to remember whether this viewer closed the panel. */
  id: string;
  title?: string;
  children: React.ReactNode;
  /** Short list of what can be done on the screen. */
  actions?: string[];
}

const storageKey = (id: string) => `518-help-closed:${id}`;

function wasClosed(id: string): boolean {
  try {
    return window.localStorage.getItem(storageKey(id)) === '1';
  } catch {
    return false;
  }
}

/** Plain-language "what am I looking at?" panel. Open by default; closing it is remembered. */
export function PageHelp({ id, title = 'What is this page?', children, actions }: PageHelpProps) {
  const [open, setOpen] = useState(() => !wasClosed(id));
  useEffect(() => onDemoReset(() => setOpen(true)), []);

  return (
    <details
      className="page-help"
      open={open}
      onToggle={(e) => {
        const next = e.currentTarget.open;
        setOpen(next);
        try {
          if (next) window.localStorage.removeItem(storageKey(id));
          else window.localStorage.setItem(storageKey(id), '1');
        } catch {
          // Private windows may block storage; the panel still works.
        }
      }}
    >
      <summary className="page-help__summary">
        <Lightbulb size={16} aria-hidden="true" />
        <span>{title}</span>
        <ChevronDown size={16} className="page-help__chevron" aria-hidden="true" />
      </summary>
      <div className="page-help__body">
        <p>{children}</p>
        {actions && actions.length > 0 && (
          <ul>
            {actions.map((action) => (
              <li key={action}>{action}</li>
            ))}
          </ul>
        )}
      </div>
    </details>
  );
}
