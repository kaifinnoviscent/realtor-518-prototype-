import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../ConfirmDialog';
import { usePrototype } from '../../state/PrototypeContext';
import type { MarketArticle } from '../../types/domain';

const CATEGORIES: MarketArticle['category'][] = ['Market Brief', 'Buyer Guide', 'Seller Advisory', 'Architecture'];

const PHOTOS = [
  { src: '/images/web/neighborhood-street.jpg', label: 'Neighbourhood street' },
  { src: '/images/web/prop-modern-exterior.jpg', label: 'Modern house exterior' },
  { src: '/images/web/prop-colonial-exterior.jpg', label: 'Colonial house exterior' },
  { src: '/images/web/prop-townhome-exterior.jpg', label: 'Townhomes' },
  { src: '/images/web/prop-kitchen-interior.jpg', label: 'Kitchen' },
  { src: '/images/web/prop-living-interior.jpg', label: 'Living room' },
  { src: '/images/web/brokerage-studio.jpg', label: 'Office studio' },
];

interface Draft {
  id: string | null;
  title: string;
  category: MarketArticle['category'];
  excerpt: string;
  image: string;
  sections: { key: number; heading: string; body: string }[];
}

let sectionKey = 0;
const newSection = (heading = '', body = '') => ({ key: ++sectionKey, heading, body });

const toDraft = (article?: MarketArticle): Draft => ({
  id: article?.id ?? null,
  title: article?.title ?? '',
  category: article?.category ?? 'Market Brief',
  excerpt: article?.excerpt ?? '',
  image: article?.image ?? PHOTOS[0].src,
  sections: article ? article.sections.map((s) => newSection(s.heading, s.body)) : [newSection()],
});

function uniqueSlug(title: string, existing: string[]): string {
  const base =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'article';
  let slug = base;
  for (let n = 2; existing.includes(slug); n += 1) slug = `${base}-${n}`;
  return slug;
}

export function ArticleManager() {
  const { articles, saveArticle, deleteArticle } = usePrototype();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const edit = (article?: MarketArticle) => {
    setDraft(toDraft(article));
    setError('');
    window.requestAnimationFrame(() => document.getElementById('article-title')?.focus());
  };

  const update = (changes: Partial<Draft>) => {
    setDraft((d) => (d ? { ...d, ...changes } : d));
    setError('');
  };

  const save = (published: boolean) => {
    if (!draft) return;
    const fail = (message: string, fieldId: string) => {
      setError(message);
      document.getElementById(fieldId)?.focus();
    };
    if (!draft.title.trim()) return fail('Give the article a title.', 'article-title');
    if (!draft.excerpt.trim()) return fail('Write a short summary.', 'article-excerpt');
    const sections = draft.sections.filter((s) => s.heading.trim() || s.body.trim());
    if (sections.length === 0) return fail('Add at least one section with a heading and text.', `section-heading-${draft.sections[0].key}`);
    const incomplete = sections.find((s) => !s.heading.trim() || !s.body.trim());
    if (incomplete) {
      return fail(
        'Each section needs both a heading and text.',
        `section-${incomplete.heading.trim() ? 'body' : 'heading'}-${incomplete.key}`
      );
    }

    const existing = articles.find((a) => a.id === draft.id);
    const words = sections.reduce((n, s) => n + s.body.trim().split(/\s+/).length, 0);
    saveArticle({
      id: existing?.id ?? `art-${Date.now()}`,
      slug: existing?.slug ?? uniqueSlug(draft.title, articles.map((a) => a.slug)),
      title: draft.title.trim(),
      category: draft.category,
      excerpt: draft.excerpt.trim(),
      image: draft.image,
      sections: sections.map((s) => ({ heading: s.heading.trim(), body: s.body.trim() })),
      readTime: `${Math.max(1, Math.round(words / 200))} min read`,
      publishedAt:
        existing?.publishedAt ?? new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      published,
    });
    setDraft(null);
  };

  const toDelete = articles.find((a) => a.id === deleteId);
  const photoOptions = draft && !PHOTOS.some((p) => p.src === draft.image) ? [{ src: draft.image, label: 'Current photo' }, ...PHOTOS] : PHOTOS;

  return (
    <div className="grid-2" style={{ alignItems: 'start' }}>
      <div className="surface-card" style={{ padding: '1.5rem', display: 'grid', gap: '0.75rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
          <h2 style={{ fontSize: '1.4rem' }}>Articles ({articles.length})</h2>
          <button type="button" className="btn btn--primary btn--sm" onClick={() => edit()}>
            <Plus size={14} aria-hidden="true" />
            <span>Write new article</span>
          </button>
        </div>
        {articles.length === 0 && (
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>No articles yet.</p>
        )}
        {articles.map((article) => (
          <div
            key={article.id}
            style={{ padding: '0.85rem', border: '1px solid var(--color-border-subtle)', borderRadius: 'var(--radius-sm)', display: 'grid', gap: '0.45rem' }}
          >
            <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{article.title}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
              <span className={article.published === false ? 'badge badge--stone' : 'badge badge--success'}>
                {article.published === false ? 'Draft' : 'Published'}
              </span>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{article.category}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              <button type="button" className="btn btn--secondary btn--sm" aria-label={`Edit article: ${article.title}`} onClick={() => edit(article)}>
                Edit
              </button>
              {article.published !== false && (
                <Link to={`/insights#${article.slug}`} className="btn btn--ghost btn--sm" aria-label={`View article: ${article.title}`}>
                  View
                </Link>
              )}
              <button type="button" className="btn btn--ghost btn--sm" aria-label={`Delete article: ${article.title}`} onClick={() => setDeleteId(article.id)}>
                <Trash2 size={14} aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {draft ? (
        <form
          className="surface-card form-stack"
          style={{ padding: '1.5rem' }}
          noValidate
          // Publishing is only ever an explicit button press, never the Enter key.
          onSubmit={(e: React.FormEvent) => e.preventDefault()}
        >
          <h2 style={{ fontSize: '1.4rem' }}>{draft.id ? 'Edit article' : 'New article'}</h2>
          {error && (
            <div className="alert alert--warning" role="alert">
              <span>{error}</span>
            </div>
          )}
          <div className="field">
            <label className="field__label" htmlFor="article-title">Article title</label>
            <input id="article-title" type="text" className="field__input" value={draft.title} onChange={(e) => update({ title: e.target.value })} />
          </div>
          <div className="form-row form-row--2">
            <div className="field">
              <label className="field__label" htmlFor="article-category">Article type</label>
              <select
                id="article-category"
                className="field__select"
                value={draft.category}
                onChange={(e) => update({ category: e.target.value as MarketArticle['category'] })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field__label" htmlFor="article-image">Cover photo</label>
              <select id="article-image" className="field__select" value={draft.image} onChange={(e) => update({ image: e.target.value })}>
                {photoOptions.map((p) => (
                  <option key={p.src} value={p.src}>{p.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="article-excerpt">Short summary</label>
            <textarea id="article-excerpt" className="field__textarea" style={{ minHeight: '76px' }} value={draft.excerpt} onChange={(e) => update({ excerpt: e.target.value })} />
          </div>

          {draft.sections.map((section, index) => (
            <fieldset key={section.key} style={{ border: '1px solid var(--color-border-subtle)', borderRadius: 'var(--radius-sm)', padding: '0.85rem', display: 'grid', gap: '0.65rem', minWidth: 0 }}>
              <legend style={{ fontSize: 'var(--text-xs)', fontWeight: 700, padding: '0 0.35rem' }}>Section {index + 1}</legend>
              <div className="field">
                <label className="field__label" htmlFor={`section-heading-${section.key}`}>Section heading</label>
                <input
                  id={`section-heading-${section.key}`}
                  type="text"
                  className="field__input"
                  value={section.heading}
                  onChange={(e) => update({ sections: draft.sections.map((s) => (s.key === section.key ? { ...s, heading: e.target.value } : s)) })}
                />
              </div>
              <div className="field">
                <label className="field__label" htmlFor={`section-body-${section.key}`}>Section text</label>
                <textarea
                  id={`section-body-${section.key}`}
                  className="field__textarea"
                  value={section.body}
                  onChange={(e) => update({ sections: draft.sections.map((s) => (s.key === section.key ? { ...s, body: e.target.value } : s)) })}
                />
              </div>
              {draft.sections.length > 1 && (
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  style={{ justifySelf: 'start' }}
                  onClick={() => update({ sections: draft.sections.filter((s) => s.key !== section.key) })}
                >
                  Remove section {index + 1}
                </button>
              )}
            </fieldset>
          ))}
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            style={{ justifySelf: 'start' }}
            onClick={() => update({ sections: [...draft.sections, newSection()] })}
          >
            Add another section
          </button>

          <div className="form-actions">
            <button type="button" className="btn btn--primary" onClick={() => save(true)}>Publish article</button>
            <button type="button" className="btn btn--secondary" onClick={() => save(false)}>Save as draft</button>
            <button type="button" className="btn btn--ghost" onClick={() => setDraft(null)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="empty-state">
          <p>Choose “Edit” on an article, or write a new one. Published articles appear on the homepage and Market Insights page.</p>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this article?"
        description={`“${toDelete?.title ?? ''}” will be removed from the website. This cannot be undone.`}
        confirmLabel="Delete article"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteArticle(deleteId);
          if (draft?.id === deleteId) setDraft(null);
          setDeleteId(null);
        }}
      />
    </div>
  );
}
