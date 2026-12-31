import { Link } from "react-router-dom";

// Three things that went wrong, each linked to the place that shows it
const LESSONS = [
  ["An off-the-shelf model called a laser scanner a parking meter.", "It was 87% sure. That is why building sites need their own detector.", "/work/brilliant-builders#ai", "See the photo"],
  ["One sed command crashed my build.", "It was meant to limit a compile to two jobs, and started 24.", "/code#sed", "See the command"],
  ["My last step undid the search.", "The recommender found the closest match, then sorted by sales.", "/work/recommendation-system#ai", "See the ranking"],
];

const Lessons = () => (
  <section id="lessons" aria-labelledby="lessons-h" className="gutter py-16 lg:py-24">
    <h2 id="lessons-h" className="text-big">Lessons</h2>
    <ul className="mt-6">
      {LESSONS.map(([title, line, to, label]) => (
        <li key={to} className="grid items-center gap-x-12 border-t border-line py-5 first:border-t-0 md:grid-cols-[minmax(0,1fr)_12rem]">
          <div className="max-w-[62ch]">
            <h3 className="text-sub">{title}</h3>
            <p className="mt-1 text-stone">{line}</p>
          </div>
          <Link to={to} className="tl justify-self-start md:justify-self-end" aria-label={`${label}: ${title}`}>{label}</Link>
        </li>
      ))}
    </ul>
  </section>
);

export default Lessons;
