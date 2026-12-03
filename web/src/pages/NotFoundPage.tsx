import { Link } from "react-router-dom";
import { PublicLayout } from "../components/PublicLayout";
import { Seo } from "../lib/seo";

export default function NotFoundPage() {
  return (
    <PublicLayout>
      <Seo title="Page not found" description="The page you requested could not be found." noindex />
      <section className="mx-auto max-w-3xl px-5 py-20 text-center">
        <p className="text-sm font-semibold text-violet">404</p>
        <h1 className="mt-3 text-4xl font-extrabold">Page not found</h1>
        <p className="mt-4 text-lg text-muted">The page you’re looking for doesn’t exist or has moved.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/welcome" className="rounded-xl bg-violet px-5 py-3 font-semibold text-white hover:bg-violet-d">Go to homepage</Link>
          <Link to="/contact" className="rounded-xl border border-line bg-white px-5 py-3 font-semibold hover:bg-violet-s">Contact us</Link>
        </div>
      </section>
    </PublicLayout>
  );
}
