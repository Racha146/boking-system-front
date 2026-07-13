
import { useState, useEffect, useCallback, useMemo, useRef, memo } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import {
  FiCalendar,
  FiGrid,
  FiSettings,
  FiUsers,
  FiKey,
  FiLogOut,
  FiCheck,
  FiShield,
  FiMonitor,
} from "react-icons/fi";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import Modal from "../components/Modal";
const API_BASE = import.meta.env.VITE_API_URL;// swap for your real route

function initials(username) {
  return username?.slice(0, 2).toUpperCase() || "??";
}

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

// navigator.userAgent is constant for the tab's lifetime — resolve once.
const DETECTED_BROWSER = (() => {
  const ua = navigator.userAgent;
  if (ua.includes("Edg")) return "Microsoft Edge";
  if (ua.includes("Chrome")) return "Chrome";
  if (ua.includes("Firefox")) return "Firefox";
  if (ua.includes("Safari")) return "Safari";
  return "Unknown browser";
})();

const SectionLabel = memo(function SectionLabel({ children }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <p className="text-xs uppercase tracking-wider text-[#5C6B6E]">{children}</p>
    </div>
  );
});

const Row = memo(function Row({ icon: Icon, title, description, action }) {
  return (
    <div className="flex items-center gap-4 p-5">
      <span className="flex items-center justify-center h-10 w-10 rounded-full bg-[#EAF3EC] text-[#6B9080] shrink-0">
        <Icon size={16} />
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-[#12232B] font-medium">{title}</p>
        {description && <p className="text-sm text-[#5C6B6E] mt-0.5">{description}</p>}
      </div>
      <div className="shrink-0">{action}</div>
    </div>
  );
});

export default function SettingsPage() {
  const navigate = useNavigate();
  const auth = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState(null);

  // Local optimistic copy of the editable profile fields, since useAuth
  // isn't refreshed by this component (see BACKEND TODO above).
  const [localUsername, setLocalUsername] = useState(null);

  // Profile modals
  const [editUsernameOpen, setEditUsernameOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [usernameValue, setUsernameValue] = useState("");
  const [passwordValue, setPasswordValue] = useState("");
  const [oldpasswordValue, setoldpasswordValue] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");

  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [lastlogin, setlastlogim] = useState("");
  const [datecreat, setdatecreat] = useState("");

  // Sign-out confirmation (destructive action, kept separate below)
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);

  const abortRef = useRef(null);

  useEffect(() => {
    if (!auth || !auth.user) navigate("/login", { replace: true });
  }, [auth, navigate]);

  const token = auth?.token;
  const user = auth?.user;
  const displayUsername = localUsername ?? user?.username;

  const menu = useMemo(
    () => [
      { label: "Dashboard", icon: FiGrid, to: "/dashboard" },
      { label: "Appointments", icon: FiCalendar, to: "/appointments" },
      ...(user?.role === "superadmin" ? [{ label: "Admins", icon: FiUsers, to: "/admins" }] : []),
      ...(user?.role === "superadmin" ? [{ label: "Audit Log", icon: FiShield, to: "/audit" }] : []),
      { label: "Settings", icon: FiSettings, to: "/settings" },
    ],
    [user?.role]
  );

  const authHeaders = useCallback(
    () => ({ Authorization: `Bearer ${token}`, "Content-Type": "application/json" }),
    [token]
  );

  const flashSaved = useCallback((msg) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(null), 3000);
  }, []);

  // --- Validation, before any request is sent ---
  const validateUsername = useCallback((value) => {
    const trimmed = value.trim();
    if (trimmed.length < 3) return "Username must be at least 3 characters.";
    if (!/^[a-zA-Z0-9_.]+$/.test(trimmed)) return "Only letters, numbers, '_' and '.' are allowed.";
    return null;
  }, []);

  const handleUpdateUsername = useCallback(
    async (e) => {
      e.preventDefault();
      const validationError = validateUsername(usernameValue);
      if (validationError) {
        setFormError(validationError);
        return;
      }

      setSubmitting(true);
      setFormError(null);
      try {
        const res = await fetch(`${API_BASE}/admins/${user.id}`, {
          method: "PUT",
          headers: authHeaders(),
          body: JSON.stringify({ newusername: usernameValue.trim() }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.message || "Could not update username");

        setLocalUsername(usernameValue.trim());
        setEditUsernameOpen(false);
        flashSaved("Username updated");
      } catch (err) {
        setFormError(err.message);
      } finally {
        setSubmitting(false);
      }
    },
    [usernameValue, user, authHeaders, validateUsername, flashSaved]
  );

  const handleChangePassword = useCallback(
    async (e) => {
      e.preventDefault();

      if (passwordValue !== passwordConfirm) {
        setFormError("Passwords do not match");
        return; // stop before hitting the network — original kept going here
      }

      setSubmitting(true);
      setFormError(null);
      try {
        const res = await fetch(`${API_BASE}/admins/${user.id}/password`, {
          method: "PUT",
          headers: authHeaders(),
          body: JSON.stringify({
            newpassword: passwordValue,
            oldpassword: oldpasswordValue,
            confirmpassword: passwordConfirm,
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.message || "Could not change password");

        setChangePasswordOpen(false);
        flashSaved("Password updated");
      } catch (err) {
        setFormError(err.message);
      } finally {
        setSubmitting(false);
      }
    },
    [passwordValue, passwordConfirm, oldpasswordValue, user, authHeaders, flashSaved]
  );

  const signOut = useCallback(() => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  }, [navigate]);

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    (async () => {
      try {
        const res = await fetch(`${API_BASE}/admins/me`, {
          headers: authHeaders(),
          signal: controller.signal,
        });
        const json = await res.json();
        setlastlogim(json.data.last_login);
        setdatecreat(json.data.created_at);
      } catch (err) {
        if (err.name !== "AbortError") console.log(err);
      }
    })();

    return () => controller.abort();
  }, [token, authHeaders]);

  const openEditUsername = useCallback(() => {
    setUsernameValue(displayUsername);
    setFormError(null);
    setEditUsernameOpen(true);
  }, [displayUsername]);

  const closeEditUsername = useCallback(() => setEditUsernameOpen(false), []);

  const openChangePassword = useCallback(() => {
    setPasswordValue("");
    setPasswordConfirm("");
    setoldpasswordValue("");
    setFormError(null);
    setChangePasswordOpen(true);
  }, []);

  const closeChangePassword = useCallback(() => setChangePasswordOpen(false), []);
  const openSignOutConfirm = useCallback(() => setSignOutConfirmOpen(true), []);
  const closeSignOutConfirm = useCallback(() => setSignOutConfirmOpen(false), []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);
  const openSidebar = useCallback(() => setSidebarOpen(true), []);
  const noop = useCallback(() => {}, []);

  const handleUsernameValueChange = useCallback((e) => setUsernameValue(e.target.value), []);
  const handleOldPasswordChange = useCallback((e) => setoldpasswordValue(e.target.value), []);
  const handlePasswordChange = useCallback((e) => setPasswordValue(e.target.value), []);
  const handlePasswordConfirmChange = useCallback((e) => setPasswordConfirm(e.target.value), []);

  if (!auth || !user) return null;

  return (
    <div className="min-h-screen flex bg-[#FAFCFE]">
      <Sidebar
        menu={menu}
        onLogout={signOut}
        mobileOpen={sidebarOpen}
        onCloseMobile={closeSidebar}
      />

      <main className="flex-1 min-w-0">
        <Header
          title="Settings"
          subtitle="Manage your account and security."
          loading={false}
          onMenuClick={openSidebar}
          onRefresh={noop}
        />

        <div className="max-w-3xl px-6 py-8 md:px-10">
          {savedNotice && (
            <div className="mb-6 flex items-center gap-2 rounded-xl border border-[#6B9080]/25 bg-[#EAF3EC] px-5 py-3">
              <FiCheck className="text-[#6B9080]" size={16} />
              <p className="text-sm text-[#3F5C52]">{savedNotice}</p>
            </div>
          )}

          {/* ---------------- Profile ---------------- */}
          <SectionLabel>Profile</SectionLabel>
          <div className="rounded-2xl bg-white/80 backdrop-blur-sm border border-white shadow-[0_10px_35px_rgba(18,35,43,0.06)] p-6 mb-10">
            <div className="flex items-center gap-4">
              <span className="h-16 w-16 rounded-full bg-[#EAF3EC] text-[#6B9080] font-serif text-xl flex items-center justify-center shrink-0">
                {initials(displayUsername)}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-serif text-xl text-[#12232B]">{displayUsername}</p>
                  <span
                    className={`text-[10px] tracking-wider uppercase font-semibold px-2.5 py-0.5 rounded-full ${
                      user.role === "superadmin"
                        ? "text-[#8A6D3B] bg-[#F3E9D4]"
                        : "text-[#5B7A73] bg-[#EAF3EC]"
                    }`}
                  >
                    {user.role === "superadmin" ? "Superadmin" : "Admin"}
                  </span>
                </div>
                <button
                  onClick={openEditUsername}
                  className="text-sm font-medium text-[#12232B] hover:underline mt-1"
                >
                  Edit username
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-[#12232B]/8">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#5C6B6E]">Last Login</p>
                <p className="text-[#12232B] mt-1">{formatDateTime(lastlogin)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-[#5C6B6E]">Account Created</p>
                <p className="text-[#12232B] mt-1">{formatDateTime(datecreat)}</p>
              </div>
            </div>
          </div>

          {/* ---------------- Security ---------------- */}
          <SectionLabel>Security</SectionLabel>
          <div className="rounded-2xl bg-white/80 backdrop-blur-sm border border-white shadow-[0_10px_35px_rgba(18,35,43,0.06)] divide-y divide-[#12232B]/8 mb-3">
            <Row
              icon={FiKey}
              title="Password"
              description="Last changed date isn't tracked yet"
              action={
                <button
                  onClick={openChangePassword}
                  className="text-sm font-medium text-[#12232B] hover:underline"
                >
                  Change
                </button>
              }
            />
            <Row
              icon={FiMonitor}
              title="This device"
              description={`${DETECTED_BROWSER} · Last login ${formatDateTime(lastlogin)}`}
              action={<span className="text-xs text-[#5C6B6E]">Active now</span>}
            />
          </div>

          {/* Danger zone — kept visually separate from regular settings */}
          <div className="rounded-2xl border border-[#B2624A]/20 bg-[#F7E9E6]/50 p-5 mb-10">
            <p className="text-sm font-medium text-[#8A4331] mb-1">Sign out</p>
            <p className="text-sm text-[#8A4331]/80 mb-4">
              You'll need to sign in again to access the dashboard on this device.
            </p>
            <button
              onClick={openSignOutConfirm}
              className="inline-flex items-center gap-2 rounded-xl bg-[#B2624A] px-5 py-2.5 text-sm text-white font-medium hover:bg-[#8A4331] transition-colors duration-200"
            >
              <FiLogOut size={15} />
              Sign Out
            </button>
          </div>
        </div>
      </main>

      {/* Edit username */}
      <Modal open={editUsernameOpen} onClose={closeEditUsername} title="Edit Username">
        <form onSubmit={handleUpdateUsername} className="space-y-5">
          <label className="block">
            <span className="text-sm font-medium text-[#12232B]">Username</span>
            <input
              type="text"
              required
              value={usernameValue}
              onChange={handleUsernameValueChange}
              className="mt-2 w-full rounded-xl border border-[#12232B]/12 bg-white px-4 py-3 text-[#12232B] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-colors"
            />
          </label>
          {formError && <p className="text-sm text-[#B2624A]">{formError}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#12232B] px-6 py-3.5 text-white font-medium disabled:opacity-60 hover:shadow-[0_10px_30px_rgba(18,35,43,0.2)] transition-all duration-300"
          >
            {submitting ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </Modal>

      {/* Change password */}
      <Modal open={changePasswordOpen} onClose={closeChangePassword} title="Change Password">
        <form onSubmit={handleChangePassword} className="space-y-5">
          <label className="block">
            <span className="text-sm font-medium text-[#12232B]">Current password</span>
            <input
              type="password"
              required
              value={oldpasswordValue}
              onChange={handleOldPasswordChange}
              className="mt-2 w-full rounded-xl border border-[#12232B]/12 bg-white px-4 py-3 text-[#12232B] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-colors"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-[#12232B]">New password</span>
            <input
              type="password"
              required
              value={passwordValue}
              onChange={handlePasswordChange}
              className="mt-2 w-full rounded-xl border border-[#12232B]/12 bg-white px-4 py-3 text-[#12232B] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-colors"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-[#12232B]">Confirm new password</span>
            <input
              type="password"
              required
              value={passwordConfirm}
              onChange={handlePasswordConfirmChange}
              className="mt-2 w-full rounded-xl border border-[#12232B]/12 bg-white px-4 py-3 text-[#12232B] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-colors"
            />
          </label>
          {formError && <p className="text-sm text-[#B2624A]">{formError}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#12232B] px-6 py-3.5 text-white font-medium disabled:opacity-60 hover:shadow-[0_10px_30px_rgba(18,35,43,0.2)] transition-all duration-300"
          >
            {submitting ? "Updating..." : "Update Password"}
          </button>
        </form>
      </Modal>

      {/* Sign-out confirmation — destructive action kept behind a confirm step */}
      <Modal open={signOutConfirmOpen} onClose={closeSignOutConfirm} title="Sign Out">
        <p className="text-[#5C6B6E] leading-6">
          Are you sure you want to sign out of this device?
        </p>
        <div className="flex gap-3 mt-6">
          <button
            onClick={closeSignOutConfirm}
            className="flex-1 rounded-xl border border-[#12232B]/15 px-6 py-3 text-[#12232B] font-medium hover:bg-[#12232B]/5 transition-colors duration-200"
          >
            Cancel
          </button>
          <button
            onClick={signOut}
            className="flex-1 rounded-xl bg-[#B2624A] px-6 py-3 text-white font-medium hover:bg-[#8A4331] transition-colors duration-200"
          >
            Sign Out
          </button>
        </div>
      </Modal>
    </div>
  );
}