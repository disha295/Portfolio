const links = [
  ["Email", "mailto:dishetiya@gmail.com"],
  ["LinkedIn", "https://www.linkedin.com/in/dishetiya"],
  ["GitHub", "https://github.com/disha295"],
  ["Resume", "/doc/DishaShetiya-Resume.pdf"],
];

const Footer = () => (
  <footer className="flex flex-wrap items-center justify-between gap-x-6 border-t border-line px-5 py-3 text-sm sm:px-8 lg:px-12">
    <p className="py-2 text-stone">Disha Shetiya, Chicago</p>
    <div className="flex gap-x-5">
      {links.map(([label, href]) => (
        <a key={label} href={href} target={href.startsWith("mailto") ? undefined : "_blank"} rel="noreferrer" className="flex min-h-[44px] min-w-[44px] items-center underline-offset-4 hover:underline">
          {label}
        </a>
      ))}
    </div>
  </footer>
);

export default Footer;
