import Logo from "../Logo/Logo";

export default function Header() {
  return (
    <header className="flex justify-between items-center p-4 sm:px-6 w-full lg:border-b lg:border-border lg:bg-white">
      <Logo />
    </header>
  );
}
