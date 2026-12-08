import { Link } from "react-router-dom";
import LoginForm from "../../features/auth/components/LoginForm/LoginForm";
import AuthLayout from "../../layouts/AuthLayout";

export default function Login() {
  return (
    <AuthLayout
      activeTab="login"
      title="Welcome back"
      subtitle="Log in to view and manage your calendar"
      footer={
        <>
          New here?{" "}
          <Link
            to="/register"
            className="text-secondary font-medium hover:underline"
          >
            Register now.
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthLayout>
  );
}
