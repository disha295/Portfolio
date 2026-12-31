const links = [
  ["LinkedIn", "https://www.linkedin.com/in/dishetiya"],
  ["github.com/disha295", "https://github.com/disha295"],
  ["brilliantbuilder.io", "https://brilliantbuilder.io"],
  ["angstromdesignbuild.com", "https://www.angstromdesignbuild.com"],
  ["Resume", "/doc/DishaShetiya-Resume.pdf"],
];

const Footer = () => (
  <footer className="gutter pb-12 pt-24 lg:pt-36">
    <p className="text-big">
      Write to me at
      <br />
      <a href="mailto:dishetiya@gmail.com" className="name [overflow-wrap:anywhere]">
        dishetiya
        <wbr />
        <span className="whitespace-nowrap">@gmail.com</span>
      </a>
    </p>
    <div className="mt-10 flex flex-wrap gap-x-8 gap-y-2">
      {links.map(([label, href]) => (
        <a key={label} href={href} target="_blank" rel="noreferrer" className="tl">{label}</a>
      ))}
    </div>
  </footer>
);

export default Footer;
