import { createBrowserRouter, Navigate } from "react-router-dom";

import AuthLayout from "@/layouts/AuthLayout";
import AuditLogsPage from "@/features/audit/pages/AuditLogsPage";
import DashboardLayout from "@/layouts/DashboardLayout";
import LoginPage from "@/features/auth/LoginPage";
import CreateRolePage from "@/features/rbac/pages/CreateRolePage";
import PermissionsPage from "@/features/rbac/pages/PermissionsPage";
import RolesPage from "@/features/rbac/pages/RolesPage";
import UpdateRolePage from "@/features/rbac/pages/UpdateRolePage";
import SmtpSettingsPage from "@/features/settings/pages/SmtpSettingsPage";
import CreateTenantPage from "@/features/tenants/pages/CreateTenantPage";
import TenantMigrationsPage from "@/features/tenants/pages/TenantMigrationsPage";
import TenantsPage from "@/features/tenants/pages/TenantsPage";
import UpdateTenantPage from "@/features/tenants/pages/UpdateTenantPage";
import CreateUserPage from "@/features/users/pages/CreateUserPage";
import UpdateUserPage from "@/features/users/pages/UpdateUserPage";
import UsersPage from "@/features/users/pages/UsersPage";
import ProtectedRoute from "./ProtectedRoute";
import { prefetchForPath } from "./routePrefetch";

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      {
        path: "/login",
        element: <LoginPage />,
      },
    ],
  },

  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        loader: ({ request }) => {
          prefetchForPath(new URL(request.url).pathname);
          return null;
        },
        children: [
          {
            index: true,
            element: <>Dashboard</>,
          },
          {
            path: "users",
            element: <UsersPage />,
          },
          {
            path: "users/new",
            element: <CreateUserPage />,
          },
          {
            path: "users/:id/edit",
            element: <UpdateUserPage />,
          },
          {
            path: "tenants",
            element: <TenantsPage />,
          },
          {
            path: "tenants/new",
            element: <CreateTenantPage />,
          },
          {
            path: "tenants/migrations",
            element: <TenantMigrationsPage />,
          },
          {
            path: "tenants/:id/edit",
            element: <UpdateTenantPage />,
          },
          {
            path: "roles",
            element: <RolesPage />,
          },
          {
            path: "roles/new",
            element: <CreateRolePage />,
          },
          {
            path: "roles/:id/edit",
            element: <UpdateRolePage />,
          },
          {
            path: "permissions",
            element: <PermissionsPage />,
          },
          {
            path: "settings",
            element: <Navigate to="/settings/smtp" replace />,
          },
          {
            path: "settings/smtp",
            element: <SmtpSettingsPage />,
          },
          {
            path: "audit-logs",
            element: <AuditLogsPage />,
          },
        ],
      },
    ],
  },
]);
