import { Link } from 'react-router-dom';
import { getSource } from '../clinical/sources';

/** Source chips linking to the bibliography entry. */
export function SourceLabels({ ids }: { ids: readonly string[] }) {
  if (ids.length === 0) return null;
  return (
    <p className="mt-1 text-sm text-slate-700">
      <span className="font-medium">Sources: </span>
      {ids.map((id, i) => {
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
      })}
    </p>
  );
}
