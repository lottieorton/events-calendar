import { Outlet } from "react-router-dom";
import Header from "../ui/components/Header/Header";

export default function MainLayout() {
  return (
    <main className="flex flex-col bg-linear-to-r from-bright-pink/60 to-[#fcf1dc] min-h-screen">
      <Header />
      <Outlet />
    </main>
  );
}
