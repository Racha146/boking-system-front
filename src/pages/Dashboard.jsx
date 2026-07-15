import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import {
  FiCalendar,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiCheckSquare,
  FiUsers,
  FiGrid,
  FiSettings,
  FiShield,
} from "react-icons/fi";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import StatCard from "../components/Statcard";
import StatusBreakdown from "../components/Statusbreakdown";

const API_URL = import.meta.env.VITE_API_URL;


const baseMenu = [
  { label: "Dashboard", icon: FiGrid, to: "/dashboard" },
  { label: "Appointments", icon: FiCalendar, to: "/appointments" },
  { label: "Settings", icon: FiSettings, to: "/settings" },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const auth = useAuth();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Redirect belongs in an effect, not the render body — calling
  // navigate() directly while rendering is a side effect during render
  // and can fire before the router is ready to handle it.
  useEffect(() => {
    if (!auth || !auth.user) {
      navigate("/login", { replace: true });
    }
  }, [auth, navigate]);

  const token = auth?.token;
  const role = auth?.user?.role;

  const menu =
    role === "superadmin"
      ? [...baseMenu.slice(0, 2), { label: "Admins", icon: FiUsers, to: "/admins" },{ label: "Audit Log", icon: FiShield, to: "/audit" }, ...baseMenu.slice(2)]
      : baseMenu;

  async function fetchStats() {
    if (!token) return;
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch(`${API_URL}/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();

      if (res.status === 401) {
        localStorage.removeItem("token");
        navigate("/login", { replace: true });
        return;
      }

      if (!res.ok) {
        throw new Error(json.message || "Request failed");
      }

      const data = json.data;
      setStats({
        totalRdv: data.totalRdv ?? 0,
        pending: data.pending ?? 0,
        confirmed: data.confirmed ?? 0,
        cancelled: data.cancelled ?? 0,
        finished: data.finished ?? 0,
        admins: data.admins ?? 0,
      });
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  function logout() {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  }

  // Don't render the dashboard body while the redirect above is in flight.
  if (!auth || !auth.user) return null;

  const baseCards = stats
    ? [
        { label: "Total Appointments", value: stats.totalRdv, icon: FiCalendar, accent: { bg: "#EAF0FB", fg: "#2563EB" } },
        { label: "Pending", value: stats.pending, icon: FiClock, accent: { bg: "#F7EFE1", fg: "#B8924A" } },
        { label: "Confirmed", value: stats.confirmed, icon: FiCheckCircle, accent: { bg: "#EAF3EC", fg: "#6B9080" } },
        { label: "Cancelled", value: stats.cancelled, icon: FiXCircle, accent: { bg: "#F7E9E6", fg: "#B2624A" } },
        { label: "Finished", value: stats.finished, icon: FiCheckSquare, accent: { bg: "#E9EEF0", fg: "#12232B" } },
      ]
    : [];

  const cards =
    role === "superadmin" && stats
      ? [...baseCards, { label: "Admins", value: stats.admins, icon: FiUsers, accent: { bg: "#E4F4F8", fg: "#06B6D4" } }]
      : baseCards;

  const total = stats?.totalRdv || 0;
  const segments = stats
    ? [
        { label: "Pending", value: stats.pending, color: "#C9A875" },
        { label: "Confirmed", value: stats.confirmed, color: "#6B9080" },
        { label: "Cancelled", value: stats.cancelled, color: "#B2624A" },
        { label: "Finished", value: stats.finished, color: "#12232B" },
      ]
    : [];

  const skeletonCount = role === "superadmin" ? 6 : 5;

  return (
    <div className="min-h-screen flex bg-[#FAFCFE]">
      <Sidebar
        menu={menu}
        onLogout={logout}
        mobileOpen={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
      />

      <main className="flex-1 min-w-0">
        <Header
          title="Dashboard"
          subtitle="Welcome back — here's how things look today."
          loading={loading}
          onMenuClick={() => setSidebarOpen(true)}
          onRefresh={fetchStats}
        />

        <div className="px-6 py-8 md:px-10">
          {errorMsg && (
            <div className="mb-8 rounded-xl border border-[#B2624A]/25 bg-[#F7E9E6] px-5 py-4 flex items-center justify-between">
              <p className="text-sm text-[#8A4331]">{errorMsg}</p>
              <button onClick={fetchStats} className="text-sm font-medium text-[#8A4331] hover:underline">
                Retry
              </button>
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {loading && !stats
              ? Array.from({ length: skeletonCount }).map((_, i) => (
                  <StatCard
                    key={i}
                    icon={FiCalendar}
                    label="—"
                    value={0}
                    loading
                    accent={{ bg: "#EAF0FB", fg: "#2563EB" }}
                  />
                ))
              : cards.map((card) => <StatCard key={card.label} {...card} loading={loading} />)}
          </div>

          <StatusBreakdown segments={segments} total={total} />
        </div>
      </main>
    </div>
  );
}