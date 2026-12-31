import { Link, NavLink } from "react-router-dom";

const links = [["/work", "Work"], ["/match", "Match"], ["/about", "About"]];

const Navbar = ({ dark }) => (
  <header className={dark ? "absolute inset-x-0 top-0 z-30 text-onNight" : "border-b border-line text-ink"}>
    <nav aria-label="Main" className="flex h-16 items-center justify-between px-5 sm:px-8 lg:px-12">
      <Link to="/" className="flex min-h-[44px] items-center font-slab text-lg font-extrabold">Disha</Link>
      <div className="flex items-center gap-1 text-sm font-semibold sm:gap-3">
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} className={({ isActive }) => `flex min-h-[44px] items-center px-2 underline-offset-8 hover:underline ${isActive ? "underline" : ""}`}>
            {label}
          </NavLink>
        ))}
        <a href="/doc/DishaShetiya-Resume.pdf" target="_blank" rel="noreferrer" className="flex min-h-[44px] items-center px-2 underline-offset-8 hover:underline">
          Resume
        </a>
      </div>
    </nav>
  </header>
);

export default Navbar;
