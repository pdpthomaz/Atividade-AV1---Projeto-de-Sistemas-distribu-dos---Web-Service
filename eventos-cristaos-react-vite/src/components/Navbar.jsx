import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/eventos', label: 'Eventos' },
  { to: '/calendario', label: 'Calendário' },
  { to: '/comparar', label: 'Comparar' },
  { to: '/novo', label: 'Cadastrar' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-gray-200 bg-white">
      <div className="mx-auto flex min-h-[64px] max-w-[960px] items-center justify-between gap-4 px-5">
        <Link
          to="/eventos"
          onClick={() => setOpen(false)}
          className="font-serif text-[1.15rem] font-bold tracking-tight text-gray-900 no-underline"
        >
          Eventos cristãos que vão acontecer
        </Link>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Menu"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-gray-800 md:hidden"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          Menu
        </button>

        <nav
          aria-label="Principal"
          className={`${
            open ? 'flex' : 'hidden'
          } absolute left-0 right-0 top-[64px] flex-col border-b border-gray-200 bg-white px-5 py-3 md:static md:flex md:flex-row md:items-center md:gap-6 md:border-none md:p-0`}
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `py-2.5 text-[0.95rem] no-underline transition-colors md:border-b-2 md:py-5 ${
                  isActive
                    ? 'font-semibold text-gray-900 md:border-blue-900'
                    : 'font-medium text-gray-600 hover:text-gray-900 md:border-transparent'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
