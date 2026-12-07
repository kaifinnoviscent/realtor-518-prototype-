import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePrototype } from '../../state/PrototypeContext';
import type { PageContent } from '../../types/domain';

type PageKey = keyof PageContent;

const PAGES: {
  key: PageKey;
  name: string;
  path: string;
  fields: { key: string; label: string; long?: boolean }[];
}[] = [
  {
    key: 'about',
    name: 'About page',
    path: '/about',
    fields: [
      { key: 'storyHeading', label: 'Story heading' },
      { key: 'storyFirst', label: 'First paragraph', long: true },
      { key: 'storySecond', label: 'Second paragraph', long: true },
    ],
  },
  {
    key: 'resources',
    name: 'Resources page',
    path: '/resources',
    fields: [
      { key: 'title', label: 'Page heading' },
      { key: 'intro', label: 'Introduction', long: true },
    ],
  },
  {
    key: 'insights',
    name: 'Market Insights page',
    path: '/insights',
    fields: [
      { key: 'title', label: 'Page heading' },
      { key: 'intro', label: 'Introduction', long: true },
    ],
  },
  {
    key: 'contact',
    name: 'Contact page',
    path: '/contact',
    fields: [
      { key: 'title', label: 'Page heading' },
      { key: 'intro', label: 'Introduction', long: true },
      { key: 'hours', label: 'Office hours' },
    ],
  },
];

export function PageTextEditor() {
  const { pageContent, updatePageContent } = usePrototype();
  const [pageKey, setPageKey] = useState<PageKey>('about');
  const [draft, setDraft] = useState(pageContent);
  const [error, setError] = useState('');

  // Follow published changes (publish, demo reset) without wiping unsaved edits to other pages.
  const published = useRef(pageContent);
  useEffect(() => {
    const previous = published.current;
    published.current = pageContent;
    setDraft((current) => {
      const next = { ...current };
      (Object.keys(pageContent) as PageKey[]).forEach((key) => {
        if (pageContent[key] !== previous[key]) Object.assign(next, { [key]: pageContent[key] });
      });
      return next;
    });
  }, [pageContent]);

  const page = PAGES.find((p) => p.key === pageKey) ?? PAGES[0];
  const values = draft[page.key] as Record<string, string>;
  const dirty = JSON.stringify(draft[page.key]) !== JSON.stringify(pageContent[page.key]);

  const setField = (field: string, value: string) => {
    setDraft((d) => ({ ...d, [page.key]: { ...d[page.key], [field]: value } }));
    setError('');
  };

  const publish = (e: React.FormEvent) => {
    e.preventDefault();
    const empty = page.fields.find((f) => !values[f.key].trim());
    if (empty) {
      setError(`“${empty.label}” cannot be empty.`);
      document.getElementById(`page-${empty.key}`)?.focus();
      return;
    }
    // Publish only the page on screen, so unfinished edits to other pages stay private.
    updatePageContent({ ...pageContent, [page.key]: draft[page.key] });
  };

  return (
    <div className="surface-card" style={{ padding: '1.5rem', maxWidth: '46rem' }}>
      <div className="field" style={{ marginBottom: '1rem' }}>
        <label className="field__label" htmlFor="page-picker">
          Which page do you want to edit?
        </label>
        <select
          id="page-picker"
          className="field__select"
          value={pageKey}
          onChange={(e) => {
            setPageKey(e.target.value as PageKey);
            setError('');
          }}
        >
          {PAGES.map((p) => (
            <option key={p.key} value={p.key}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <form className="form-stack" onSubmit={publish} noValidate>
        {error && (
          <div className="alert alert--warning" role="alert">
            <span>{error}</span>
          </div>
        )}
        {page.fields.map((field) => (
          <div key={`${page.key}-${field.key}`} className="field">
            <label className="field__label" htmlFor={`page-${field.key}`}>
              {field.label}
            </label>
            {field.long ? (
              <textarea
                id={`page-${field.key}`}
                className="field__textarea"
                value={values[field.key]}
                onChange={(e) => setField(field.key, e.target.value)}
              />
            ) : (
              <input
                id={`page-${field.key}`}
                type="text"
                className="field__input"
                value={values[field.key]}
                onChange={(e) => setField(field.key, e.target.value)}
              />
            )}
          </div>
        ))}
        <div className="form-actions">
          <button type="submit" className="btn btn--primary" disabled={!dirty}>
            Publish page text
          </button>
          {dirty && (
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                setDraft((d) => ({ ...d, [page.key]: pageContent[page.key] }));
                setError('');
              }}
            >
              Discard page edits
            </button>
          )}
          <Link to={page.path} className="btn btn--secondary">
            View page
          </Link>
        </div>
      </form>
    </div>
  );
}
