import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onOpenContact: (subject?: string) => void;
}

const NAV_ITEMS = [
  { label: 'ACCUEIL', href: '#accueil' },
  { label: 'À PROPOS', href: '#apropos' },
  { label: 'NOS VÉHICULES', href: '#vehicules' },
  { label: 'COMMANDER', href: '#commander' },
  { label: 'LOCALISATION', href: '#localisation' },
];

export function Navbar({ onOpenContact }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-transparent">
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 h-16 md:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark only */}
        <a
          href="#accueil"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('#accueil');
          }}
          className="font-display text-lg md:text-xl tracking-[0.26em] text-[#18212B] hover:text-[#1675C5] transition-colors whitespace-nowrap shrink-0 drop-shadow-[0_1px_4px_rgba(255,255,255,0.85)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1675C5]"
          aria-label="ASR Accueil"
        >
          ASR
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center gap-8"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(item.href);
              }}
              className="group relative font-heading text-xs font-semibold tracking-[0.14em] text-[#18212B] hover:text-[#1675C5] transition-colors duration-200 whitespace-nowrap shrink-0 py-2 drop-shadow-[0_1px_4px_rgba(255,255,255,0.9)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1675C5]"
            >
              {item.label}
              <span
                aria-hidden="true"
                className="absolute left-0 bottom-1 h-[1.5px] w-full origin-left scale-x-0 bg-[#65B9F2] transition-transform duration-200 group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenContact()}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 bg-[#1675C5] hover:bg-[#12518A] text-white font-heading text-[11px] font-semibold tracking-[0.12em] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1675C5]"
          >
            CONTACTER ASR
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#18212B] hover:text-[#1675C5] transition-colors cursor-pointer drop-shadow-[0_1px_4px_rgba(255,255,255,0.9)] focus-visible:outline-2 focus-visible:outline-[#1675C5]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="lg:hidden bg-white/90 backdrop-blur-md border-t border-[#E8EDF1] px-6 py-6"
        >
          <nav aria-label="Navigation mobile" className="flex flex-col divide-y divide-[#E8EDF1]">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.href);
                }}
                className="font-heading text-sm font-medium tracking-[0.14em] text-[#18212B] hover:text-[#1675C5] py-3.5 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="pt-5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenContact();
              }}
              className="w-full py-3 px-5 bg-[#1675C5] hover:bg-[#12518A] text-white font-heading text-xs font-semibold tracking-[0.14em] transition-colors cursor-pointer"
            >
              CONTACTER ASR
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
