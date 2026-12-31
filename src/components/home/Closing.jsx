import { useEffect, useState } from "react";

const email = "dishetiya@gmail.com";
const link = "inline-flex min-h-[44px] items-center font-semibold underline underline-offset-8";

const Closing = () => {
  const [state, setState] = useState("");
  useEffect(() => {
    if (!state) return;
    const id = setTimeout(() => setState(""), 2500);
    return () => clearTimeout(id);
  }, [state]);
  const copy = () =>
    (navigator.clipboard?.writeText(email) ?? Promise.reject()).then(() => setState("Copied. Talk soon."), () => setState("Could not copy. Use the email app link."));

  return (
    <section className="px-5 pb-20 pt-10 sm:px-8 lg:px-12">
      <h2 className="font-slab text-[clamp(2.75rem,9vw,9rem)] font-extrabold leading-[0.95] tracking-tight">Let&rsquo;s build something that works.</h2>
      <button type="button" onClick={copy} data-snap="copy email" className="mt-10 block min-h-[44px] text-left font-slab text-[clamp(1.5rem,7vw,6.5rem)] font-extrabold leading-tight text-accentText active:scale-[0.99]">
        {email}
      </button>
      <p role="status" className="min-h-[1.75rem] text-[17px] font-semibold">{state || <span className="font-normal text-stone">Click the address to copy it.</span>}</p>
      <div className="mt-6 flex flex-wrap gap-x-10">
        <a href={`mailto:${email}`} className={link}>Open in email app</a>
        <a href="/doc/DishaShetiya-Resume.pdf" target="_blank" rel="noreferrer" className={link}>Resume</a>
        <a href="https://www.linkedin.com/in/dishetiya" target="_blank" rel="noreferrer" className={link}>LinkedIn</a>
      </div>
    </section>
  );
};

export default Closing;
