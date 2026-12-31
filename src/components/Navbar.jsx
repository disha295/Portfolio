import { Link, useLocation } from "react-router-dom";
import ThemeSwitcher from "./ThemeSwitcher";

const links = [["/#work", "Work"], ["/code", "Code"], ["/match", "Match"], ["/about", "About"]];

// Name on the left, links on the right; on phones the links take a second row
const Navbar = ({ palette, onPalette }) => {
  const { pathname } = useLocation();
  return (
    <header className="gutter relative z-30 pt-3 md:pt-6">
      <nav aria-label="Main" className="flex flex-wrap items-center justify-between gap-x-8">
        <p className="min-w-0 flex-1">
          <Link to="/" className="inline-flex min-h-[44px] items-center active:opacity-55">
            <span>
              Disha Shetiya
              {pathname === "/" && (
                <>
                  , <span className="inline-block">AI engineer who designs</span>
                </>
              )}
            </span>
          </Link>
        </p>
        <div className="order-3 flex w-full items-center justify-between md:order-2 md:w-auto md:justify-start md:gap-x-7">
          {links.map(([to, label]) => (
            <Link key={to} to={to} aria-current={pathname === to ? "page" : undefined} className="tl aria-[current=page]:font-semibold">{label}</Link>
          ))}
          <a href="/doc/DishaShetiya-Resume.pdf" target="_blank" rel="noreferrer" className="tl">Resume</a>
        </div>
        <div className="order-2 md:order-3">
          <ThemeSwitcher value={palette} onChange={onPalette} />
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
