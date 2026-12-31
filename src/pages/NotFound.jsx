import { Link } from "react-router-dom";

const NotFound = () => (
  <section className="flex min-h-[70vh] flex-col items-start justify-center px-5 sm:px-8 lg:px-12">
    <h1 className="font-slab text-5xl font-extrabold">Nothing detected here.</h1>
    <p className="mt-4 text-stone">This page doesn&rsquo;t exist, or it has moved.</p>
    <Link to="/" className="btn-primary mt-8">Back to the scan</Link>
  </section>
);

export default NotFound;
