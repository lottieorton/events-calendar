import { Navigate, Outlet } from "react-router-dom";
import Spinner from "../../../../ui/components/Spinner/Spinner";
import { useCurrentUser } from "../../hooks/auth-hooks";

export default function ProtectedRoute() {
  const { data: user, isLoading, isError } = useCurrentUser();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-linear-to-r from-bright-pink/60 to-[#fcf1dc]">
        <Spinner />
      </div>
    );
  }

  if (isError || !user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
