import type { UseFormReturn } from "react-hook-form";
import type { CalendarFormValues } from "../CalendarForm/schema";
import { useUpdateCalendar } from "../../hooks/calendar-hooks";
import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import UpdateCalendarForm from "./UpdateCalendarForm";
import { makeCalendar } from "../../../../lib/utils/test-utils";

const mockFormData = {
  name: "updated calendar",
  color: "PURPLE",
};

vi.mock("../../hooks/calendar-hooks", () => ({
  useUpdateCalendar: vi.fn(),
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

describe("UpdateCalendarForm", () => {
  const mockUpdateCalendar = vi.fn();
  const mockOnSuccess = vi.fn();
  const mockOnCancel = vi.fn();

  const mockCalendar = makeCalendar({
    id: 1,
    name: "Holidays",
    color: "orange",
  });

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useUpdateCalendar).mockReturnValue({
      mutate: mockUpdateCalendar,
      isPending: false,
      isError: false,
    } as any);
  });

  it("Should call updateCalendar when onSubmit called from CalendarForm", async () => {
    const user = userEvent.setup();

    render(
      <UpdateCalendarForm
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
        calendar={mockCalendar}
      />,
    );

    const formSubmitBtn = screen.getByRole("button", {
      name: "MockSubmitForm",
    });
    await user.click(formSubmitBtn);

    expect(formSubmitBtn).toHaveTextContent("Update Calendar");
    expect(mockUpdateCalendar).toHaveBeenCalledOnce();
    expect(mockUpdateCalendar).toHaveBeenCalledWith(
      { id: 1, formData: mockFormData },
      {
        onSuccess: expect.any(Function),
      },
    );
  });

  it("Should pass default values to the CalendarForm", () => {
    render(
      <UpdateCalendarForm
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
        calendar={mockCalendar}
      />,
    );

    const defaultName = screen.getByTestId("default-name");
    const defaultColor = screen.getByTestId("default-color");

    expect(defaultName).toHaveTextContent("Holidays");
    expect(defaultColor).toHaveTextContent("orange");
  });

  it("Should call onSuccess on successful update", async () => {
    const user = userEvent.setup();
    mockUpdateCalendar.mockImplementation((_variables, options) => {
      options.onSuccess();
    });

    render(
      <UpdateCalendarForm
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
        calendar={mockCalendar}
      />,
    );

    const formSubmitBtn = screen.getByRole("button", {
      name: "MockSubmitForm",
    });
    await user.click(formSubmitBtn);

    expect(formSubmitBtn).toHaveTextContent("Update Calendar");
    expect(mockUpdateCalendar).toHaveBeenCalledOnce();
    expect(mockOnSuccess).toHaveBeenCalledOnce();
  });

  it("Should call onCancel when called from the CalendarForm", async () => {
    const user = userEvent.setup();

    render(
      <UpdateCalendarForm
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
        calendar={mockCalendar}
      />,
    );

    const formCancelBtn = screen.getByRole("button", {
      name: "MockCancelForm",
    });
    await user.click(formCancelBtn);

    expect(mockOnCancel).toHaveBeenCalledOnce();
  });

  it("Should render error Alert when update errors", () => {
    vi.mocked(useUpdateCalendar).mockReturnValue({
      mutate: mockUpdateCalendar,
      isPending: false,
      isError: true,
    } as any);

    render(
      <UpdateCalendarForm
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
        calendar={mockCalendar}
      />,
    );

    expect(screen.getByText("Error:")).toBeInTheDocument();
    expect(screen.getByText("Error updating calendar")).toBeInTheDocument();
    expect(
      screen.getByText("Please check the details and try again."),
    ).toBeInTheDocument();
  });

  it("Should pass isSubmitting as false when not submitting", () => {
    vi.mocked(useUpdateCalendar).mockReturnValue({
      mutate: mockUpdateCalendar,
      isPending: false,
      isError: false,
    } as any);

    render(
      <UpdateCalendarForm
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
        calendar={mockCalendar}
      />,
    );

    expect(screen.queryByText("Submitting")).not.toBeInTheDocument();
  });

  it("Should pass isSubmitting as true when submitting", () => {
    vi.mocked(useUpdateCalendar).mockReturnValue({
      mutate: mockUpdateCalendar,
      isPending: true,
      isError: false,
    } as any);

    render(
      <UpdateCalendarForm
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
        calendar={mockCalendar}
      />,
    );

    expect(screen.queryByText("Submitting")).toBeInTheDocument();
  });
});
