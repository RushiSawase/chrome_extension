import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4 text-center dark:bg-slate-950">
      <section className="max-w-md">
        <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">404</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">Page not found</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">The page you requested is not available.</p>
        <Link to="/" className="button-primary mt-6">
          Back to dashboard
        </Link>
      </section>
    </main>
  );
}
