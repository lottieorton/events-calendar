import { Outlet } from "react-router-dom";
import UserMenu from "../features/auth/components/UserMenu/UserMenu";
import Header from "../ui/components/Header/Header";

export default function MainLayout() {
  return (
    <main className="flex flex-col bg-linear-to-r from-bright-pink/60 to-[#fcf1dc] min-h-screen">
      <Header>
        <UserMenu />
      </Header>
      <Outlet />
    </main>
  );
}
