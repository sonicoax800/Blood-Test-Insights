import { Link } from 'react-router-dom';
import { getSource } from '../clinical/sources';

/** Source chips linking to the bibliography entry. */
export function SourceLabels({ ids, bare = false }: { ids: readonly string[]; bare?: boolean }) {
  if (ids.length === 0) return null;
  const links = ids.map((id, i) => {
    const s = getSource(id);
    return (
      <span key={id}>
        {i > 0 && ', '}
        <Link to={`/knowledge/sources?focus=${encodeURIComponent(id)}`} className="link">
          {s.organisation}
          <span className="sr-only"> – {s.title}</span>
        </Link>
      </span>
    );
  });
  if (bare) return <>{links}</>;
  return (
    <p className="mt-1 text-sm text-slate-700">
      <span className="font-medium">Sources: </span>
      {links}
    </p>
  );
}
