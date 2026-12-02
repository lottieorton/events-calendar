import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DeleteCheck from "./DeleteCheck";

describe("DeleteCheck", () => {
  const mockOnDelete = vi.fn();
  const mockOnCancel = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("Should render the item name", () => {
    render(
      <DeleteCheck
        itemName="Go to the beach"
        itemId={1}
        onDelete={mockOnDelete}
        onCancel={mockOnCancel}
        isPending={false}
      />,
    );

    expect(screen.getByText("Go to the beach")).toBeInTheDocument();
  });

  it("Should call onDelete when the Delete button is clicked", async () => {
    const user = userEvent.setup();

    render(
      <DeleteCheck
        itemName="Go to the beach"
        itemId={10}
        onDelete={mockOnDelete}
        onCancel={mockOnCancel}
        isPending={false}
      />,
    );

    const deleteBtn = screen.getByRole("button", { name: "Delete" });
    await user.click(deleteBtn);

    expect(mockOnDelete).toHaveBeenCalledOnce();
    expect(mockOnDelete).toHaveBeenCalledWith(10);
  });

  it("Should call onCancel when the Cancel button is clicked", async () => {
    const user = userEvent.setup();
    render(
      <DeleteCheck
        itemName="Go to the beach"
        itemId={1}
        onDelete={mockOnDelete}
        onCancel={mockOnCancel}
        isPending={false}
      />,
    );

    const cancelBtn = screen.getByRole("button", { name: "Cancel" });
    await user.click(cancelBtn);

    expect(mockOnCancel).toHaveBeenCalledOnce();
  });

  it("Should render alert when there is an error message", () => {
    render(
      <DeleteCheck
        itemName="Go to the beach"
        itemId={1}
        onDelete={mockOnDelete}
        onCancel={mockOnCancel}
        isPending={false}
        errorMsg="Something went wrong."
      />,
    );

    expect(screen.getByText("Error:")).toBeInTheDocument();
    expect(screen.getByText("Error")).toBeInTheDocument();
    expect(screen.getByText("Something went wrong.")).toBeInTheDocument();
  });

  it("Should disable Delete button while delete is pending", () => {
    render(
      <DeleteCheck
        itemName="Go to the beach"
        itemId={1}
        onDelete={mockOnDelete}
        onCancel={mockOnCancel}
        isPending
      />,
    );

    const deleteBtn = screen.getByRole("button", { name: "Delete" });

    expect(deleteBtn).toHaveAttribute("disabled");
  });
});
