import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <section className="card p-8 sm:p-12 text-center max-w-2xl mx-auto">
      <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Error 404</p>
      <h1 className="font-heading text-4xl text-slateNight mt-3">Page not found</h1>
      <p className="text-slate-600 mt-3">
        The page you are looking for does not exist or may have been moved.
      </p>
      <div className="mt-6">
        <Link className="btn-primary" to="/">
          Back to Home
        </Link>
      </div>
    </section>
  );
};

export default NotFoundPage;
