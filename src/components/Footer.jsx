const links = [
  ["dishetiya@gmail.com", "mailto:dishetiya@gmail.com"],
  ["LinkedIn", "https://www.linkedin.com/in/dishetiya"],
  ["github.com/disha295", "https://github.com/disha295"],
  ["brilliantbuilder.io", "https://brilliantbuilder.io"],
  ["angstromdesignbuild.com", "https://www.angstromdesignbuild.com"],
  ["Resume", "/doc/DishaShetiya-Resume.pdf"],
];

const Footer = () => (
  <footer className="gutter relative z-[1] flex flex-wrap gap-x-8 gap-y-1 pb-10 pt-16">
    {links.map(([label, href]) => (
      <a key={label} href={href} className="tl" {...(href.startsWith("mailto") ? {} : { target: "_blank", rel: "noreferrer" })}>{label}</a>
    ))}
  </footer>
);

export default Footer;
