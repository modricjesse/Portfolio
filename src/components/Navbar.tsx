import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import type { PagePath } from '../utils/routerLogic';

interface NavbarProps {
  currentPath: PagePath;
  onNavigate: (path: PagePath) => void;
}

const DESKTOP_NAV_ITEMS: { label: string; path: PagePath }[] = [
  { label: 'About', path: '/about' },
  { label: 'Work', path: '/work' },
  { label: 'Credentials', path: '/credentials' },
  { label: 'AI Lab', path: '/ai-lab' },
  { label: 'Journey', path: '/journey' },
];

const MOBILE_NAV_ITEMS: { label: string; path: PagePath }[] = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Expertise', path: '/expertise' },
  { label: 'Work', path: '/work' },
  { label: 'Toolkit', path: '/toolkit' },
  { label: 'Journey', path: '/journey' },
  { label: 'AI Lab', path: '/ai-lab' },
  { label: 'Web3 Hub', path: '/web3-hub' },
  { label: 'Credentials', path: '/credentials' },
  { label: 'Playground', path: '/playground' },
  { label: 'Collaborate', path: '/collaborate' },
];

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: PagePath) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[rgba(225,242,230,0.13)] bg-[#0b1010]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-8 px-5 sm:px-6">
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          aria-current={currentPath === '/' ? 'page' : undefined}
          className="font-display text-lg font-extrabold tracking-tight text-[#f3f5ef] whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#c9f36a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c9f36a]"
        >
          Jesse Modric
        </a>

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {DESKTOP_NAV_ITEMS.map((item) => {
            const active = currentPath === item.path;
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                aria-current={active ? 'page' : undefined}
                className={`text-sm font-medium transition-colors duration-150 hover:text-[#c9f36a] hover:underline underline-offset-4 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c9f36a] ${
                  active ? 'text-[#c9f36a] underline' : 'text-[#b3c0b9]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/collaborate"
            onClick={(e) => handleLinkClick(e, '/collaborate')}
            aria-current={currentPath === '/collaborate' ? 'page' : undefined}
            className={`hidden sm:inline-flex items-center justify-center rounded-lg px-4 py-2 text-xs font-bold transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9f36a] ${
              currentPath === '/collaborate'
                ? 'bg-[#f3f5ef] text-[#0b1010]'
                : 'bg-[#c9f36a] text-[#0b1010]'
            }`}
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
            {MOBILE_NAV_ITEMS.map((item) => {
              const active = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-3 text-sm font-semibold transition-colors ${
                    active ? 'text-[#c9f36a]' : 'text-[#f3f5ef] hover:text-[#c9f36a]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
