import { useEffect, useRef, useState, type ReactNode } from "react";
import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

interface DropdownProps {
  icon: IconDefinition;
  label: string;
  children: ReactNode;
}

export default function Dropdown({ icon, label, children }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="text-d-purple cursor-pointer text-md 3xl:text-xl"
        aria-label={label}
      >
        <FontAwesomeIcon icon={icon} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-32 rounded-md bg-stone-50 shadow-lg ring-1 ring-d-purple focus:outline-none z-10">
          <div className="py-1" role="menu">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}
