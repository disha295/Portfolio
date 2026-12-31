import { Link } from "react-router-dom";

const NotFound = () => (
  <section className="gutter flex min-h-[70vh] flex-col items-start justify-center py-24">
    <h1 className="max-w-[20ch] text-big text-stone">
      I couldn&rsquo;t find <span className="text-ink">that page</span>. It doesn&rsquo;t exist, or it has moved.
    </h1>
    <Link to="/" className="tl mt-8">Go to the homepage</Link>
  </section>
);

export default NotFound;
