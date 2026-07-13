
import './App.css'
import { Routes, Route } from "react-router-dom";
import Landingpage from './pages/Landingpage'
import Rdvpage from './pages/Rdvpage';
import ScrollToHash from './components/ScrollToHash';
import Login from './pages/Login';
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from './pages/Dashboard';
import AdminsPage from './pages/Adminpage';
import AppointmentsPage from './pages/Appointmentspage';
import SettingsPage from './pages/Settingspage';
import AuditPage from './pages/Auditpage';
function App() {


  return (
    <>
    


    <ScrollToHash />

    <Routes>
  <Route path="/" element={<Landingpage />} />
  <Route path="/rdv" element={<Rdvpage />} />
  <Route path="/login" element={<Login />} />

  <Route element={<ProtectedRoute />}>
    <Route path="/dashboard" element={<Dashboard />} />
    <Route path="/appointments" element={<AppointmentsPage />} />
    <Route path="/admins" element={<AdminsPage />} />
    <Route path="/settings" element={<SettingsPage />} />
    <Route path="/audit" element={<AuditPage />} />
  </Route>
</Routes>

    </>
  )
}

export default App
