import {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
  useDeferredValue,
  memo,
} from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import {
  FiCalendar,
  FiGrid,
  FiSettings,
  FiUsers,
  FiPlus,
  FiEdit2,
  FiKey,
  FiTrash2,
  FiPower,
  FiShield,
  FiCheckCircle,
  FiXCircle,
  FiAlertTriangle,
  FiX,
  FiSearch,
  FiUserCheck,
  FiInbox,
} from "react-icons/fi";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import Modal from "../components/Modal";

const API_BASE = import.meta.env.VITE_API_URL; // swap for your real route

// Static, module-scope data — created once instead of every render.
const MENU = [
  { label: "Dashboard", icon: FiGrid, to: "/dashboard" },
  { label: "Appointments", icon: FiCalendar, to: "/appointments" },
  { label: "Admins", icon: FiUsers, to: "/admins" },
  { label: "Audit Log", icon: FiShield, to: "/audit" },
  { label: "Settings", icon: FiSettings, to: "/settings" },
];

const STATUS_FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "inactive", label: "Inactive" },
];

function initials(username) {
  return username?.slice(0, 2).toUpperCase() || "??";
}

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  year: "numeric",
  month: "short",
  day: "numeric",
});

function formatDate(value) {
  if (!value) return "—";
  return dateFormatter.format(new Date(value));
}

// ---------------------------------------------------------------------------
// Shared design primitives (memoized — pure, presentational, re-render only
// when their own props change instead of on every parent state update)
// ---------------------------------------------------------------------------

const INPUT_CLS =
  "mt-2 w-full rounded-xl border border-[#12232B]/12 bg-white px-4 py-3 text-[#12232B] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-colors";

const FIELD_LABEL_CLS = "text-sm font-medium text-[#12232B]";

const RoleBadge = memo(function RoleBadge({ isSuper }) {
  if (!isSuper) {
    return (
      <span className="inline-flex items-center text-[10px] tracking-wider uppercase font-semibold text-[#5C6B6E] bg-[#12232B]/5 px-2.5 py-1 rounded-full">
        Admin
      </span>
    );
  }
  return (
    <span className="inline-flex items-center text-[10px] tracking-wider uppercase font-semibold text-[#8A6D3B] bg-[#F3E9D4] px-2.5 py-1 rounded-full">
      Superadmin
    </span>
  );
});

const StatusBadge = memo(function StatusBadge({ inactive }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full ${
        inactive ? "text-[#8A4331] bg-[#F7E9E6]" : "text-[#3F5C51] bg-[#EAF3EC]"
      }`}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: inactive ? "#B2624A" : "#6B9080" }}
      />
      {inactive ? "Inactive" : "Active"}
    </span>
  );
});

const ActionButton = memo(function ActionButton({ icon: Icon, title, onClick, tone = "neutral" }) {
  const toneCls =
    tone === "danger"
      ? "text-[#5C6B6E] hover:bg-[#F7E9E6] hover:text-[#B2624A]"
      : tone === "warning"
      ? "text-[#5C6B6E] hover:bg-[#F3E9D4] hover:text-[#8A6D3B]"
      : "text-[#5C6B6E] hover:bg-[#12232B]/5 hover:text-[#12232B]";
  return (
    <button
      onClick={onClick}
      title={title}
      aria-label={title}
      className={`flex items-center justify-center h-9 w-9 rounded-full transition-colors duration-200 ${toneCls}`}
    >
      <Icon size={15} />
    </button>
  );
});

const StatChip = memo(function StatChip({ label, value, color }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-white bg-white/70 backdrop-blur-sm px-4 py-2.5 shadow-[0_4px_16px_rgba(18,35,43,0.04)]">
      <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
      <span className="text-lg font-serif text-[#12232B] leading-none">{value}</span>
      <span className="text-xs text-[#5C6B6E] leading-none">{label}</span>
    </div>
  );
});

// ---------------------------------------------------------------------------
// Toast / Snackbar system
// ---------------------------------------------------------------------------

const TOAST_STYLES = {
  success: {
    icon: FiCheckCircle,
    iconColor: "#6B9080",
    bg: "#EAF3EC",
    border: "rgba(107,144,128,0.25)",
    text: "#3F5C51",
  },
  error: {
    icon: FiXCircle,
    iconColor: "#B2624A",
    bg: "#F7E9E6",
    border: "rgba(178,98,74,0.25)",
    text: "#8A4331",
  },
  info: {
    icon: FiAlertTriangle,
    iconColor: "#8A6D3B",
    bg: "#F3E9D4",
    border: "rgba(138,109,59,0.25)",
    text: "#6B5427",
  },
};

const ToastStack = memo(function ToastStack({ toasts, onDismiss }) {
  if (toasts.length === 0) return null;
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
});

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
// Confirmation card copy for every sensitive action
// ---------------------------------------------------------------------------

const CONFIRM_COPY = {
  delete: (admin) => ({
    title: "Delete Admin",
    body: (
      <>
        Are you sure you want to delete{" "}
        <span className="font-medium text-[#12232B]">{admin?.username}</span>?
        This can't be undone.
      </>
    ),
    confirmLabel: "Delete",
    confirmingLabel: "Deleting...",
    tone: "danger",
  }),
  deactivate: (admin) => ({
    title: "Deactivate Admin",
    body: (
      <>
        Are you sure you want to deactivate{" "}
        <span className="font-medium text-[#12232B]">{admin?.username}</span>?
        They will immediately lose dashboard access.
      </>
    ),
    confirmLabel: "Deactivate",
    confirmingLabel: "Deactivating...",
    tone: "danger",
  }),
  activate: (admin) => ({
    title: "Activate Admin",
    body: (
      <>
        Are you sure you want to activate{" "}
        <span className="font-medium text-[#12232B]">{admin?.username}</span>?
        They will regain dashboard access.
      </>
    ),
    confirmLabel: "Activate",
    confirmingLabel: "Activating...",
    tone: "default",
  }),
  password: (admin) => ({
    title: "Change Password",
    body: (
      <>
        Are you sure you want to change the password for{" "}
        <span className="font-medium text-[#12232B]">{admin?.username}</span>?
        They'll need the new password to sign in next time.
      </>
    ),
    confirmLabel: "Change Password",
    confirmingLabel: "Updating...",
    tone: "default",
  }),
  editUsername: (admin) => ({
    title: "Update Username",
    body: (
      <>
        Are you sure you want to change the username for{" "}
        <span className="font-medium text-[#12232B]">{admin?.username}</span>?
      </>
    ),
    confirmLabel: "Save Changes",
    confirmingLabel: "Saving...",
    tone: "default",
  }),
};

// ---------------------------------------------------------------------------
// Table row — memoized so typing in search / toast updates / unrelated state
// changes don't force every row in the list to re-render.
// ---------------------------------------------------------------------------

const AdminRow = memo(function AdminRow({
  admin,
  isSelf,
  onEdit,
  onPassword,
  onToggleStatus,
  onDelete,
}) {
  const isSuper = admin.role === "superadmin";
  const inactive = admin.status === "inactive";

  return (
    <div className="grid grid-cols-[44px_1fr_auto] md:grid-cols-[56px_1fr_130px_110px_190px_150px] gap-4 items-center px-5 py-4 hover:bg-[#12232B]/[0.015] transition-colors duration-150">
      <span className="h-11 w-11 rounded-full bg-[#EAF3EC] text-[#6B9080] font-serif text-sm flex items-center justify-center shrink-0">
        {initials(admin.username)}
      </span>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-[#12232B] font-medium truncate">{admin.username}</p>
          {isSelf && (
            <span className="text-[10px] tracking-wider uppercase font-semibold text-[#5B7A73] bg-[#EAF3EC] px-2.5 py-0.5 rounded-full shrink-0">
              You
            </span>
          )}
          {/* role + status inline on mobile only */}
          <span className="md:hidden">
            <RoleBadge isSuper={isSuper} />
          </span>
          <span className="md:hidden">
            <StatusBadge inactive={inactive} />
          </span>
        </div>
        <p className="text-xs text-[#5C6B6E] mt-1">
          Created {formatDate(admin.created_at)} · Last login {formatDate(admin.last_login)}
        </p>
      </div>

      <div className="hidden md:flex">
        <RoleBadge isSuper={isSuper} />
      </div>

      <div className="hidden md:flex">
        <StatusBadge inactive={inactive} />
      </div>

      <div className="hidden md:block text-xs text-[#5C6B6E]">
        Created {formatDate(admin.created_at)}
        <br />
        Last login {formatDate(admin.last_login)}
      </div>

      <div className="flex items-center gap-1 justify-self-end md:justify-end">
        <ActionButton icon={FiEdit2} title="Edit username" onClick={() => onEdit(admin)} />
        <ActionButton icon={FiKey} title="Change password" onClick={() => onPassword(admin)} />
        {!isSuper && (
          <ActionButton
            icon={FiPower}
            title={inactive ? "Activate" : "Deactivate"}
            tone="warning"
            onClick={() => onToggleStatus(admin)}
          />
        )}
        {!isSuper && !isSelf && (
          <ActionButton icon={FiTrash2} title="Delete" tone="danger" onClick={() => onDelete(admin)} />
        )}
      </div>
    </div>
  );
});

export default function AdminsPage() {
  const navigate = useNavigate();
  const auth = useAuth();
  const { toasts, push: pushToast, dismiss: dismissToast } = useToasts();

  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Search & filter (UI-only, client-side)
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | active | inactive
  // Defers filtering to a low-priority render so keystrokes never feel blocked,
  // even if the admin list grows large.
  const deferredSearch = useDeferredValue(search);

  // Modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // admin object or null
  const [passwordTarget, setPasswordTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Confirmation card state: { type: 'delete'|'deactivate'|'activate'|'password'|'editUsername', admin }
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmSubmitting, setConfirmSubmitting] = useState(false);

  // Form state
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [editUsername, setEditUsername] = useState("");
  const [changePw, setChangePw] = useState("");
  const [oldPw, setOldPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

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
  const currentUserId = auth?.user?.id;

  const authHeaders = useCallback(
    () => ({
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    }),
    [token]
  );

  // Fetch is cancellable: switching tokens fast or unmounting mid-request no
  // longer risks a stale response overwriting newer state or setting state
  // on an unmounted component.
  const fetchAdmins = useCallback(
    async (signal) => {
      if (!token) return;
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await fetch(`${API_BASE}/admins`, { headers: authHeaders(), signal });
        const json = await res.json();

        if (res.status === 401) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }
        if (!res.ok) throw new Error(json.message || "Request failed");

        setAdmins(json.data || []);
      } catch (err) {
        if (err.name === "AbortError") return;
        setErrorMsg(err.message);
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [token, authHeaders, navigate]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchAdmins(controller.signal);
    return () => controller.abort();
  }, [fetchAdmins]);

  const refresh = useCallback(() => fetchAdmins(), [fetchAdmins]);

  // ---- Actions ----

  const handleCreate = useCallback(
    async (e) => {
      e.preventDefault();
      setSubmitting(true);
      setFormError(null);
      try {
        const res = await fetch(`${API_BASE}/admins`, {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify({ username: newUsername, password: newPassword }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.message || "Could not create admin");

        setCreateOpen(false);
        setNewUsername("");
        setNewPassword("");
        pushToast("success", `Admin "${json?.data?.username || newUsername}" was created.`);
        refresh();
      } catch (err) {
        setFormError(err.message);
        pushToast("error", err.message || "Could not create admin.");
      } finally {
        setSubmitting(false);
      }
    },
    [authHeaders, newUsername, newPassword, pushToast, refresh]
  );

  // Edit username -> opens a confirmation card first
  const requestUpdateUsername = useCallback(
    (e) => {
      e.preventDefault();
      if (!editUsername.trim()) return;
      setConfirmAction({ type: "editUsername", admin: editTarget });
    },
    [editUsername, editTarget]
  );

  const handleUpdateUsername = useCallback(async () => {
    setConfirmSubmitting(true);
    setFormError(null);
    try {
      const res = await fetch(`${API_BASE}/admins/${editTarget.id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ newusername: editUsername }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Could not update username");

      pushToast("success", `Username updated to "${editUsername}".`);
      setEditTarget(null);
      setConfirmAction(null);
      refresh();
    } catch (err) {
      setFormError(err.message);
      pushToast("error", err.message || "Could not update username.");
      setConfirmAction(null);
    } finally {
      setConfirmSubmitting(false);
    }
  }, [editTarget, editUsername, authHeaders, pushToast, refresh]);

  // Change password -> opens a confirmation card first
  const requestChangePassword = useCallback(
    (e) => {
      e.preventDefault();
      if (!changePw || !oldPw) return;
      setConfirmAction({ type: "password", admin: passwordTarget });
    },
    [changePw, oldPw, passwordTarget]
  );

  const handleChangePassword = useCallback(async () => {
    setConfirmSubmitting(true);
    setFormError(null);
    try {
      const res = await fetch(`${API_BASE}/admins/${passwordTarget.id}/password`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({
          newpassword: changePw,
          confirmpassword: confirmPw,
          oldpassword: oldPw,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Could not change password");

      pushToast("success", `Password updated for "${passwordTarget.username}".`);
      setPasswordTarget(null);
      setChangePw("");
      setOldPw("");
      setConfirmPw("");
      setConfirmAction(null);
    } catch (err) {
      setFormError(err.message);
      pushToast("error", err.message || "Could not change password.");
      setConfirmAction(null);
    } finally {
      setConfirmSubmitting(false);
    }
  }, [passwordTarget, changePw, confirmPw, oldPw, authHeaders, pushToast]);

  // Activate/deactivate -> opens a confirmation card first
  const requestToggleStatus = useCallback((admin) => {
    const type = admin.status === "inactive" ? "activate" : "deactivate";
    setConfirmAction({ type, admin });
  }, []);

  const handleToggleStatus = useCallback(async () => {
    const admin = confirmAction.admin;
    const action = admin.status === "inactive" ? "activate" : "deactivate";
    setConfirmSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/admins/${admin.id}/${action}`, {
        method: "PUT",
        headers: authHeaders(),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Could not update status");

      pushToast(
        "success",
        `"${admin.username}" was ${action === "activate" ? "activated" : "deactivated"}.`
      );
      setConfirmAction(null);
      refresh();
    } catch (err) {
      setErrorMsg(err.message);
      pushToast("error", err.message || "Could not update status.");
      setConfirmAction(null);
    } finally {
      setConfirmSubmitting(false);
    }
  }, [confirmAction, authHeaders, pushToast, refresh]);

  const requestDelete = useCallback((admin) => {
    setDeleteTarget(admin);
    setFormError(null);
  }, []);

  const handleDelete = useCallback(async () => {
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/admins/${deleteTarget.id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Could not delete admin");

      pushToast("success", `"${deleteTarget.username}" was deleted.`);
      setDeleteTarget(null);
      refresh();
    } catch (err) {
      setFormError(err.message);
      pushToast("error", err.message || "Could not delete admin.");
    } finally {
      setSubmitting(false);
    }
  }, [deleteTarget, authHeaders, pushToast, refresh]);

  const handleConfirm = useCallback(() => {
    if (!confirmAction) return;
    if (confirmAction.type === "editUsername") return handleUpdateUsername();
    if (confirmAction.type === "password") return handleChangePassword();
    if (confirmAction.type === "deactivate" || confirmAction.type === "activate")
      return handleToggleStatus();
  }, [confirmAction, handleUpdateUsername, handleChangePassword, handleToggleStatus]);

  // Stable per-row callbacks. Because these never change identity, AdminRow's
  // memo() actually prevents re-renders instead of being defeated by a fresh
  // inline closure on every parent render.
  const openEdit = useCallback((admin) => {
    setEditTarget(admin);
    setEditUsername(admin.username);
    setFormError(null);
  }, []);

  const openPassword = useCallback((admin) => {
    setPasswordTarget(admin);
    setChangePw("");
    setOldPw("");
    setConfirmPw("");
    setFormError(null);
  }, []);

  // ---- Derived data (UI-only; does not touch backend state) ----

  const stats = useMemo(() => {
    const total = admins.length;
    const active = admins.filter((a) => a.status !== "inactive").length;
    const superadmins = admins.filter((a) => a.role === "superadmin").length;
    return { total, active, superadmins };
  }, [admins]);

  const filteredAdmins = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return admins.filter((a) => {
      const matchesSearch = !q || a.username?.toLowerCase().includes(q);
      const inactive = a.status === "inactive";
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && !inactive) ||
        (statusFilter === "inactive" && inactive);
      return matchesSearch && matchesStatus;
    });
  }, [admins, deferredSearch, statusFilter]);

  const confirmCopy = useMemo(
    () => (confirmAction ? CONFIRM_COPY[confirmAction.type](confirmAction.admin) : null),
    [confirmAction]
  );

  if (!auth || !auth.user || auth.user.role !== "superadmin") return null;

  const isFiltering = search.trim() !== "" || statusFilter !== "all";

  return (
    <div className="min-h-screen flex bg-[#FAFCFE]">
      <Sidebar
        menu={MENU}
        onLogout={() => {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
        }}
        mobileOpen={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
      />

      <main className="flex-1 min-w-0">
        <Header
          title="Admins"
          subtitle={`${admins.length} team member${admins.length === 1 ? "" : "s"} with dashboard access`}
          loading={loading}
          onMenuClick={() => setSidebarOpen(true)}
          onRefresh={refresh}
        />

        <div className="px-6 py-8 md:px-10">
          {/* Stat chips */}
          <div className="flex flex-wrap gap-3 mb-6">
            <StatChip label="Total admins" value={stats.total} color="#12232B" />
            <StatChip label="Active" value={stats.active} color="#6B9080" />
            <StatChip label="Superadmins" value={stats.superadmins} color="#8A6D3B" />
          </div>

          {/* Toolbar: search, filter, primary action */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
            <div className="flex flex-1 flex-col sm:flex-row gap-3 sm:max-w-xl">
              <div className="relative flex-1">
                <FiSearch
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#5C6B6E]"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by username..."
                  className="w-full rounded-xl border border-[#12232B]/12 bg-white pl-11 pr-4 py-2.5 text-sm text-[#12232B] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-colors"
                />
              </div>
              <div className="flex rounded-xl border border-[#12232B]/12 bg-white p-1 shrink-0">
                {STATUS_FILTERS.map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => setStatusFilter(opt.key)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors duration-200 ${
                      statusFilter === opt.key
                        ? "bg-[#12232B] text-white"
                        : "text-[#5C6B6E] hover:bg-[#12232B]/5"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#12232B] px-5 py-3 text-sm text-white font-medium tracking-wide hover:shadow-[0_10px_30px_rgba(18,35,43,0.2)] hover:-translate-y-0.5 transition-all duration-300 shrink-0"
            >
              <FiPlus size={16} />
              New Admin
            </button>
          </div>

          {errorMsg && (
            <div className="mb-6 rounded-xl border border-[#B2624A]/25 bg-[#F7E9E6] px-5 py-4 flex items-center justify-between">
              <p className="text-sm text-[#8A4331]">{errorMsg}</p>
              <button onClick={refresh} className="text-sm font-medium text-[#8A4331] hover:underline">
                Retry
              </button>
            </div>
          )}

          <div className="rounded-2xl bg-white/80 backdrop-blur-sm border border-white shadow-[0_10px_35px_rgba(18,35,43,0.06)] overflow-hidden">
            {/* Column headers — desktop only */}
            {!(loading && admins.length === 0) && admins.length > 0 && (
              <div className="hidden md:grid md:grid-cols-[56px_1fr_130px_110px_190px_150px] gap-4 items-center px-5 py-3 border-b border-[#12232B]/8 bg-[#12232B]/[0.02] text-[11px] font-semibold uppercase tracking-wider text-[#5C6B6E]">
                <span />
                <span>Admin</span>
                <span>Role</span>
                <span>Status</span>
                <span>Activity</span>
                <span className="text-right">Actions</span>
              </div>
            )}

            <div className="divide-y divide-[#12232B]/8">
              {loading && admins.length === 0 ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 p-5">
                    <div className="h-11 w-11 rounded-full bg-[#12232B]/8 animate-pulse shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 w-32 rounded bg-[#12232B]/8 animate-pulse" />
                      <div className="h-3 w-20 rounded bg-[#12232B]/8 animate-pulse" />
                    </div>
                    <div className="hidden md:block h-6 w-20 rounded-full bg-[#12232B]/8 animate-pulse" />
                    <div className="hidden md:block h-6 w-16 rounded-full bg-[#12232B]/8 animate-pulse" />
                  </div>
                ))
              ) : admins.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 py-16 px-8 text-center">
                  <span className="h-14 w-14 rounded-full bg-[#12232B]/5 flex items-center justify-center">
                    <FiUsers size={22} className="text-[#5C6B6E]" />
                  </span>
                  <p className="text-[#12232B] font-medium">No admins yet</p>
                  <p className="text-sm text-[#5C6B6E] max-w-xs">
                    Add your first team member to give them dashboard access.
                  </p>
                  <button
                    onClick={() => setCreateOpen(true)}
                    className="mt-2 inline-flex items-center gap-2 rounded-xl bg-[#12232B] px-5 py-2.5 text-sm text-white font-medium hover:shadow-[0_10px_30px_rgba(18,35,43,0.2)] transition-all duration-300"
                  >
                    <FiPlus size={15} />
                    New Admin
                  </button>
                </div>
              ) : filteredAdmins.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 py-16 px-8 text-center">
                  <span className="h-14 w-14 rounded-full bg-[#12232B]/5 flex items-center justify-center">
                    <FiInbox size={22} className="text-[#5C6B6E]" />
                  </span>
                  <p className="text-[#12232B] font-medium">No matches found</p>
                  <p className="text-sm text-[#5C6B6E] max-w-xs">
                    Try a different search term or clear the status filter.
                  </p>
                  <button
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("all");
                    }}
                    className="mt-2 text-sm font-medium text-[#2563EB] hover:underline"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                filteredAdmins.map((admin) => (
                  <AdminRow
                    key={admin.id}
                    admin={admin}
                    isSelf={admin.id === currentUserId}
                    onEdit={openEdit}
                    onPassword={openPassword}
                    onToggleStatus={requestToggleStatus}
                    onDelete={requestDelete}
                  />
                ))
              )}
            </div>
          </div>

          {!loading && admins.length > 0 && (
            <p className="text-xs text-[#5C6B6E] mt-4">
              Showing {filteredAdmins.length} of {admins.length} admin{admins.length === 1 ? "" : "s"}
              {isFiltering ? " (filtered)" : ""}
            </p>
          )}
        </div>
      </main>

      {/* Create admin */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New Admin">
        <form onSubmit={handleCreate} className="space-y-5">
          <label className="block">
            <span className={FIELD_LABEL_CLS}>Username</span>
            <input
              type="text"
              required
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              className={INPUT_CLS}
            />
          </label>
          <label className="block">
            <span className={FIELD_LABEL_CLS}>Password</span>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={INPUT_CLS}
            />
          </label>
          {formError && <p className="text-sm text-[#B2624A]">{formError}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#12232B] px-6 py-3.5 text-white font-medium disabled:opacity-60 hover:shadow-[0_10px_30px_rgba(18,35,43,0.2)] transition-all duration-300"
          >
            {submitting ? "Creating..." : "Create Admin"}
          </button>
        </form>
      </Modal>

      {/* Edit username -> routes through confirmation card */}
      <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Username">
        <form onSubmit={requestUpdateUsername} className="space-y-5">
          <label className="block">
            <span className={FIELD_LABEL_CLS}>New username</span>
            <input
              type="text"
              required
              value={editUsername}
              onChange={(e) => setEditUsername(e.target.value)}
              className={INPUT_CLS}
            />
          </label>
          {formError && <p className="text-sm text-[#B2624A]">{formError}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#12232B] px-6 py-3.5 text-white font-medium disabled:opacity-60 hover:shadow-[0_10px_30px_rgba(18,35,43,0.2)] transition-all duration-300"
          >
            Save Changes
          </button>
        </form>
      </Modal>

      {/* Change password -> routes through confirmation card */}
      <Modal open={!!passwordTarget} onClose={() => setPasswordTarget(null)} title="Change Password">
        <form onSubmit={requestChangePassword} className="space-y-5">
          <label className="block">
            <span className={FIELD_LABEL_CLS}>Current password for {passwordTarget?.username}</span>
            <input
              type="password"
              required
              value={oldPw}
              onChange={(e) => setOldPw(e.target.value)}
              className={INPUT_CLS}
            />
          </label>
          <label className="block">
            <span className={FIELD_LABEL_CLS}>New password for {passwordTarget?.username}</span>
            <input
              type="password"
              required
              value={changePw}
              onChange={(e) => setChangePw(e.target.value)}
              className={INPUT_CLS}
            />
          </label>
          <label className="block">
            <span className={FIELD_LABEL_CLS}>Confirm new password</span>
            <input
              type="password"
              required
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              className={INPUT_CLS}
            />
          </label>
          {formError && <p className="text-sm text-[#B2624A]">{formError}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#12232B] px-6 py-3.5 text-white font-medium disabled:opacity-60 hover:shadow-[0_10px_30px_rgba(18,35,43,0.2)] transition-all duration-300"
          >
            Update Password
          </button>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Admin">
        <div className="flex items-start gap-3 mb-1">
          <span className="mt-0.5 shrink-0 h-9 w-9 rounded-full bg-[#F7E9E6] flex items-center justify-center">
            <FiAlertTriangle size={16} className="text-[#B2624A]" />
          </span>
          <p className="text-[#5C6B6E] leading-6 pt-1.5">
            Are you sure you want to delete{" "}
            <span className="font-medium text-[#12232B]">{deleteTarget?.username}</span>?
            This can't be undone.
          </p>
        </div>
        {formError && <p className="text-sm text-[#B2624A] mt-3">{formError}</p>}
        <div className="flex gap-3 mt-6">
          <button
            onClick={() => setDeleteTarget(null)}
            className="flex-1 rounded-xl border border-[#12232B]/15 px-6 py-3 text-[#12232B] font-medium hover:bg-[#12232B]/5 transition-colors duration-200"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            disabled={submitting}
            className="flex-1 rounded-xl bg-[#B2624A] px-6 py-3 text-white font-medium disabled:opacity-60 hover:bg-[#8A4331] transition-colors duration-200"
          >
            {submitting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </Modal>

      {/* Generic confirmation card for every other sensitive action:
          deactivate / activate / change password / edit username */}
      <Modal
        open={!!confirmAction}
        onClose={() => (confirmSubmitting ? null : setConfirmAction(null))}
        title={confirmCopy?.title || ""}
      >
        <div className="flex items-start gap-3 mb-1">
          <span
            className="mt-0.5 shrink-0 h-9 w-9 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: confirmCopy?.tone === "danger" ? "#F7E9E6" : "#EAF3EC",
            }}
          >
            {confirmCopy?.tone === "danger" ? (
              <FiAlertTriangle size={16} className="text-[#B2624A]" />
            ) : (
              <FiUserCheck size={16} className="text-[#6B9080]" />
            )}
          </span>
          <p className="text-[#5C6B6E] leading-6 pt-1.5">{confirmCopy?.body}</p>
        </div>
        {formError && <p className="text-sm text-[#B2624A] mt-3">{formError}</p>}
        <div className="flex gap-3 mt-6">
          <button
            onClick={() => setConfirmAction(null)}
            disabled={confirmSubmitting}
            className="flex-1 rounded-xl border border-[#12232B]/15 px-6 py-3 text-[#12232B] font-medium hover:bg-[#12232B]/5 transition-colors duration-200 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={confirmSubmitting}
            className={`flex-1 rounded-xl px-6 py-3 text-white font-medium disabled:opacity-60 transition-colors duration-200 ${
              confirmCopy?.tone === "danger"
                ? "bg-[#B2624A] hover:bg-[#8A4331]"
                : "bg-[#12232B] hover:bg-[#0B161C]"
            }`}
          >
            {confirmSubmitting ? confirmCopy?.confirmingLabel : confirmCopy?.confirmLabel}
          </button>
        </div>
      </Modal>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}