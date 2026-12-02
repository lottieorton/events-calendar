import { render, screen } from "@testing-library/react";
import { makeCalendar } from "../../../../lib/utils/test-utils";
import { useDeleteCalendar } from "../../hooks/calendar-hooks";
import DeleteCalendarCheck from "./DeleteCalendarCheck";
import userEvent from "@testing-library/user-event";

vi.mock("../../hooks/calendar-hooks", () => ({
  useDeleteCalendar: vi.fn(),
}));

describe("DeleteCalendarCheck", () => {
  const mockCalendar = makeCalendar({ id: 10, name: "Old calendar" });
  const mockOnSuccess = vi.fn();
  const mockOnCancel = vi.fn();
  const mockDeleteCalendar = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useDeleteCalendar).mockReturnValue({
      mutate: mockDeleteCalendar,
      isPending: false,
      isError: false,
    } as any);
  });

  it("Should pass calendar name to DeleteCheck", () => {
    render(
      <DeleteCalendarCheck
        calendar={mockCalendar}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    expect(screen.getByText("Old calendar")).toBeInTheDocument();
  });

  it("Should call deleteCalendar when onDelete called from DeleteCheck", async () => {
    const user = userEvent.setup();

    render(
      <DeleteCalendarCheck
        calendar={mockCalendar}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    const deleteBtn = screen.getByRole("button", { name: "Delete" });
    await user.click(deleteBtn);

    expect(mockDeleteCalendar).toHaveBeenCalledOnce();
    expect(mockDeleteCalendar).toHaveBeenCalledWith(10, {
      onSuccess: expect.any(Function),
    });
  });

  it("Should call onSuccess on successful delete", async () => {
    mockDeleteCalendar.mockImplementation((_variables, options) => {
      options.onSuccess();
    });
    const user = userEvent.setup();

    render(
      <DeleteCalendarCheck
        calendar={mockCalendar}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    const deleteBtn = screen.getByRole("button", { name: "Delete" });
    await user.click(deleteBtn);

    expect(mockDeleteCalendar).toHaveBeenCalledOnce();
    expect(mockOnSuccess).toHaveBeenCalledOnce();
  });

  it("Should call onCancel when called from DeleteCheck", async () => {
    const user = userEvent.setup();

    render(
      <DeleteCalendarCheck
        calendar={mockCalendar}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    const cancelBtn = screen.getByRole("button", { name: "Cancel" });
    await user.click(cancelBtn);

    expect(mockOnCancel).toHaveBeenCalledOnce();
  });

  it("Should pass error message to DeleteCheck on error deleting calendar with associated events", async () => {
    vi.mocked(useDeleteCalendar).mockReturnValue({
      mutate: mockDeleteCalendar,
      isPending: false,
      isError: true,
      error: new Error("Cannot delete this calendar as has associated events"),
    } as any);

    render(
      <DeleteCalendarCheck
        calendar={mockCalendar}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    expect(
      screen.getByText("Cannot delete this calendar as has associated events"),
    ).toBeInTheDocument();
  });

  it("Should pass error message to DeleteCheck on error deleting calendar with default message", async () => {
    vi.mocked(useDeleteCalendar).mockReturnValue({
      mutate: mockDeleteCalendar,
      isPending: false,
      isError: true,
      error: new Error("Cannot delete calendar"),
    } as any);

    render(
      <DeleteCalendarCheck
        calendar={mockCalendar}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    expect(
      screen.getByText(
        "Something went wrong. Please try again or refresh the page.",
      ),
    ).toBeInTheDocument();
  });

  it("Should pass isPending to DeleteCheck when delete is pending", async () => {
    vi.mocked(useDeleteCalendar).mockReturnValue({
      mutate: mockDeleteCalendar,
      isPending: true,
      isError: false,
    } as any);

    render(
      <DeleteCalendarCheck
        calendar={mockCalendar}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    const deleteBtn = screen.getByRole("button", { name: "Delete" });

    expect(deleteBtn).toHaveAttribute("disabled");
  });

  it("Should pass isPending as false while delete is not pending", async () => {
    vi.mocked(useDeleteCalendar).mockReturnValue({
      mutate: mockDeleteCalendar,
      isPending: false,
      isError: false,
    } as any);

    render(
      <DeleteCalendarCheck
        calendar={mockCalendar}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    const deleteBtn = screen.getByRole("button", { name: "Delete" });

    expect(deleteBtn).not.toHaveAttribute("disabled");
  });
});
