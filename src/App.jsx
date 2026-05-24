import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";

import ParticipantPage from "./pages/ParticipantPage";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import CertificatePage from "./pages/CertificatePage";
import TemplateEditorPage from "./pages/TemplateEditorPage";
import UsersPage from "./pages/UsersPage";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleProtectedRoute from "./components/RoleProtectedRoute";
import AdminLayout from "./layouts/AdminLayout";

export default function App() {   // ← apenas UMA vez
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ParticipantPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/certificado/:number" element={<CertificatePage />} />

          <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
            <Route index element={<RoleProtectedRoute allowedRoles={["admin","operator","viewer"]}><DashboardPage /></RoleProtectedRoute>} />
            <Route path="template" element={<RoleProtectedRoute allowedRoles={["admin"]}><TemplateEditorPage /></RoleProtectedRoute>} />
            <Route path="users" element={<RoleProtectedRoute allowedRoles={["admin"]}><UsersPage /></RoleProtectedRoute>} />
          </Route>

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}