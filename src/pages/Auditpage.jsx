
import { useState, useEffect, useCallback, useRef, useMemo, memo } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import {
  FiCalendar,
  FiGrid,
  FiSettings,
  FiUsers,
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiChevronDown,
  FiShield,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiKey,
  FiPower,
  FiRefreshCw,
  FiEye,
} from "react-icons/fi";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import Modal from "../components/Modal";

const API_BASE = import.meta.env.VITE_API_URL;
const PAGE_LIMIT = 15;
const SEARCH_DEBOUNCE_MS = 400;

const ACTION_META = {
  CREATE_ADMIN: { label: "Created Admin", icon: FiPlus, bg: "#EAF0FB", fg: "#2563EB" },
  UPDATE_ADMIN: { label: "Updated Admin", icon: FiEdit2, bg: "#EAF3EC", fg: "#6B9080" },
  CHANGE_PASSWORD: { label: "Changed Password", icon: FiKey, bg: "#F7EFE1", fg: "#B8924A" },
  DEACTIVATE_ADMIN: { label: "Deactivated Admin", icon: FiPower, bg: "#F7E9E6", fg: "#B2624A" },
  ACTIVATE_ADMIN: { label: "Activated Admin", icon: FiPower, bg: "#EAF3EC", fg: "#6B9080" },
  DELETE_ADMIN: { label: "Deleted Admin", icon: FiTrash2, bg: "#F7E9E6", fg: "#B2624A" },
  UPDATE_RDV_STATUS: { label: "Updated Appointment", icon: FiRefreshCw, bg: "#F7EFE1", fg: "#B8924A" },
  DELETE_RDV: { label: "Deleted Appointment", icon: FiTrash2, bg: "#F7E9E6", fg: "#B2624A" },
};

// Computed once at module load instead of on every render.
const ACTION_ENTRIES = Object.entries(ACTION_META);

const FALLBACK_META = { label: null, icon: FiShield, bg: "#E9EEF0", fg: "#12232B" };

function metaFor(action) {
  return ACTION_META[action] || { ...FALLBACK_META, label: action };
}

// Cache Intl.DateTimeFormat instead of letting toLocaleString rebuild
// formatting options on every single call.
const dateFormatter = new Intl.DateTimeFormat(undefined, {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function formatDateTime(value) {
  if (!value) return "—";
  return dateFormatter.format(new Date(value));
}

const ActionBadge = memo(function ActionBadge({ action }) {
  const meta = metaFor(action);
  const Icon = meta.icon;
  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full whitespace-nowrap"
      style={{ backgroundColor: meta.bg, color: meta.fg }}
    >
      <Icon size={12} />
      {meta.label}
    </span>
  );
});

// Each row is memoized so typing in the search box, toggling sort, or
// opening the modal doesn't force every visible row to re-render — only
// props that actually changed trigger a re-render.
const LogRow = memo(function LogRow({ log, onSelect }) {
  return (
    <button
      onClick={() => onSelect(log)}
      className="w-full flex flex-wrap items-center gap-4 p-5 text-left hover:bg-[#12232B]/[0.02] transition-colors duration-150"
    >
      <ActionBadge action={log.action} />

      <div className="flex-1 min-w-[200px]">
        <p className="text-sm text-[#12232B] truncate">{log.details}</p>
        <p className="text-xs text-[#5C6B6E] mt-1">
          {log.admin_username || `Admin #${log.admin_id}`}
        </p>
      </div>

      <div className="text-xs text-[#5C6B6E] shrink-0">
        {formatDateTime(log.created_at)}
      </div>

      <FiEye className="text-[#5C6B6E] shrink-0" size={15} />
    </button>
  );
});

const SkeletonRow = memo(function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 p-5">
      <div className="h-8 w-24 rounded-full bg-[#12232B]/8 animate-pulse shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3.5 w-64 rounded bg-[#12232B]/8 animate-pulse" />
      </div>
    </div>
  );
});
const SKELETON_KEYS = [0, 1, 2, 3, 4, 5];

export default function AuditPage() {
  const navigate = useNavigate();
  const auth = useAuth();

  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const [actionFilter, setActionFilter] = useState("");
  const [sort, setSort] = useState("desc");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState(null);
  

  // In-flight request + response cache. Refs so they don't trigger renders
  // and survive across renders without being recreated.
  const abortRef = useRef(null);
  const cacheRef = useRef(new Map());

  useEffect(() => {
    if (!auth || !auth.user) {
      navigate("/login", { replace: true });
      return;
    }
    if (auth.user.role !== "superadmin") {
      navigate("/dashboard", { replace: true });
    }
  }, [auth, navigate]);

  const token = auth?.token;
  const user = auth?.user;

  // Static — built once, not on every render.
  const menu = useMemo(
    () => [
      { label: "Dashboard", icon: FiGrid, to: "/dashboard" },
      { label: "Appointments", icon: FiCalendar, to: "/appointments" },
      { label: "Admins", icon: FiUsers, to: "/admins" },
      { label: "Audit Log", icon: FiShield, to: "/audit" },
      { label: "Settings", icon: FiSettings, to: "/settings" },
    ],
    []
  );

  // Debounce search — unchanged behavior, only fires on real typing.
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [searchInput]);

  const authHeaders = useCallback(
    () => ({ Authorization: `Bearer ${token}`, "Content-Type": "application/json" }),
    [token]
  );

  const buildQueryKey = useCallback(
    () =>
      new URLSearchParams({
        page: String(page),
        limit: String(PAGE_LIMIT),
        sort,
        ...(actionFilter ? { action: actionFilter } : {}),
        ...(search ? { search } : {}),
      }).toString(),
    [page, sort, actionFilter, search]
  );

  const fetchLogs = useCallback(
    async ({ bypassCache = false } = {}) => {
      if (!token) return;

      const queryKey = buildQueryKey();

      if (!bypassCache && cacheRef.current.has(queryKey)) {
        const cached = cacheRef.current.get(queryKey);
        setLogs(cached.data);
        setTotal(cached.total);
        setErrorMsg(null);
        setLoading(false);
        return;
      }

      // Cancel any previous in-flight request so a slow older response
      // can never clobber a newer one.
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await fetch(`${API_BASE}/audit?${queryKey}`, {
          headers: authHeaders(),
          signal: controller.signal,
        });
        const json = await res.json();

        if (res.status === 401) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }
        if (res.status === 404) {
          throw new Error("GET /audit-logs isn't implemented on the backend yet.");
        }
        if (!res.ok) throw new Error(json.message || "Request failed");

        const data = json.data.data || [];
        const totalCount = json.data.total || 0;

        cacheRef.current.set(queryKey, { data, total: totalCount });
        setLogs(data);
        setTotal(totalCount);
      } catch (err) {
        if (err.name === "AbortError") return; // superseded by a newer request, ignore
        setErrorMsg(err.message);
      } finally {
        if (abortRef.current === controller) {
          setLoading(false);
        }
      }
    },
    [token, buildQueryKey, authHeaders, navigate]
  );

  useEffect(() => {
    fetchLogs();
    return () => abortRef.current?.abort();
  }, [fetchLogs]);

  const handleRefresh = useCallback(() => {
    cacheRef.current.clear();
    fetchLogs({ bypassCache: true });
  }, [fetchLogs]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  }, [navigate]);

  const handleActionFilterChange = useCallback((e) => {
    setActionFilter(e.target.value);
    setPage(1);
  }, []);

  const handleSortChange = useCallback((e) => setSort(e.target.value), []);
  const handleSearchChange = useCallback((e) => setSearchInput(e.target.value), []);
  const openDetail = useCallback((log) => setDetailTarget(log), []);
  const closeDetail = useCallback(() => setDetailTarget(null), []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);
  const openSidebar = useCallback(() => setSidebarOpen(true), []);
  const goPrevPage = useCallback(() => setPage((p) => Math.max(p - 1, 1)), []);

  if (!auth || !user || user.role !== "superadmin") return null;

  const totalPages = Math.max(Math.ceil(total / PAGE_LIMIT), 1);
  const rangeStart = total === 0 ? 0 : (page - 1) * PAGE_LIMIT + 1;
  const rangeEnd = Math.min(page * PAGE_LIMIT, total);
  const goNextPage = () => setPage((p) => Math.min(p + 1, totalPages));

  return (
    <div className="min-h-screen flex bg-[#FAFCFE]">
      <Sidebar
        menu={menu}
        onLogout={handleLogout}
        mobileOpen={sidebarOpen}
        onCloseMobile={closeSidebar}
      />

      <main className="flex-1 min-w-0">
        <Header
          title="Audit Log"
          subtitle={`${total} recorded action${total === 1 ? "" : "s"}`}
          loading={loading}
          onMenuClick={openSidebar}
          onRefresh={handleRefresh}
        />

        <div className="px-6 py-8 md:px-10">

          {/* Filter bar */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <div className="relative flex-1 min-w-[220px]">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5C6B6E]" size={15} />
              <input
                type="text"
                placeholder="Search details or admin..."
                value={searchInput}
                onChange={handleSearchChange}
                className="w-full rounded-xl border border-[#12232B]/12 bg-white pl-10 pr-4 py-2.5 text-sm text-[#12232B] placeholder:text-[#5C6B6E]/50 outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-colors"
              />
            </div>

            <div className="relative">
              <select
                value={actionFilter}
                onChange={handleActionFilterChange}
                className="appearance-none rounded-xl border border-[#12232B]/12 bg-white pl-4 pr-9 py-2.5 text-sm text-[#12232B] outline-none focus:border-[#2563EB] transition-colors"
              >
                <option value="">All actions</option>
                {ACTION_ENTRIES.map(([key, meta]) => (
                  <option key={key} value={key}>{meta.label}</option>
                ))}
              </select>
              <FiChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#5C6B6E]" size={14} />
            </div>

            <select
              value={sort}
              onChange={handleSortChange}
              className="rounded-xl border border-[#12232B]/12 bg-white px-4 py-2.5 text-sm text-[#12232B] outline-none focus:border-[#2563EB] transition-colors"
            >
              <option value="desc">Newest first</option>
              <option value="asc">Oldest first</option>
            </select>
          </div>

          {errorMsg && (
            <div className="mb-6 rounded-xl border border-[#B2624A]/25 bg-[#F7E9E6] px-5 py-4 flex items-center justify-between gap-4">
              <p className="text-sm text-[#8A4331]">{errorMsg}</p>
              <button onClick={handleRefresh} className="text-sm font-medium text-[#8A4331] hover:underline shrink-0">
                Retry
              </button>
            </div>
          )}

          {/* List */}
          <div className="rounded-2xl bg-white/80 backdrop-blur-sm border border-white shadow-[0_10px_35px_rgba(18,35,43,0.06)] divide-y divide-[#12232B]/8">
            {loading && logs.length === 0 ? (
              SKELETON_KEYS.map((i) => <SkeletonRow key={i} />)
            ) : logs.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-[#12232B] font-medium">No audit entries found.</p>
                <p className="text-sm text-[#5C6B6E] mt-1">
                  {actionFilter || search
                    ? "Try adjusting your search or filters."
                    : "Actions taken by administrators will appear here."}
                </p>
              </div>
            ) : (
              logs.map((log) => (
                <LogRow key={log.id} log={log} onSelect={openDetail} />
              ))
            )}
          </div>

          {/* Pagination */}
          {total > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-4 mt-6">
              <p className="text-sm text-[#5C6B6E]">
                Showing {rangeStart}–{rangeEnd} of {total}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={goPrevPage}
                  disabled={page === 1}
                  className="flex items-center justify-center h-9 w-9 rounded-full border border-[#12232B]/12 text-[#12232B] disabled:opacity-30 hover:bg-[#12232B]/5 transition-colors duration-200"
                >
                  <FiChevronLeft size={16} />
                </button>
                <span className="text-sm text-[#5C6B6E] px-2">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={goNextPage}
                  disabled={page === totalPages}
                  className="flex items-center justify-center h-9 w-9 rounded-full border border-[#12232B]/12 text-[#12232B] disabled:opacity-30 hover:bg-[#12232B]/5 transition-colors duration-200"
                >
                  <FiChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Detail modal */}
      <Modal open={!!detailTarget} onClose={closeDetail} title="Audit Entry">
        {detailTarget && (
          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-[#5C6B6E]">Action</p>
              <div className="mt-1.5"><ActionBadge action={detailTarget.action} /></div>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#5C6B6E]">Performed By</p>
              <p className="text-[#12232B] mt-1">
                {detailTarget.admin_username || `Admin #${detailTarget.admin_id}`}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#5C6B6E]">Details</p>
              <p className="text-[#12232B] mt-1 leading-6 font-light">{detailTarget.details}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#5C6B6E]">Timestamp</p>
              <p className="text-[#12232B] mt-1">{formatDateTime(detailTarget.created_at)}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}