'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { NAV_SECTIONS } from '@/lib/constants';
import { useState } from 'react';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE' });
    router.push('/login');
  };

  const isActive = (href) => pathname === href;

  return (
    <nav className="glass sticky top-0 z-50 border-b border-slate-200/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          <Link href="/" className="flex items-center gap-2 font-extrabold text-swim-700 tracking-tight">
            <span className="text-xl">🏊</span>
            <span className="hidden sm:inline">SwimTracker</span>
          </Link>

          {/* Desktop nav with grouped sections */}
          <div className="hidden md:flex items-center gap-0.5">
            <Link
              href="/"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                pathname === '/' ? 'bg-swim-100 text-swim-700' : 'text-slate-500 hover:text-slate-700 hover:bg-white/60'
              }`}
            >
              Home
            </Link>

            <div className="w-px h-5 bg-slate-200 mx-1.5" />

            {NAV_SECTIONS.map(section => (
              <div key={section.label} className="flex items-center">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold px-2">{section.label}</span>
                {section.links.map(link => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-2.5 py-1.5 rounded-lg text-sm font-medium ${
                      isActive(link.href)
                        ? 'bg-swim-100 text-swim-700'
                        : 'text-slate-500 hover:text-slate-700 hover:bg-white/60'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="w-px h-5 bg-slate-200 mx-1.5" />
              </div>
            ))}

            <button
              onClick={handleLogout}
              className="px-2.5 py-1.5 rounded-lg text-sm text-slate-400 hover:text-red-500 hover:bg-red-50/60"
            >
              Sign out
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-lg text-slate-500 hover:bg-white/60"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {menuOpen
                ? <path strokeLinecap="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-200/40 bg-white/90 backdrop-blur-xl pb-2 px-2">
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className={`block px-3 py-2.5 rounded-lg text-sm font-medium mt-1 ${
              pathname === '/' ? 'bg-swim-50 text-swim-700' : 'text-slate-600'
            }`}
          >
            🏠 Dashboard
          </Link>
          {NAV_SECTIONS.map(section => (
            <div key={section.label} className="mt-2">
              <div className="px-3 py-1 text-[10px] uppercase tracking-wider text-slate-400 font-bold">{section.label}</div>
              {section.links.map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                    isActive(link.href) ? 'bg-swim-50 text-swim-700' : 'text-slate-600'
                  }`}
                >
                  <span className="mr-2">{link.icon}</span>{link.label}
                </Link>
              ))}
            </div>
          ))}
          <div className="border-t border-slate-100 mt-2 pt-1">
            <button
              onClick={handleLogout}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm text-red-500 font-medium"
            >
              Sign out
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
