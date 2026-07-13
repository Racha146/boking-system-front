/**
 * Props:
 * - icon: react-icon component
 * - label: string
 * - value: number | string
 * - accent: { bg: string, fg: string }
 * - loading: boolean
 */
export default function StatCard({
  icon: Icon,
  label,
  value,
  accent,
  loading,
}) {
  return (
    <div className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div
        className="flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110"
        style={{
          backgroundColor: accent.bg,
          color: accent.fg,
        }}
      >
        <Icon size={20} />
      </div>

      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
        {label}
      </p>

      {loading ? (
        <div className="mt-3 h-9 w-20 animate-pulse rounded-lg bg-slate-200" />
      ) : (
        <h3 className="mt-2 text-4xl font-bold text-[#12232B]">
          {value}
        </h3>
      )}
    </div>
  );
}