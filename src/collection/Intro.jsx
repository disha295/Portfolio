const links = [
  ["Email", "mailto:dishetiya@gmail.com"],
  ["Resume", "/doc/DishaShetiya-Resume.pdf"],
  ["GitHub", "https://github.com/disha295"],
  ["LinkedIn", "https://www.linkedin.com/in/dishetiya"],
];

const Intro = () => (
  <section className="intro gutter">
    <div>
      <h1 className="text-name">Disha Shetiya</h1>
      <p className="role text-stone">AI engineer</p>
      <p className="pitch">
        I&rsquo;m an AI developer and web designer at{" "}
        <a className="inline-link" href="https://www.angstromdesignbuild.com" target="_blank" rel="noreferrer">Angstrom</a> in Chicago. I build RAG and computer
        vision systems, and I design and code the screens people use them through. I have a Master&rsquo;s in Computer Science from the University of Illinois
        Springfield.
      </p>
      <p className="links">
        {links.map(([label, href]) => (
          <a key={label} className="tl" href={href} {...(href.startsWith("mailto") ? {} : { target: "_blank", rel: "noreferrer" })}>{label}</a>
        ))}
      </p>
    </div>
    <img className="portrait" src="/media/disha-1.webp" alt="Disha Shetiya with her dog" width="900" height="1601" fetchPriority="high" />
  </section>
);

export default Intro;
