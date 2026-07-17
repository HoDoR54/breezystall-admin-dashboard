import { Outlet } from "react-router-dom";

export default function ProtectedRoute() {
    // TODO:
    // - Check if user is authenticated
    // - Check if access token exists
    // - Refresh token if needed
    // - Redirect to /login if unauthorized

    return <Outlet />;
}