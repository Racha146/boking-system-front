import { FiMenu } from "react-icons/fi";
import useAuth from "../hooks/useAuth";

function initials(username) {
  return username?.slice(0, 2).toUpperCase() || "??";
}

export default function Header({
  title,
  subtitle,
  onMenuClick,
}) {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
      <div className="flex items-center justify-between px-6 md:px-10 py-5">
        {/* Left */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden text-[#12232B]"
            aria-label="Open menu"
          >
            <FiMenu size={22} />
          </button>

          <div>
            <h1 className="font-serif text-3xl text-[#12232B]">
              {title}
            </h1>

            {subtitle && (
              <p className="text-sm text-slate-500 mt-1">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="font-medium text-[#12232B]">
              {user?.username}
            </p>

            <p className="text-xs uppercase tracking-wider text-slate-500">
              {user?.role}
            </p>
          </div>

          <div className="h-11 w-11 rounded-full bg-[#12232B] text-white flex items-center justify-center font-semibold text-sm shadow-md">
            {initials(user?.username)}
          </div>
        </div>
      </div>
    </header>
  );
}