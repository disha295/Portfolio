import useInView from "../../interaction/useInView";

const About = () => {
  // Watch the wrapper: a clipped image reports no intersection
  const [ref, seen] = useInView({ once: true, threshold: 0.15 });
  return (
    <section aria-label="About me" className="grid items-end gap-7 py-24 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-12 md:pl-8 md:pr-8 lg:px-12 lg:py-32">
      <div ref={ref}>
        <img className="reveal block h-auto w-full" data-seen={seen} src="/media/disha-7.webp" width="900" height="954" loading="lazy" alt="Disha posing with arms out inside a large round green alcove" />
      </div>
      <div className="max-w-[52ch] space-y-5 px-5 sm:px-8 md:px-0">
        <p>I&rsquo;m Disha. I build LLM and RAG systems, check how well they work, and design the screens people use them through.</p>
        <p>I&rsquo;ve been an AI developer and web designer at Angstrom in Chicago since July 2025. Before that I was a data analyst at Innovise Technology, a machine learning engineer at the University of Illinois Springfield, and a software engineer intern at Ness Digital Engineering.</p>
        <p>I have a Master&rsquo;s degree in Computer Science from the University of Illinois Springfield (2023) and a Bachelor&rsquo;s in Computer Science and Engineering from MIT ADT University (2022).</p>
      </div>
    </section>
  );
};

export default About;
