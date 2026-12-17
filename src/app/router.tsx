import { createBrowserRouter, Navigate } from "react-router-dom";

import AuthLayout from "@/layouts/AuthLayout";
import AuditLogsPage from "@/features/audit/pages/AuditLogsPage";
import DashboardLayout from "@/layouts/DashboardLayout";
import LoginPage from "@/features/auth/LoginPage";
import CreateRolePage from "@/features/rbac/pages/CreateRolePage";
import PermissionsPage from "@/features/rbac/pages/PermissionsPage";
import RolesPage from "@/features/rbac/pages/RolesPage";
import SmtpSettingsPage from "@/features/settings/pages/SmtpSettingsPage";
import CreateUserPage from "@/features/users/pages/CreateUserPage";
import UsersPage from "@/features/users/pages/UsersPage";
import ProtectedRoute from "./ProtectedRoute";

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
                        path: "roles",
                        element: <RolesPage />,
                    },
                    {
                        path: "roles/new",
                        element: <CreateRolePage />,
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