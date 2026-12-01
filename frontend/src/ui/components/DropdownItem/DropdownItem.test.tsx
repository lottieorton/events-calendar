import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DropdownItem from "./DropdownItem";

describe("DropdownItem", () => {
  const mockOnClick = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("Should call onClick when button clicked", async () => {
    const user = userEvent.setup();

    render(<DropdownItem label="Edit" onClick={mockOnClick} />);

    const dropdownItem = screen.getByRole("menuitem", { name: "Edit" });
    await user.click(dropdownItem);

    expect(mockOnClick).toHaveBeenCalledOnce();
  });
});
