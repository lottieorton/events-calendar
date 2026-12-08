import type { ReactNode } from "react";
import Logo from "../Logo/Logo";

interface HeaderProps {
  children?: ReactNode;
}

export default function Header({ children }: HeaderProps) {
  return (
    <header className="flex justify-between items-center p-4 sm:px-6 w-full lg:border-b lg:border-border lg:bg-white">
      <Logo />
      {children}
    </header>
  );
}
