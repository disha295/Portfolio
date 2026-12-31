const BrowserFrame = ({ src, alt, url, className = "" }) => (
  <figure className={`overflow-hidden rounded-xl border border-line bg-white ${className}`}>
    <figcaption className="flex h-9 items-center gap-1.5 border-b border-line bg-paper px-3 font-mono text-xs text-stone">
      <span aria-hidden="true" className="mr-2 flex gap-1.5">
        {[0, 1, 2].map((i) => <span key={i} className="h-2.5 w-2.5 rounded-full bg-line" />)}
      </span>
      <span className="min-w-0 truncate">{url}</span>
    </figcaption>
    <img src={src} alt={alt} width="1600" height="1000" loading="lazy" className="block h-auto w-full" />
  </figure>
);

export default BrowserFrame;
