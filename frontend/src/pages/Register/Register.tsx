import { Link } from "react-router-dom";
import RegisterForm from "../../features/auth/components/RegisterForm/RegisterForm";
import AuthLayout from "../../layouts/AuthLayout";

export default function Register() {
  return (
    <AuthLayout
      activeTab="register"
      title="Create your account"
      subtitle="Sign up to start organising your calendar"
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-secondary font-medium hover:underline"
          >
            Log in here.
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthLayout>
  );
}
