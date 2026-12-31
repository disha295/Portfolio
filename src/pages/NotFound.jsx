import { Link } from "react-router-dom";

const NotFound = () => (
  <section className="gutter flex min-h-[70vh] flex-col items-start justify-center py-24">
    <h1 className="text-big">Page not found</h1>
    <p className="mt-3 text-stone">That page doesn&rsquo;t exist, or it has moved.</p>
    <Link to="/" className="tl mt-6">Go to the homepage</Link>
  </section>
);

export default NotFound;
