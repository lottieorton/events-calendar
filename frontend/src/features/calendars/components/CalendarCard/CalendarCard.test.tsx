import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import type { ReactNode } from "react";
import CalendarCard from "./CalendarCard";
import { makeCalendar } from "../../../../lib/utils/test-utils";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("../../../../ui/components/Dropdown/Dropdown", () => {
  return {
    default: ({
      icon,
      label,
      children,
    }: {
      icon: IconDefinition;
      label: string;
      children: ReactNode;
    }) => (
      <div aria-label={label}>
        <p>{`${icon}`}</p>
        {children}
      </div>
    ),
  };
});

describe("CalendarCard", () => {
  const mockCalendar = makeCalendar({ id: 1, name: "Holidays", color: "blue" });
  const mockOnUpdate = vi.fn();
  const mockOnDelete = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("Should call onUpdate when clicked from the edit DropdownItem", async () => {
    const user = userEvent.setup();
    render(
      <CalendarCard
        calendar={mockCalendar}
        selected
        onUpdate={mockOnUpdate}
        onDelete={mockOnDelete}
      />,
    );

    const editDropdown = screen.getByRole("menuitem", { name: "Edit" });
    await user.click(editDropdown);

    expect(mockOnUpdate).toHaveBeenCalledOnce();
    expect(mockOnUpdate).toHaveBeenCalledWith(mockCalendar);
  });

  it("Should call onDelete when clicked from the delete DropdownItem", async () => {
    const user = userEvent.setup();
    render(
      <CalendarCard
        calendar={mockCalendar}
        selected
        onUpdate={mockOnUpdate}
        onDelete={mockOnDelete}
      />,
    );

    const deleteDropdown = screen.getByRole("menuitem", { name: "Delete" });
    await user.click(deleteDropdown);

    expect(mockOnDelete).toHaveBeenCalledOnce();
    expect(mockOnDelete).toHaveBeenCalledWith(mockCalendar);
  });
});
