import { Link } from "react-router-dom";

interface AuthTabsProps {
  activeTab: "login" | "register";
}

export default function AuthTabs({ activeTab }: AuthTabsProps) {
  const baseTabClasses =
    "text-center font-main text-sm font-medium py-2 rounded-lg transition-colors 3xl:text-lg";
  const activeClasses = "bg-white text-d-purple shadow-xs font-semibold";
  const inactiveClasses = "text-pale-purple hover:text-d-purple";

  return (
    <nav
      aria-label="Authentication tabs"
      className="grid grid-cols-2 gap-1 rounded-xl bg-bright-pink/30 p-1 border border-border"
    >
      <Link
        to="/login"
        aria-current={activeTab === "login" ? "page" : undefined}
        className={`${baseTabClasses} ${
          activeTab === "login" ? activeClasses : inactiveClasses
        }`}
      >
        Log in
      </Link>
      <Link
        to="/register"
        aria-current={activeTab === "register" ? "page" : undefined}
        className={`${baseTabClasses} ${
          activeTab === "register" ? activeClasses : inactiveClasses
        }`}
      >
        Register
      </Link>
    </nav>
  );
}
