import { createBrowserRouter } from "react-router-dom";

import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/DashboardLayout";
import LoginPage from "@/features/auth/LoginPage";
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
                        path: "products",
                        element: <>Products</>,
                    },
                    {
                        path: "inventory",
                        children: [
                            {
                                path: "stock",
                                element: <>Stock Levels</>,
                            },
                            {
                                path: "adjustments",
                                element: <>Adjustments</>,
                            },
                            {
                                path: "transfers",
                                element: <>Transfers</>,
                            },
                        ],
                    },
                    {
                        path: "suppliers",
                        element: <>Suppliers</>,
                    },
                ],
            },
        ],
    },
]);