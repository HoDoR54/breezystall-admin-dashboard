import { createBrowserRouter, Navigate } from "react-router-dom";

import AuthLayout from "@/layouts/AuthLayout";
import AuditLogsPage from "@/features/audit/pages/AuditLogsPage";
import CmsFaqsPage from "@/features/cms/pages/CmsFaqsPage";
import CmsFeaturesPage from "@/features/cms/pages/CmsFeaturesPage";
import CmsStepsPage from "@/features/cms/pages/CmsStepsPage";
import HeroPage from "@/features/cms/pages/HeroPage";
import PlanBulletsDetailPage from "@/features/cms/pages/PlanBulletsDetailPage";
import PlanBulletsPage from "@/features/cms/pages/PlanBulletsPage";
import DashboardLayout from "@/layouts/DashboardLayout";
import DemoRequestsPage from "@/features/demo-requests/pages/DemoRequestsPage";
import CreatePlanPage from "@/features/billing/pages/CreatePlanPage";
import FeaturesPage from "@/features/billing/pages/FeaturesPage";
import ChangePasswordPage from "@/features/auth/ChangePasswordPage";
import LoginPage from "@/features/auth/LoginPage";
import PaymentCredentialsPage from "@/features/settings/pages/PaymentCredentialsPage";
import PaymentsPage from "@/features/billing/pages/PaymentsPage";
import PlansPage from "@/features/billing/pages/PlansPage";
import UpdatePlanPage from "@/features/billing/pages/UpdatePlanPage";
import SubscriptionsPage from "@/features/billing/pages/SubscriptionsPage";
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
import DashboardPage from "@/features/dashboard/pages/DashboardPage";
import NotFoundPage from "./NotFoundPage";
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
        path: "change-password",
        element: <ChangePasswordPage />,
      },
      {
        element: <DashboardLayout />,
        loader: ({ request }) => {
          prefetchForPath(new URL(request.url).pathname);
          return null;
        },
        children: [
          {
            index: true,
            element: <DashboardPage />,
          },
          {
            path: "content/hero",
            element: <HeroPage />,
          },
          {
            path: "content/features",
            element: <CmsFeaturesPage />,
          },
          {
            path: "content/how-it-works",
            element: <CmsStepsPage />,
          },
          {
            path: "content/plan-bullets",
            element: <PlanBulletsPage />,
          },
          {
            path: "content/plan-bullets/:planId",
            element: <PlanBulletsDetailPage />,
          },
          {
            path: "content/faqs",
            element: <CmsFaqsPage />,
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
            path: "demo-requests",
            element: <DemoRequestsPage />,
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
            path: "payments",
            element: <PaymentsPage />,
          },
          {
            path: "subscriptions",
            element: <SubscriptionsPage />,
          },
          {
            path: "features",
            element: <FeaturesPage />,
          },
          {
            path: "plans",
            element: <PlansPage />,
          },
          {
            path: "plans/new",
            element: <CreatePlanPage />,
          },
          {
            path: "plans/:id/edit",
            element: <UpdatePlanPage />,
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
            path: "settings/payment-credentials",
            element: <PaymentCredentialsPage />,
          },
          {
            path: "audit-logs",
            element: <AuditLogsPage />,
          },
          {
            path: "*",
            element: <NotFoundPage />,
          },
        ],
      },
    ],
  },
]);
