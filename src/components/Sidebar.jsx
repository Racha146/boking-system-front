import { Link, useLocation } from "react-router-dom";
import { FiLogOut, FiX } from "react-icons/fi";

function Logo() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 120" width="130" height="40">
      <g transform="translate(30 25)">
        <path
          fill="none" stroke="#2563EB" strokeWidth="8"
          strokeLinecap="round" strokeLinejoin="round"
          d="M35,10 C50,10 65,25 65,45 C65,65 50,85 35,85 C20,85 5,65 5,45 C5,25 20,10 35,10 Z"
        />
        <path
          fill="none" stroke="#06B6D4" strokeWidth="8"
          strokeLinecap="round" strokeLinejoin="round"
          d="M15,55 Q35,75 55,55"
        />
      </g>
      <text x="120" y="72" fill="#12232B" fontFamily="Montserrat, sans-serif" fontSize="38" letterSpacing="2">
        <tspan fontWeight="500">Smile</tspan>
        <tspan fill="#2563EB" fontWeight="300">Care</tspan>
      </text>
    </svg>
  );
}

function NavLinks({ menu, onNavigate }) {
  const { pathname } = useLocation();

  return (
    <nav className="flex-1 space-y-1">
      {menu.map(({ label, icon: Icon, to }) => {
        const active = pathname === to;
        return (
          <Link
            key={label}
            to={to}
            onClick={onNavigate}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors duration-200 ${
              active ? "bg-[#2563EB]  shadow-md text-white" : "text-slate-600  hover:bg-slate-100 hover:text-[#12232B]"
            }`}
          >
            <Icon size={18}  className="transition-all"/>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * Sidebar renders both the fixed desktop rail and the mobile drawer
 * from the same `menu` array, so they can never drift out of sync.
 *
 * Props:
 * - menu: [{ label, icon, to }]
 * - onLogout: () => void
 * - mobileOpen: boolean
 * - onCloseMobile: () => void
 */
export default function Sidebar({ menu, onLogout, mobileOpen, onCloseMobile }) {
  return (
    <>
      {/* Desktop — fixed rail */}
      <aside className="hidden lg:flex lg:flex-col w-72 shrink-0 bg-white
border-r border-slate-200px-5 py-6
">
        <Logo />
        <div className="mt-12 flex-1 flex flex-col">
          <NavLinks menu={menu} />
        </div>
        <div className="pt-6 border-t border-slate-200">
        <button
          onClick={onLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[#A9B8B5] hover:text-white hover:bg-white/5 transition-colors duration-200 text-red-600
hover:bg-red-50"
        >
          <FiLogOut size={17} />
          Log Out
        </button>
        </div>
      </aside>

      {/* Mobile — drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={onCloseMobile} />
          <aside className="absolute left-0 top-0 h-full w-72 bg-white
border-r border-slate-200 px-5 py-6
 flex flex-col">
            <div className="flex items-center justify-between mb-10">
              <span className="font-serif text-xl text-white">SmileCare</span>
              <button onClick={onCloseMobile} aria-label="Close menu" className="text-[#A9B8B5]">
                <FiX size={20} />
              </button>
            </div>

            <NavLinks menu={menu} onNavigate={onCloseMobile} />

            <button
              onClick={onLogout}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[#A9B8B5] hover:text-white hover:bg-white/5 transition-colors duration-200"
            >
              <FiLogOut size={17} />
              Log Out
            </button>
          </aside>
        </div>
      )}
    </>
  );
}