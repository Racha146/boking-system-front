import { FiMenu, FiRefreshCw } from "react-icons/fi";

export default function Header({
  title,
  subtitle,
  loading,
  onMenuClick,
  onRefresh,
}) {
  return (
    <header className="sticky top-0 z-20 bg-white border-b border-slate-200">
      <div className="flex items-center justify-between px-6 md:px-10 py-5">
        {/* Left */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            aria-label="Open menu"
            className="lg:hidden p-2 rounded-lg hover:bg-slate-100 transition"
          >
            <FiMenu size={22} className="text-[#12232B]" />
          </button>

          <div>
            <h1 className="font-serif text-3xl text-[#12232B]">
              {title}
            </h1>

            {subtitle && (
              <p className="mt-1 text-sm text-slate-500">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Right */}
        <button
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm transition-all duration-200 hover:bg-slate-50 hover:text-[#12232B] disabled:opacity-60"
        >
          <FiRefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>
    </header>
  );
}