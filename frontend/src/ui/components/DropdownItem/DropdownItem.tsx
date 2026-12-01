interface DropdownItemProps {
  label: string;
  onClick: () => void;
  variant?: "default" | "danger";
}

export default function DropdownItem({
  label,
  onClick,
  variant = "default",
}: DropdownItemProps) {
  const textColor = variant === "danger" ? "text-red-600" : "text-d-purple";

  return (
    <button
      onClick={onClick}
      className={`w-full px-4 py-2 font-main text-left text-xs 3xl:text-lg hover:bg-stone-100 ${textColor}`}
      role="menuitem"
    >
      {label}
    </button>
  );
}
