import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { navigation, type SectionId } from '../data/site';
import { useActiveSection } from '../hooks/useActiveSection';
import { Brand } from './Brand';

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const activeSection = useActiveSection();

  useEffect(() => {
    if (!isMenuOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };
    const desktopQuery = window.matchMedia('(min-width: 960px)');
    const closeOnDesktop = () => {
      if (desktopQuery.matches) setIsMenuOpen(false);
    };

    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeOutside);
    desktopQuery.addEventListener('change', closeOnDesktop);

    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', closeOutside);
      desktopQuery.removeEventListener('change', closeOnDesktop);
    };
  }, [isMenuOpen]);

  const navigate = (id: SectionId) => {
    setIsMenuOpen(false);
    document.getElementById(id)?.focus({ preventScroll: true });
  };

  return (
    <header
      className="site-header"
      ref={headerRef}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsMenuOpen(false);
      }}
    >
      <div className="container header-inner">
        <Brand />
        <button
          className="menu-toggle"
          type="button"
          ref={toggleRef}
          aria-label={isMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={isMenuOpen}
          aria-controls="site-navigation"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? <X size={23} aria-hidden="true" /> : <Menu size={23} aria-hidden="true" />}
        </button>
        <nav
          id="site-navigation"
          className={`navigation${isMenuOpen ? ' is-open' : ''}`}
          aria-label="Основная навигация"
        >
          {navigation.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={activeSection === id ? 'location' : undefined}
              onClick={() => navigate(id)}
            >
              {label}
            </a>
          ))}
        </nav>
        <a className="header-contact" href="#contact">
          Обсудим проект <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </div>
    </header>
  );
}
