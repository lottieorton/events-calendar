import type { UseFormReturn } from "react-hook-form";
import type { CalendarFormValues } from "../CalendarForm/schema";
import { render, screen } from "@testing-library/react";
import CreateCalendarForm from "./CreateCalendarForm";
import userEvent from "@testing-library/user-event";
import { useCreateCalendar } from "../../hooks/calendar-hooks";

const mockFormData = {
  name: "new calendar",
  color: "BLUE",
};

vi.mock("../../hooks/calendar-hooks", () => ({
  useCreateCalendar: vi.fn(),
}));

vi.mock("../CalendarForm/CalendarForm", () => {
  return {
    default: ({
      methods,
      submitLabel,
      onSubmit,
      onCancel,
      isSubmitting,
    }: {
      methods: UseFormReturn<CalendarFormValues>;
      submitLabel: string;
      onSubmit: (formData: CalendarFormValues) => Promise<void>;
      onCancel: () => void;
      isSubmitting: boolean;
    }) => {
      const currentValues = methods.getValues();

      return (
        <>
          <div data-testid="default-name">{currentValues.name}</div>
          <div data-testid="default-color">{currentValues.color}</div>
          <button
            aria-label="MockSubmitForm"
            onClick={() => onSubmit(mockFormData)}
          >
            {submitLabel}
          </button>
          <button aria-label="MockCancelForm" onClick={onCancel}>
            Cancel
          </button>
          {isSubmitting && <div>Submitting</div>}
        </>
      );
    },
  };
});

describe("CreateCalendarForm", () => {
  const mockCreateCalendar = vi.fn();
  const mockOnSuccess = vi.fn();
  const mockOnCancel = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useCreateCalendar).mockReturnValue({
      mutate: mockCreateCalendar,
      isPending: false,
      isError: false,
    } as any);
  });

  it("Should call createCalendar when onSubmit called from CalendarForm", async () => {
    const user = userEvent.setup();

    render(
      <CreateCalendarForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} />,
    );

    const formSubmitBtn = screen.getByRole("button", {
      name: "MockSubmitForm",
    });
    await user.click(formSubmitBtn);

    expect(formSubmitBtn).toHaveTextContent("Create Calendar");
    expect(mockCreateCalendar).toHaveBeenCalledOnce();
    expect(mockCreateCalendar).toHaveBeenCalledWith(mockFormData, {
      onSuccess: expect.any(Function),
    });
  });

  it("Should call onSuccess onSuccess of createCalendar", async () => {
    const user = userEvent.setup();
    mockCreateCalendar.mockImplementation((_variables, options) => {
      options.onSuccess();
    });

    render(
      <CreateCalendarForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} />,
    );

    const formSubmitBtn = screen.getByRole("button", {
      name: "MockSubmitForm",
    });
    await user.click(formSubmitBtn);

    expect(mockCreateCalendar).toHaveBeenCalledOnce();
    expect(mockOnSuccess).toHaveBeenCalledOnce();
  });

  it("Should call onCancel when called from the CalendarForm", async () => {
    const user = userEvent.setup();

    render(
      <CreateCalendarForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} />,
    );

    const formCancelBtn = screen.getByRole("button", {
      name: "MockCancelForm",
    });
    await user.click(formCancelBtn);

    expect(mockOnCancel).toHaveBeenCalledOnce();
  });

  it("Should render an error Alert when error creating a calendar", () => {
    vi.mocked(useCreateCalendar).mockReturnValue({
      mutate: mockCreateCalendar,
      isPending: false,
      isError: true,
    } as any);

    render(
      <CreateCalendarForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} />,
    );

    expect(screen.getByText("Error:")).toBeInTheDocument();
    expect(screen.getByText("Error creating calendar")).toBeInTheDocument();
    expect(
      screen.getByText("Please check the details and try again."),
    ).toBeInTheDocument();
  });

  it("Should pass isSubmitting as false when not submitting", () => {
    vi.mocked(useCreateCalendar).mockReturnValue({
      mutate: mockCreateCalendar,
      isPending: false,
      isError: false,
    } as any);

    render(
      <CreateCalendarForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} />,
    );

    expect(screen.queryByText("Submitting")).not.toBeInTheDocument();
  });

  it("Should pass true when form isSubmitting", () => {
    vi.mocked(useCreateCalendar).mockReturnValue({
      mutate: mockCreateCalendar,
      isPending: true,
      isError: false,
    } as any);

    render(
      <CreateCalendarForm onSuccess={mockOnSuccess} onCancel={mockOnCancel} />,
    );

    expect(screen.getByText("Submitting")).toBeInTheDocument();
  });
});
