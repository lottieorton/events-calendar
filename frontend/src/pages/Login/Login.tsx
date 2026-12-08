import { Link, Navigate } from "react-router-dom";
import AuthTabs from "../../features/auth/components/AuthTabs/AuthTabs";
import LoginForm from "../../features/auth/components/LoginForm/LoginForm";
import { useCurrentUser } from "../../features/auth/hooks/auth-hooks";
import Logo from "../../ui/components/Logo/Logo";
import Spinner from "../../ui/components/Spinner/Spinner";

export default function Login() {
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-linear-to-r from-bright-pink/60 to-[#fcf1dc]">
        <Spinner />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen px-4 py-10 bg-linear-to-r from-bright-pink/60 to-[#fcf1dc]">
      <div className="mb-6">
        <Logo />
      </div>

      <section className="w-full max-w-md rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-sm flex flex-col gap-6">
        <AuthTabs activeTab="login" />

        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold text-d-purple 3xl:text-3xl">
            Welcome back
          </h1>
          <p className="font-main text-sm text-pale-purple 3xl:text-lg">
            Log in to view and manage your calendar
          </p>
        </div>

        <LoginForm />

        <p className="font-main text-sm text-center text-pale-purple 3xl:text-lg">
          New here?{" "}
          <Link
            to="/register"
            className="text-secondary font-medium hover:underline"
          >
            Register now.
          </Link>
        </p>
      </section>
    </main>
  );
}
