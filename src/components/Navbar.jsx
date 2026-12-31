import { Link, useLocation } from "react-router-dom";
import ThemeSwitcher from "./ThemeSwitcher";

const links = [["/#work", "Work"], ["/code", "Code"], ["/match", "Match"], ["/about", "About"]];

// Stays at the top. Name on the left, links and Light on the right; on phones the links take a second row.
// Its height is --head (src/index.css), which anything sticky below it should use.
const Navbar = ({ palette, onPalette }) => {
  const { pathname } = useLocation();
  return (
    <header className="gutter sticky top-0 z-40 h-[var(--head)] bg-[var(--page)]">
      <nav aria-label="Main" className="flex h-full flex-wrap content-center items-center justify-between gap-x-8">
        <Link to="/" className="inline-flex min-h-[44px] items-center font-semibold active:opacity-55">Disha Shetiya</Link>
        <div className="order-3 flex w-full items-center justify-between text-label md:order-2 md:ml-auto md:w-auto md:justify-start md:gap-x-7 md:text-base">
          {links.map(([to, label]) => (
            <Link key={to} to={to} aria-current={pathname === to ? "page" : undefined} className="navlink">{label}</Link>
          ))}
          <a href="/doc/DishaShetiya-Resume.pdf" target="_blank" rel="noreferrer" className="navlink">Resume</a>
        </div>
        <div className="order-2 md:order-3">
          <ThemeSwitcher value={palette} onChange={onPalette} />
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
