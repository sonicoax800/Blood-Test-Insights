import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="max-w-2xl space-y-3">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p>That page does not exist. Your saved data is not affected.</p>
      <ul className="ml-5 list-disc">
        <li>
          <Link to="/" className="link">
            Go to the dashboard
          </Link>
        </li>
        <li>
          <Link to="/results" className="link">
            Add or view results
          </Link>
        </li>
        <li>
          <Link to="/knowledge" className="link">
            Knowledge centre
          </Link>
        </li>
      </ul>
    </div>
  );
}
