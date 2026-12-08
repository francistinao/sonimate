import { Link } from 'react-router';

export function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center p-8 text-center">
      <div>
        <h1 className="m-0 font-semibold text-[28px]">Page not found</h1>
        <p className="text-ink-soft">
          <Link to="/" className="text-accent">
            Back to Sonimate
          </Link>
        </p>
      </div>
    </main>
  );
}

export default NotFound;
