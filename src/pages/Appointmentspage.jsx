import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import {
  FiCalendar,
  FiGrid,
  FiSettings,
  FiUsers,
  FiSearch,
  FiEye,
  FiEdit2,
  FiTrash2,
  FiChevronLeft,
  FiChevronRight,
  FiChevronDown,
  FiShield,
  FiCheckCircle,
  FiXCircle,
  FiAlertTriangle,
  FiX,
  FiLock,
} from "react-icons/fi";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import Modal from "../components/Modal";

const API_BASE = import.meta.env.VITE_API_URL;


const baseMenu = [
  { label: "Dashboard", icon: FiGrid, to: "/dashboard" },
  { label: "Appointments", icon: FiCalendar, to: "/appointments" },

  { label: "Settings", icon: FiSettings, to: "/settings" },
];

const STATUS_META = {
  en_attente: { label: "Pending", bg: "#F7EFE1", fg: "#B8924A" },
  confirme: { label: "Confirmed", bg: "#EAF3EC", fg: "#6B9080" },
  annule: { label: "Cancelled", bg: "#F7E9E6", fg: "#B2624A" },
  termine: { label: "Finished", bg: "#E9EEF0", fg: "#12232B" },
};

// service_id -> label. The list endpoint only returns the raw ID, not a
// joined service name — fill this in from your actual services table,
// or better, have the backend JOIN services and return service_name directly.
const SERVICE_MAP = {
  1: "Consultation",
  2: "Cleaning",
  3: "Dental Implant",
};


const EDIT_ALLOWED_ROLES = ["admin", "superadmin"];


const EDIT_PAYLOAD_KEYS = ["nom", "prenom", "telephone", "service_id", "wilaya", "message"];

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function StatusBadge({ status }) {
  const meta = STATUS_META[status] || { label: status, bg: "#EEE", fg: "#666" };
  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full"
      style={{ backgroundColor: meta.bg, color: meta.fg }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.fg }} />
      {meta.label}
    </span>
  );
}

function StatusSelect({ value, onChange, disabled }) {
  return (
    <div className="relative inline-block">
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none text-xs font-medium pl-3 pr-7 py-1.5 rounded-full border border-[#12232B]/12 bg-white text-[#12232B] outline-none focus:border-[#2563EB] cursor-pointer transition-colors disabled:opacity-50"
      >
        {Object.entries(STATUS_META).map(([key, meta]) => (
          <option key={key} value={key}>
            {meta.label}
          </option>
        ))}
      </select>
      <FiChevronDown
        className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#5C6B6E]"
        size={12}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Toast / Snackbar system
// ---------------------------------------------------------------------------

const TOAST_STYLES = {
  success: {
    icon: FiCheckCircle,
    iconColor: "#6B9080",
    bg: "#EAF3EC",
    border: "rgba(107,144,128,0.25)",
  },
  error: {
    icon: FiXCircle,
    iconColor: "#B2624A",
    bg: "#F7E9E6",
    border: "rgba(178,98,74,0.25)",
  },
  info: {
    icon: FiAlertTriangle,
    iconColor: "#8A6D3B",
    bg: "#F3E9D4",
    border: "rgba(138,109,59,0.25)",
  },
};

function ToastStack({ toasts, onDismiss }) {
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col-reverse gap-3 w-[calc(100%-3rem)] max-w-sm">
      {toasts.map((t) => {
        const style = TOAST_STYLES[t.type] || TOAST_STYLES.info;
        const Icon = style.icon;
        return (
          <div
            key={t.id}
            role="status"
            className="flex items-start gap-3 rounded-xl border bg-white shadow-[0_10px_35px_rgba(18,35,43,0.12)] px-4 py-3.5 animate-[toast-in_0.25s_ease-out]"
            style={{ borderColor: style.border }}
          >
            <span
              className="mt-0.5 shrink-0 h-8 w-8 rounded-full flex items-center justify-center"
              style={{ backgroundColor: style.bg }}
            >
              <Icon size={16} style={{ color: style.iconColor }} />
            </span>
            <p className="flex-1 text-sm text-[#12232B] leading-5 pt-1">{t.message}</p>
            <button
              onClick={() => onDismiss(t.id)}
              className="mt-1 shrink-0 h-6 w-6 rounded-full flex items-center justify-center text-[#5C6B6E] hover:bg-[#12232B]/5 transition-colors"
              aria-label="Dismiss notification"
            >
              <FiX size={14} />
            </button>
          </div>
        );
      })}
      <style>{`
        @keyframes toast-in {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

function useToasts() {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    if (timers.current[id]) {
      clearTimeout(timers.current[id]);
      delete timers.current[id];
    }
  }, []);

  const push = useCallback(
    (type, message, duration = 4000) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev, { id, type, message }]);
      timers.current[id] = setTimeout(() => dismiss(id), duration);
    },
    [dismiss]
  );

  useEffect(() => {
    return () => Object.values(timers.current).forEach(clearTimeout);
  }, []);

  return { toasts, push, dismiss };
}

// ---------------------------------------------------------------------------
// Edit form fields config — keeps the edit modal declarative
// ---------------------------------------------------------------------------

const EDIT_FIELDS = [
  { key: "prenom", label: "First name", type: "text", required: true },
  { key: "nom", label: "Last name", type: "text", required: true },
  { key: "telephone", label: "Phone", type: "text", required: true },
  { key: "wilaya", label: "Wilaya", type: "text", required: false },
  { key: "service_id", label: "Service", type: "service", required: true },
  { key: "message", label: "Message", type: "textarea", required: false },
];

export default function AppointmentsPage() {
  const navigate = useNavigate();
  const auth = useAuth();
  const { toasts, push: pushToast, dismiss: dismissToast } = useToasts();

  const [rdvs, setRdvs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const limit = 10;

  const [statusFilter, setStatusFilter] = useState("");
  const [serviceFilter, setServiceFilter] = useState("");
  const [sort, setSort] = useState("desc");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [detailTarget, setDetailTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  // Confirmation card for changing an appointment's status
  const [statusConfirm, setStatusConfirm] = useState(null); // { rdv, status }

  // Edit modal state
  const [editTarget, setEditTarget] = useState(null); // the rdv being edited
  const [editForm, setEditForm] = useState(null); // draft field values
  const [editErrors, setEditErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    finished: 0,
    cancelled: 0,
  });

  useEffect(() => {
    if (!auth || !auth.user) navigate("/login", { replace: true });
  }, [auth, navigate]);

  const token = auth?.token;
  const role = auth?.user?.role;

  // PUT /rdv/:id is behind the `isAdmin` middleware server-side. Gating the
  // edit affordance client-side too means non-admin viewers never see a
  // button that would just come back as a 403 from EditRdv.
  const canEdit = EDIT_ALLOWED_ROLES.includes(role);

  const menu =
    role === "superadmin"
      ? [
          ...baseMenu.slice(0, 2),
          { label: "Admins", icon: FiUsers, to: "/admins" },
          { label: "Audit Log", icon: FiShield, to: "/audit" },
          ...baseMenu.slice(2),
        ]
      : baseMenu;

  // Debounce search input -> search
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const authHeaders = useCallback(
    () => ({ Authorization: `Bearer ${token}`, "Content-Type": "application/json" }),
    [token]
  );

  const fetchRdvs = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sort,
      });
      if (statusFilter) params.set("status", statusFilter);
      // NOTE: the select value is always a string ("1", "2", ...) while
      // service_id lives as a number on the rdv record. Normalize it to a
      // clean numeric string here so the query param is unambiguous no
      // matter how the backend parses it.
      if (serviceFilter) params.set("service_id", String(Number(serviceFilter)));
      if (search) params.set("search", search);

      const res = await fetch(`${API_BASE}/rdv?${params.toString()}`, {
        headers: authHeaders(),
      });
      const json = await res.json();

      if (res.status === 401) {
        localStorage.removeItem("token");
        navigate("/login", { replace: true });
        return;
      }
      if (!res.ok) throw new Error(json.message || "Request failed");

      let data = json.data.data || [];
      let count = json.data.total || 0;

      // Safety net: if the backend doesn't actually filter by service_id
      // (or returns it as a different type), enforce the filter client-side
      // so the UI never shows appointments outside the selected service.
      if (serviceFilter) {
        const wanted = Number(serviceFilter);
        const filtered = data.filter((r) => Number(r.service_id) === wanted);
        if (filtered.length !== data.length) {
          data = filtered;
          count = filtered.length;
        }
      }

      setRdvs(data);
      setTotal(count);

      const countRes = await fetch(`${API_BASE}/dashboard`, {
        headers: authHeaders(),
      });
      const jsoncount = await countRes.json();
      setStats({
        total: jsoncount.data.totalRdv,
        pending: jsoncount.data.pending,
        confirmed: jsoncount.data.confirmed,
        finished: jsoncount.data.finished,
        cancelled: jsoncount.data.cancelled,
      });
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, page, sort, statusFilter, serviceFilter, search, authHeaders, navigate]);

  useEffect(() => {
    fetchRdvs();
  }, [fetchRdvs]);

  // -- Status change (confirm / complete / cancel share one flow) -----------

  function requestStatusChange(rdv, status) {
    if (status === rdv.status) return;
    setStatusConfirm({ rdv, status });
  }

  async function handleStatusChange() {
    if (!statusConfirm) return;
    const { rdv, status } = statusConfirm;
    const id = rdv.id;
    setUpdatingId(id);
    // optimistic update
    const prev = [...rdvs];
    setRdvs((cur) => cur.map((r) => (r.id === id ? { ...r, status } : r)));
    setStatusConfirm(null);
    try {
      const res = await fetch(`${API_BASE}/rdv/${id}/status`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Could not update status");
      pushToast(
        "success",
        `${rdv.prenom} ${rdv.nom}'s appointment is now "${STATUS_META[status]?.label || status}".`
      );
    } catch (err) {
      setRdvs(prev); // revert on failure
      setErrorMsg(err.message);
      pushToast("error", err.message || "Could not update status.");
    } finally {
      setUpdatingId(null);
    }
  }

  // -- Delete -----------------------------------------------------------------

  async function handleDelete() {
    setDeleting(true);
    try {
      const res = await fetch(`${API_BASE}/rdv/${deleteTarget.id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Could not delete");
      pushToast(
        "success",
        `Appointment for ${deleteTarget.prenom} ${deleteTarget.nom} was deleted.`
      );
      setDeleteTarget(null);
      fetchRdvs();
    } catch (err) {
      setErrorMsg(err.message);
      pushToast("error", err.message || "Could not delete appointment.");
    } finally {
      setDeleting(false);
    }
  }

  // -- Edit ---------------------------------------------------------------

  function openEdit(rdv) {
    if (!canEdit) {
      pushToast("info", "Only admins can edit appointments.");
      return;
    }
    setEditTarget(rdv);
    setEditForm({
      prenom: rdv.prenom || "",
      nom: rdv.nom || "",
      telephone: rdv.telephone || "",
      wilaya: rdv.wilaya || "",
      service_id: rdv.service_id,
      message: rdv.message || "",
    });
    setEditErrors({});
  }

  function closeEdit() {
    if (saving) return;
    setEditTarget(null);
    setEditForm(null);
    setEditErrors({});
  }

  function updateEditField(key, value) {
    setEditForm((f) => ({ ...f, [key]: value }));
    if (editErrors[key]) setEditErrors((e) => ({ ...e, [key]: null }));
  }

  function validateEdit(form) {
    const errs = {};
    for (const field of EDIT_FIELDS) {
      if (field.required) {
        const val = form[field.key];
        if (val === undefined || val === null || String(val).trim() === "") {
          errs[field.key] = "Required";
        }
      }
    }
    return errs;
  }

  // Builds the exact body EditRdv expects (nom, prenom, telephone,
  // service_id, wilaya, message) so no stray fields ever get sent, and
  // service_id always goes over the wire as a number.
  function buildEditPayload(form) {
    const payload = {};
    for (const key of EDIT_PAYLOAD_KEYS) {
      payload[key] = key === "service_id" ? Number(form[key]) : form[key];
    }
    return payload;
  }

  async function handleEditSave(e) {
    e.preventDefault();
    if (!editTarget || !editForm) return;
    if (!canEdit) {
      pushToast("error", "You don't have permission to edit appointments.");
      return;
    }

    const errs = validateEdit(editForm);
    if (Object.keys(errs).length > 0) {
      setEditErrors(errs);
      return;
    }

    const id = editTarget.id;
    const payload = buildEditPayload(editForm);
    setSaving(true);
    const prev = [...rdvs];
    // optimistic update
    setRdvs((cur) => cur.map((r) => (r.id === id ? { ...r, ...payload } : r)));

    try {
      const res = await fetch(`${API_BASE}/rdv/${id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });

      if (res.status === 401) {
        localStorage.removeItem("token");
        navigate("/login", { replace: true });
        return;
      }
      if (res.status === 403) {
        throw new Error("You don't have permission to edit this appointment.");
      }
      if (res.status === 404) {
        throw new Error("This appointment no longer exists.");
      }

      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Could not save changes");

      // EditRdv responds with success(res, null, "RDV updated successfully"),
      // so there's no updated row to merge in from the response — the
      // optimistic payload above is already the source of truth. Refetch
      // to pick up server-side fields (e.g. updated_at) and stay in sync.
      pushToast("success", json.message || `Appointment for ${editForm.prenom} ${editForm.nom} was updated.`);
      setEditTarget(null);
      setEditForm(null);
      fetchRdvs();
    } catch (err) {
      setRdvs(prev); // revert on failure
      setErrorMsg(err.message);
      pushToast("error", err.message || "Could not save changes.");
    } finally {
      setSaving(false);
    }
  }

  if (!auth || !auth.user) return null;

  const totalPages = Math.max(Math.ceil(total / limit), 1);
  const rangeStart = total === 0 ? 0 : (page - 1) * limit + 1;
  const rangeEnd = Math.min(page * limit, total);

  const statusConfirmMeta = statusConfirm ? STATUS_META[statusConfirm.status] : null;
  const isCancelling = statusConfirm?.status === "annule";

  const hasActiveFilters = !!(statusFilter || serviceFilter || search);

  return (
    <div className="min-h-screen flex bg-[#FAFCFE]">
      <Sidebar
        menu={menu}
        onLogout={() => {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
        }}
        mobileOpen={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
      />

      <main className="flex-1 min-w-0">
        <Header
          title="Appointments"
          subtitle={`${total} appointment${total === 1 ? "" : "s"} on record`}
          loading={loading}
          onMenuClick={() => setSidebarOpen(true)}
          onRefresh={fetchRdvs}
        />

        <div className="px-6 py-8 md:px-10">
          {/* Filter bar */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <div className="relative flex-1 min-w-[220px]">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5C6B6E]" size={15} />
              <input
                type="text"
                placeholder="Search by name or phone..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full rounded-xl border border-[#12232B]/12 bg-white pl-10 pr-4 py-2.5 text-sm text-[#12232B] placeholder:text-[#5C6B6E]/50 outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-colors"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[#12232B]/12 bg-white px-4 py-2.5 text-sm text-[#12232B] outline-none focus:border-[#2563EB] transition-colors"
            >
              <option value="">All ({stats.total})</option>
              <option value="en_attente">Pending ({stats.pending})</option>
              <option value="confirme">Confirmed ({stats.confirmed})</option>
              <option value="termine">Finished ({stats.finished})</option>
              <option value="annule">Cancelled ({stats.cancelled})</option>
            </select>

            <select
              value={serviceFilter}
              onChange={(e) => {
                setServiceFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[#12232B]/12 bg-white px-4 py-2.5 text-sm text-[#12232B] outline-none focus:border-[#2563EB] transition-colors"
            >
              <option value="">All services</option>
              {Object.entries(SERVICE_MAP).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-[#12232B]/12 bg-white px-4 py-2.5 text-sm text-[#12232B] outline-none focus:border-[#2563EB] transition-colors"
            >
              <option value="desc">Newest first</option>
              <option value="asc">Oldest first</option>
            </select>

            {hasActiveFilters && (
              <button
                onClick={() => {
                  setStatusFilter("");
                  setServiceFilter("");
                  setSearchInput("");
                  setSearch("");
                  setPage(1);
                }}
                className="text-sm font-medium text-[#5C6B6E] hover:text-[#12232B] transition-colors px-2"
              >
                Clear filters
              </button>
            )}
          </div>

          {errorMsg && (
            <div className="mb-6 rounded-xl border border-[#B2624A]/25 bg-[#F7E9E6] px-5 py-4 flex items-center justify-between">
              <p className="text-sm text-[#8A4331]">{errorMsg}</p>
              <button onClick={fetchRdvs} className="text-sm font-medium text-[#8A4331] hover:underline">
                Retry
              </button>
            </div>
          )}

          {/* List */}
          <div className="rounded-2xl bg-white/80 backdrop-blur-sm border border-white shadow-[0_10px_35px_rgba(18,35,43,0.06)] divide-y divide-[#12232B]/8">
            {loading && rdvs.length === 0 ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-5">
                  <div className="h-11 w-11 rounded-full bg-[#12232B]/8 animate-pulse shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-40 rounded bg-[#12232B]/8 animate-pulse" />
                    <div className="h-3 w-24 rounded bg-[#12232B]/8 animate-pulse" />
                  </div>
                </div>
              ))
            ) : rdvs.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-[#12232B] font-medium">No appointments found.</p>
                <p className="text-sm text-[#5C6B6E] mt-1">
                  {hasActiveFilters
                    ? "Try adjusting your search or filters."
                    : "New bookings will show up here as they come in."}
                </p>
              </div>
            ) : (
              rdvs.map((rdv) => (
                <div key={rdv.id} className="flex flex-wrap items-center gap-4 p-5">
                  <span className="h-11 w-11 rounded-full bg-[#EAF0FB] text-[#2563EB] font-serif text-sm flex items-center justify-center shrink-0">
                    {rdv.nom?.[0]?.toUpperCase()}
                    {rdv.prenom?.[0]?.toUpperCase()}
                  </span>

                  <div className="min-w-[180px] flex-1">
                    <p className="text-[#12232B] font-medium">
                      {rdv.prenom} {rdv.nom}
                    </p>
                    <p className="text-xs text-[#5C6B6E] mt-1">
                      {rdv.telephone} · {rdv.wilaya}
                    </p>
                  </div>

                  <div className="text-sm text-[#5C6B6E] min-w-[130px]">
                    {SERVICE_MAP[rdv.service_id] || `Service #${rdv.service_id}`}
                  </div>

                  <div className="text-xs text-[#5C6B6E] min-w-[90px]">{formatDate(rdv.created_at)}</div>

                  <div className="shrink-0">
                    <StatusSelect
                      value={rdv.status}
                      disabled={updatingId === rdv.id}
                      onChange={(status) => requestStatusChange(rdv, status)}
                    />
                  </div>

                  <div className="flex items-center gap-1 ml-auto shrink-0">
                    <button
                      onClick={() => setDetailTarget(rdv)}
                      title="View details"
                      className="flex items-center justify-center h-9 w-9 rounded-full text-[#5C6B6E] hover:bg-[#12232B]/5 hover:text-[#12232B] transition-colors duration-200"
                    >
                      <FiEye size={15} />
                    </button>
                    <button
                      onClick={() => openEdit(rdv)}
                      title={canEdit ? "Edit" : "Admins only"}
                      disabled={!canEdit}
                      className="flex items-center justify-center h-9 w-9 rounded-full text-[#5C6B6E] hover:bg-[#12232B]/5 hover:text-[#12232B] transition-colors duration-200 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed"
                    >
                      {canEdit ? <FiEdit2 size={15} /> : <FiLock size={15} />}
                    </button>
                    <button
                      onClick={() => setDeleteTarget(rdv)}
                      title="Delete"
                      className="flex items-center justify-center h-9 w-9 rounded-full text-[#B2624A] hover:bg-[#F7E9E6] transition-colors duration-200"
                    >
                      <FiTrash2 size={15} />
                    </button>
                  </div>
                </div>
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
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                  className="flex items-center justify-center h-9 w-9 rounded-full border border-[#12232B]/12 text-[#12232B] disabled:opacity-30 hover:bg-[#12232B]/5 transition-colors duration-200"
                >
                  <FiChevronLeft size={16} />
                </button>
                <span className="text-sm text-[#5C6B6E] px-2">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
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
      <Modal open={!!detailTarget} onClose={() => setDetailTarget(null)} title="Appointment Details">
        {detailTarget && (
          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-[#5C6B6E]">Patient</p>
              <p className="text-[#12232B] font-medium mt-1">
                {detailTarget.prenom} {detailTarget.nom}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#5C6B6E]">Phone</p>
                <p className="text-[#12232B] mt-1">{detailTarget.telephone}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-[#5C6B6E]">Wilaya</p>
                <p className="text-[#12232B] mt-1">{detailTarget.wilaya}</p>
              </div>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#5C6B6E]">Service</p>
              <p className="text-[#12232B] mt-1">
                {SERVICE_MAP[detailTarget.service_id] || `Service #${detailTarget.service_id}`}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#5C6B6E]">Status</p>
              <div className="mt-1.5">
                <StatusBadge status={detailTarget.status} />
              </div>
            </div>
            {detailTarget.message && (
              <div>
                <p className="text-xs uppercase tracking-wider text-[#5C6B6E]">Message</p>
                <p className="text-[#12232B] mt-1 leading-6 font-light">{detailTarget.message}</p>
              </div>
            )}
            <div>
              <p className="text-xs uppercase tracking-wider text-[#5C6B6E]">Submitted</p>
              <p className="text-[#12232B] mt-1">{formatDate(detailTarget.created_at)}</p>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => {
                  const rdv = detailTarget;
                  setDetailTarget(null);
                  openEdit(rdv);
                }}
                disabled={!canEdit}
                className="flex-1 rounded-xl border border-[#12232B]/15 px-6 py-3 text-[#12232B] font-medium hover:bg-[#12232B]/5 transition-colors duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
              >
                {canEdit ? "Edit" : "Admins only"}
              </button>
              <button
                onClick={() => setDetailTarget(null)}
                className="flex-1 rounded-xl bg-[#12232B] px-6 py-3 text-white font-medium hover:bg-[#0B161C] transition-colors duration-200"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit modal */}
      <Modal open={!!editTarget} onClose={closeEdit} title="Edit Appointment">
        {editTarget && editForm && (
          <form onSubmit={handleEditSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-wider text-[#5C6B6E]">First name</label>
                <input
                  type="text"
                  value={editForm.prenom}
                  onChange={(e) => updateEditField("prenom", e.target.value)}
                  className={`mt-1.5 w-full rounded-xl border px-4 py-2.5 text-sm text-[#12232B] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-colors ${
                    editErrors.prenom ? "border-[#B2624A]" : "border-[#12232B]/12"
                  }`}
                />
                {editErrors.prenom && <p className="text-xs text-[#B2624A] mt-1">{editErrors.prenom}</p>}
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-[#5C6B6E]">Last name</label>
                <input
                  type="text"
                  value={editForm.nom}
                  onChange={(e) => updateEditField("nom", e.target.value)}
                  className={`mt-1.5 w-full rounded-xl border px-4 py-2.5 text-sm text-[#12232B] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-colors ${
                    editErrors.nom ? "border-[#B2624A]" : "border-[#12232B]/12"
                  }`}
                />
                {editErrors.nom && <p className="text-xs text-[#B2624A] mt-1">{editErrors.nom}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs uppercase tracking-wider text-[#5C6B6E]">Phone</label>
                <input
                  type="text"
                  value={editForm.telephone}
                  onChange={(e) => updateEditField("telephone", e.target.value)}
                  className={`mt-1.5 w-full rounded-xl border px-4 py-2.5 text-sm text-[#12232B] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-colors ${
                    editErrors.telephone ? "border-[#B2624A]" : "border-[#12232B]/12"
                  }`}
                />
                {editErrors.telephone && (
                  <p className="text-xs text-[#B2624A] mt-1">{editErrors.telephone}</p>
                )}
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-[#5C6B6E]">Wilaya</label>
                <input
                  type="text"
                  value={editForm.wilaya}
                  onChange={(e) => updateEditField("wilaya", e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#12232B]/12 px-4 py-2.5 text-sm text-[#12232B] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-wider text-[#5C6B6E]">Service</label>
              <select
                value={editForm.service_id}
                onChange={(e) => updateEditField("service_id", Number(e.target.value))}
                className={`mt-1.5 w-full rounded-xl border px-4 py-2.5 text-sm text-[#12232B] outline-none focus:border-[#2563EB] transition-colors ${
                  editErrors.service_id ? "border-[#B2624A]" : "border-[#12232B]/12"
                }`}
              >
                {Object.entries(SERVICE_MAP).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs uppercase tracking-wider text-[#5C6B6E]">Message</label>
              <textarea
                rows={3}
                value={editForm.message}
                onChange={(e) => updateEditField("message", e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#12232B]/12 px-4 py-2.5 text-sm text-[#12232B] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-colors resize-none"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={closeEdit}
                disabled={saving}
                className="flex-1 rounded-xl border border-[#12232B]/15 px-6 py-3 text-[#12232B] font-medium hover:bg-[#12232B]/5 transition-colors duration-200 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-xl bg-[#12232B] px-6 py-3 text-white font-medium hover:bg-[#0B161C] transition-colors duration-200 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Status change confirm (covers confirm / complete / cancel) */}
      <Modal
        open={!!statusConfirm}
        onClose={() => setStatusConfirm(null)}
        title={isCancelling ? "Cancel Appointment" : "Update Status"}
      >
        <p className="text-[#5C6B6E] leading-6">
          Change the status for{" "}
          <span className="font-medium text-[#12232B]">
            {statusConfirm?.rdv.prenom} {statusConfirm?.rdv.nom}
          </span>{" "}
          to{" "}
          <span className="font-medium" style={{ color: statusConfirmMeta?.fg }}>
            {statusConfirmMeta?.label}
          </span>
          ?
        </p>
        <div className="flex gap-3 mt-6">
          <button
            onClick={() => setStatusConfirm(null)}
            className="flex-1 rounded-xl border border-[#12232B]/15 px-6 py-3 text-[#12232B] font-medium hover:bg-[#12232B]/5 transition-colors duration-200"
          >
            Cancel
          </button>
          <button
            onClick={handleStatusChange}
            className={`flex-1 rounded-xl px-6 py-3 text-white font-medium transition-colors duration-200 ${
              isCancelling ? "bg-[#B2624A] hover:bg-[#8A4331]" : "bg-[#12232B] hover:bg-[#0B161C]"
            }`}
          >
            Confirm
          </button>
        </div>
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Appointment">
        <p className="text-[#5C6B6E] leading-6">
          Delete the appointment for{" "}
          <span className="font-medium text-[#12232B]">
            {deleteTarget?.prenom} {deleteTarget?.nom}
          </span>
          ? This can't be undone.
        </p>
        <div className="flex gap-3 mt-6">
          <button
            onClick={() => setDeleteTarget(null)}
            className="flex-1 rounded-xl border border-[#12232B]/15 px-6 py-3 text-[#12232B] font-medium hover:bg-[#12232B]/5 transition-colors duration-200"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex-1 rounded-xl bg-[#B2624A] px-6 py-3 text-white font-medium disabled:opacity-60 hover:bg-[#8A4331] transition-colors duration-200"
          >
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </Modal>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}