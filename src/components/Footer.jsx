const Footer = () => (
  <footer className="bg-ink px-5 py-12 text-paper sm:px-8 lg:px-12">
    <p className="font-slab text-2xl font-extrabold">Disha Shetiya</p>
    <div className="mt-4 flex flex-wrap gap-x-6 text-sm font-semibold">
      {[
        ["Email", "mailto:dishetiya@gmail.com"],
        ["LinkedIn", "https://www.linkedin.com/in/dishetiya"],
        ["GitHub", "https://github.com/disha295"],
        ["Resume", "/doc/DishaShetiya-Resume.pdf"],
      ].map(([label, href]) => (
        <a key={label} href={href} target={href.startsWith("mailto") ? undefined : "_blank"} rel="noreferrer" className="flex min-h-[44px] items-center underline-offset-4 hover:underline">
          {label}
        </a>
      ))}
    </div>
  </footer>
);

export default Footer;
