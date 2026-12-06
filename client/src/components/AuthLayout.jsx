/*
  Shared layout for the Login and Signup pages.
  This file draws the navy brand panel on the left (a banner on phones) and the white form column on the right.
  Owner: Person 1
  Dark mode: these pages have no Navbar, so this layout sets the dark class itself, using the
  same darkPages list and saved choice as the Navbar. The navy brand panel stays the same in both modes.
*/

/**
 * Wraps an auth form in the brand panel and the form column.
 * @param {object} props The component props.
 * @param {string} props.eyebrow The small uppercase label above the title, for example "Welcome back".
 * @param {string} props.title The page heading.
 * @param {string} props.subtitle The line under the heading.
 * @param {React.ReactNode} props.children The form and the links under it.
 * @returns {JSX.Element} The full auth page.
 */

import { useLayoutEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { darkPages, themeKey } from './Navbar.jsx';

export default function AuthLayout({ eyebrow, title, subtitle, children }) {
    const { pathname } = useLocation();

    // Turns on dark mode when the user chose it and this page is in darkPages, the same rule the Navbar uses.
    // useLayoutEffect runs before the browser paints, so the page never shows one frame in the wrong theme.
    // The cleanup removes the class when the page closes, and the next page's Navbar (if any) sets it again.
    useLayoutEffect(() => {
      let dark = false;
      try {
        dark = localStorage.getItem(themeKey) === 'dark' && darkPages.test(pathname);
      } catch {
        // localStorage can be blocked, for example in some private windows, so the page stays light.
      }
      const root = document.documentElement;
      root.classList.toggle('dark', dark);
      return () => root.classList.remove('dark');
    }, [pathname]);

    return (
      <main className="min-h-screen bg-white dark:bg-dark-surface md:grid md:grid-cols-2">
        <section className="relative overflow-hidden bg-linear-to-br from-primary-dark to-hero-end px-6 py-8 text-white md:flex md:flex-col md:justify-center md:px-16 md:py-16">
          <div className="relative z-10">
           <Link to="/" aria-label="CUNY Connect home" className="inline-block">
            <span className="grid h-10 w-10 place-items-center rounded-[10px] bg-primary-50 font-heading text-xl font-bold text-ink md:h-12 md:w-12">
              C
            </span>
            </Link>
            <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">
              One university. 26 colleges.
            </p>
            <p className="mt-4 font-heading text-[30px]/[34px] font-bold tracking-tight md:mt-6 md:text-[52px]/[56px]">
              Your CUNY life,
              <br />
              all in one place.
            </p>
            <p className="mt-5 hidden max-w-[400px] text-[15px]/[24px] text-white/80 md:block">
              Join thousands of students discovering clubs, events, and community across New York City.
            </p>
          </div>
          <div
            aria-hidden="true"
            className="absolute -right-10 -bottom-10 h-48 w-48 rounded-full border-[28px] border-white/10 md:-right-24 md:-bottom-24 md:h-[380px] md:w-[380px] md:border-[56px]"
          />
        </section>
  
        <section className="flex items-start justify-center px-4 py-8 md:items-center md:px-10 md:py-12">
          <div className="w-full max-w-[386px]">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary dark:text-dark-link">{eyebrow}</p>
            <h1 className="mt-2 text-[26px]/[32px] tracking-tight md:text-[34px]/[40px]">{title}</h1>
            <p className="mt-2 text-[15px]/[22px] text-slate dark:text-dark-slate">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>
        </section>
      </main>
    );
  }