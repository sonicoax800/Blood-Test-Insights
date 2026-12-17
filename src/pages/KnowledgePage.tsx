import { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ARTICLES, getArticle } from '../clinical/knowledge';
import { SOURCES, SOURCE_KIND_LABELS, type SourceKind } from '../clinical/sources';
import { REFERENCE_META } from '../clinical/referenceTable';
import { EMERGENCY_COPY } from '../clinical/copy';
import { SourceLabels } from '../components/SourceLabel';
import { NotFoundPage } from './NotFoundPage';

export function KnowledgeIndexPage() {
  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">Knowledge centre</h1>
      <p>Short, source-backed explanations. They are general information, not advice about your own results.</p>
      <ul className="space-y-3">
        {ARTICLES.map((a) => (
          <li key={a.slug} className="panel">
            <h2 className="text-lg font-semibold">
              <Link to={`/knowledge/${a.slug}`} className="link">
                {a.title}
              </Link>
            </h2>
            <p>{a.summary}</p>
          </li>
        ))}
        <li className="panel">
          <h2 className="text-lg font-semibold">
            <Link to="/knowledge/sources" className="link">
              Sources and bibliography
            </Link>
          </h2>
          <p>Every organisation and document the thresholds come from, with review status.</p>
        </li>
      </ul>
      <p className="panel border-l-4 border-l-slate-600">{EMERGENCY_COPY}</p>
    </div>
  );
}

export function KnowledgeArticlePage() {
  const { slug = '' } = useParams();
  if (slug === 'sources') return <SourcesPage />;
  const article = getArticle(slug);
  if (!article) return <NotFoundPage />;
  return (
    <article className="max-w-3xl space-y-4">
      <p>
        <Link to="/knowledge" className="link">
          ← Knowledge centre
        </Link>
      </p>
      <h1 className="text-2xl font-semibold">{article.title}</h1>
      {article.sections.map((s, i) => (
        <section key={i} className="space-y-2">
          {s.heading && <h2 className="text-xl font-semibold">{s.heading}</h2>}
          {s.paragraphs.map((p, j) => (
            <p key={j}>{p}</p>
          ))}
          {s.sourceIds && <SourceLabels ids={s.sourceIds} />}
        </section>
      ))}
      <p className="text-sm text-slate-700">
        Content status: {REFERENCE_META.reviewStatus.toLowerCase()}. Sources listed {REFERENCE_META.sourcesListedOn}.
      </p>
    </article>
  );
}

export function SourcesPage() {
  const [params] = useSearchParams();
  const focus = params.get('focus');

  useEffect(() => {
    if (!focus) return;
    const el = document.getElementById(`source-${focus}`);
    if (el) {
      el.scrollIntoView?.({ block: 'center' });
      el.focus();
    }
  }, [focus]);

  const kinds = Object.keys(SOURCE_KIND_LABELS) as SourceKind[];
  return (
    <div className="max-w-3xl space-y-4">
      <p>
        <Link to="/knowledge" className="link">
          ← Knowledge centre
        </Link>
      </p>
      <h1 className="text-2xl font-semibold">Sources and bibliography</h1>
      <div className="panel">
        <p>
          <strong>Review status:</strong> {REFERENCE_META.reviewStatus}. Last clinically reviewed:{' '}
          {REFERENCE_META.lastClinicallyReviewed ?? 'not yet reviewed'}. Source list dated {REFERENCE_META.sourcesListedOn}.
        </p>
        <p className="mt-2">
          UK sources (NICE, BSG) are used for UK clinical context, and the Irish HSE for public patient context. WHO and
          ASH are separate international frameworks; where they differ from UK practice, both are shown and the
          difference is explained, not averaged. The HSE page is not a source of a numeric ferritin threshold.
        </p>
        <p className="mt-2">Links open external websites. This app itself makes no network requests.</p>
      </div>
      {kinds.map((kind) => (
        <section key={kind} aria-labelledby={`kind-${kind}`}>
          <h2 id={`kind-${kind}`} className="text-xl font-semibold">
            {SOURCE_KIND_LABELS[kind]}
          </h2>
          <ol className="mt-2 space-y-3">
            {SOURCES.filter((s) => s.kind === kind).map((s) => (
              <li
                key={s.id}
                id={`source-${s.id}`}
                tabIndex={-1}
                className={`panel focus:outline focus:outline-2 focus:outline-navy ${focus === s.id ? 'ring-2 ring-navy' : ''}`}
              >
                <p className="font-semibold">
                  {s.organisation}. {s.title}
                </p>
                <p className="text-sm text-slate-700">Version / date: {s.versionOrDate}</p>
                <p className="mt-1">{s.usage}</p>
                <p className="mt-1 break-all">
                  <a href={s.url} className="link" target="_blank" rel="noopener noreferrer">
                    {s.url}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </p>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
