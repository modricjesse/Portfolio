import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();

  const navItems = [
    { label: 'About', href: '#about' },
    { label: 'Expertise', href: '#expertise' },
    { label: 'Work', href: '#work' },
    { label: 'Journey', href: '#journey' },
    { label: 'Collaborate', href: '#collaborate' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[rgba(225,242,230,0.13)] bg-[#0b1010]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-8 px-5 sm:px-6">
        <a
          href="#top"
          className="font-display text-lg font-extrabold tracking-tight text-[#f3f5ef] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c9f36a]"
        >
          Jesse Modric
        </a>

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#b3c0b9] transition-colors duration-150 hover:text-[#c9f36a] hover:underline underline-offset-4 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c9f36a]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#collaborate"
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#c9f36a] px-4 py-2 text-xs font-bold text-[#0b1010] transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9f36a]"
          >
            {user ? 'Workspace' : 'Get in touch'}
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[rgba(225,242,230,0.16)] bg-[#111a19] text-[#f3f5ef] md:hidden focus-visible:outline-2 focus-visible:outline-[#c9f36a]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="fixed inset-x-0 top-16 z-40 border-b border-[rgba(225,242,230,0.13)] bg-[#0b1010] px-5 py-4 shadow-xl md:hidden"
        >
          <div className="flex flex-col divide-y divide-[rgba(225,242,230,0.1)]">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-sm font-semibold text-[#f3f5ef] hover:text-[#c9f36a]"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
