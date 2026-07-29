import { Navigate, Route, Routes } from "react-router-dom";
import { BrowserRouter } from "react-router-dom";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import MainLayout from "./components/layout/MainLayout";
import CustomerManagementPage from "./pages/CustomerManagementPage";
import DashboardPage from "./pages/DashboardPage";
import EstimateListPage from "./pages/EstimateListPage";
import ItemManagementPage from "./pages/ItemManagementPage";
import PlaceholderPage from "./pages/PlaceholderPage";
import PermissionManagementPage from "./pages/PermissionManagementPage";
import SignupPage from "./pages/SignupPage";
import ScreenManagementPage from "./pages/ScreenManagementPage";
import SettingsPage from "./pages/SettingsPage";
import UserManagementPage from "./pages/UserManagementPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="estimates" element={<EstimateListPage />} />
            <Route path="customers" element={<CustomerManagementPage />} />
            <Route path="items" element={<ItemManagementPage />} />
            <Route path="users" element={<UserManagementPage />} />
            <Route path="screens" element={<ScreenManagementPage />} />
            <Route path="permissions" element={<PermissionManagementPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
