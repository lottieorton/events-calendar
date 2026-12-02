import { render, screen } from "@testing-library/react";
import { makeEvent } from "../../../../lib/utils/test-utils";
import DeleteEventCheck from "./DeleteEventCheck";
import userEvent from "@testing-library/user-event";
import { useDeleteEvent } from "../../hooks/event-hooks";

vi.mock("../../hooks/event-hooks", () => ({
  useDeleteEvent: vi.fn(),
}));

describe("DeleteEventCheck", () => {
  const mockEvent = makeEvent({ id: 10, title: "Incorrect event" });
  const mockOnSuccess = vi.fn();
  const mockOnCancel = vi.fn();
  const mockDeleteEvent = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useDeleteEvent).mockReturnValue({
      mutate: mockDeleteEvent,
      isPending: false,
      isError: false,
    } as any);
  });

  it("Should pass down the event name", () => {
    render(
      <DeleteEventCheck
        event={mockEvent}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    expect(screen.getByText("Incorrect event")).toBeInTheDocument();
  });

  it("Should call deleteEvent when the onDelete called from DeleteCheck", async () => {
    const user = userEvent.setup();

    render(
      <DeleteEventCheck
        event={mockEvent}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    const deleteBtn = screen.getByRole("button", { name: "Delete" });
    await user.click(deleteBtn);

    expect(mockDeleteEvent).toHaveBeenCalledOnce();
    expect(mockDeleteEvent).toHaveBeenCalledWith(10, {
      onSuccess: expect.any(Function),
    });
  });

  it("Should call onSuccess when delete successful", async () => {
    mockDeleteEvent.mockImplementation((_variables, options) => {
      options.onSuccess();
    });
    const user = userEvent.setup();

    render(
      <DeleteEventCheck
        event={mockEvent}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    const deleteBtn = screen.getByRole("button", { name: "Delete" });
    await user.click(deleteBtn);

    expect(mockDeleteEvent).toHaveBeenCalledOnce();
    expect(mockOnSuccess).toHaveBeenCalledOnce();
  });

  it("Should call onCancel when called from DeleteCheck", async () => {
    const user = userEvent.setup();
    render(
      <DeleteEventCheck
        event={mockEvent}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    const cancelBtn = screen.getByRole("button", { name: "Cancel" });
    await user.click(cancelBtn);

    expect(mockOnCancel).toHaveBeenCalledOnce();
  });

  it("Should pass alert message when there is a delete error", () => {
    vi.mocked(useDeleteEvent).mockReturnValue({
      mutate: mockDeleteEvent,
      isPending: false,
      isError: true,
    } as any);

    render(
      <DeleteEventCheck
        event={mockEvent}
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

  it("Should pass isPending to DeleteCheck while delete is pending", () => {
    vi.mocked(useDeleteEvent).mockReturnValue({
      mutate: mockDeleteEvent,
      isPending: true,
      isError: false,
    } as any);

    render(
      <DeleteEventCheck
        event={mockEvent}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    const deleteBtn = screen.getByRole("button", { name: "Delete" });

    expect(deleteBtn).toHaveAttribute("disabled");
  });

  it("Should pass isPending as false to DeleteCheck when delete is not pending", () => {
    vi.mocked(useDeleteEvent).mockReturnValue({
      mutate: mockDeleteEvent,
      isPending: false,
      isError: false,
    } as any);

    render(
      <DeleteEventCheck
        event={mockEvent}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    const deleteBtn = screen.getByRole("button", { name: "Delete" });

    expect(deleteBtn).not.toHaveAttribute("disabled");
  });
});
