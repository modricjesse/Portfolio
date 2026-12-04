import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import type { PagePath, StaticPagePath } from '../utils/routerLogic';

interface NavbarProps {
  currentPath: PagePath;
  onNavigate: (path: PagePath) => void;
}

const CENTER_LINKS: { path: StaticPagePath; label: string }[] = [
  { path: '/work', label: 'Work' },
  { path: '/skills', label: 'Skills' },
  { path: '/experience', label: 'Experience' },
  { path: '/ai-lab', label: 'AI Lab' },
  { path: '/web3', label: 'Web3' },
];

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: StaticPagePath,
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path);
  };

  const isRouteActive = (path: StaticPagePath) => {
    if (path === '/work') {
      return currentPath === '/work' || currentPath.startsWith('/work/');
    }
    return currentPath === path;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#09090b]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-4 px-5 sm:px-6">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="font-display text-base font-bold tracking-tight text-[#f4f4f0] transition-opacity hover:opacity-85 whitespace-nowrap"
        >
          {PROFILE.fullName}
        </a>

        {/* Zone 2: Primary Center Navigation (5 links, single-line) */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {CENTER_LINKS.map((item) => {
            const active = isRouteActive(item.path);
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                aria-current={active ? 'page' : undefined}
                className={`text-sm font-medium transition-colors duration-150 whitespace-nowrap ${
                  active
                    ? 'text-[#f4f4f0]'
                    : 'text-[#a1a1aa] hover:text-[#f4f4f0]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary CTA + Mobile Toggle */}
        <div className="flex items-center gap-3">
          <a
            href="/contact"
            onClick={(e) => handleLinkClick(e, '/contact')}
            aria-current={currentPath === '/contact' ? 'page' : undefined}
            className={`hidden min-h-[38px] items-center justify-center rounded-md px-4 py-2 text-xs font-semibold transition-colors duration-150 md:inline-flex whitespace-nowrap ${
              currentPath === '/contact'
                ? 'bg-[#e4e4df] text-[#09090b]'
                : 'bg-[#f4f4f0] text-[#09090b] hover:bg-white'
            }`}
          >
            Contact
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-white/[0.12] text-[#f4f4f0] transition-colors hover:border-white/25 md:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-navigation-drawer"
          aria-label="Mobile navigation"
          className="border-t border-white/[0.08] bg-[#09090b] px-5 py-4 md:hidden"
        >
          <div className="flex flex-col divide-y divide-white/[0.06]">
            {CENTER_LINKS.map((item) => {
              const active = isRouteActive(item.path);
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center justify-between text-sm font-medium transition-colors ${
                    active ? 'text-[#f4f4f0]' : 'text-[#a1a1aa] hover:text-[#f4f4f0]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="font-mono text-[11px] text-[#93c5fd]">Active</span>
                  )}
                </a>
              );
            })}
            <div className="pt-4">
              <a
                href="/contact"
                onClick={(e) => handleLinkClick(e, '/contact')}
                className="flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#f4f4f0] px-4 text-sm font-semibold text-[#09090b] transition-colors hover:bg-white"
              >
                Contact Modric Jesse
              </a>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
