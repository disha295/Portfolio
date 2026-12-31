import { useEffect, useRef, useState } from "react";
import { projects, skills } from "./data";
import { useCollection } from "./context";

const title = (slug) => projects.find((p) => p.slug === slug).title;
const titles = (skill) => skills[skill].map((s) => (skill === "React" && s === "brilliant-builders" ? "Brilliant Builders site" : title(s)));

const Skills = ({ flat }) => {
  const reg = useCollection();
  const el = useRef(null);
  const [skill, setSkill] = useState(null);

  useEffect(() => {
    if (flat) return;
    reg.skills = { el: el.current, names: Object.fromEntries([...el.current.querySelectorAll(".obj-name")].map((n) => [n.dataset.k, n])), lit: null };
    reg.api?.wake();
    return () => (reg.skills = null);
  }, [reg, flat]);

  useEffect(() => {
    if (!reg.skills) return;
    reg.skills.lit = skill && skills[skill];
    reg.api?.wake();
  }, [reg, skill]);

  return (
    <section id="skills" className="skills gutter" aria-labelledby="h-skills">
      <h2 id="h-skills" className="text-big">Skills</h2>
      {flat ? (
        <ul className="proof">
          {Object.keys(skills).map((s) => (
            <li key={s}><b>{s}</b>: {titles(s).join(", ")}</li>
          ))}
        </ul>
      ) : (
        <>
          <p className="text-stone">Pick a skill to see where I used it.</p>
          <div className="picks" role="group" aria-label="Skills">
            {Object.keys(skills).map((s) => (
              <button key={s} type="button" aria-pressed={skill === s} onClick={() => setSkill(skill === s ? null : s)}>{s}</button>
            ))}
          </div>
          <p className="sr-only" role="status">{skill ? `${skill}: ${titles(skill).join(", ")}` : ""}</p>
          <div ref={el} className="stage">
            {projects.map((p) => (
              <span key={p.slug} className="obj-name" data-k={p.slug}>{skill === "React" && p.slug === "brilliant-builders" ? "Brilliant Builders site" : p.title}</span>
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default Skills;
