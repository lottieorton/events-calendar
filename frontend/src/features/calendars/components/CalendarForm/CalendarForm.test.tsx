import { useForm } from "react-hook-form";
import { calendarFormSchema, type CalendarFormValues } from "./schema";
import { zodResolver } from "@hookform/resolvers/zod";
import CalendarForm from "./CalendarForm";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useCalendarColors } from "../../hooks/calendar-hooks";

vi.mock("../../hooks/calendar-hooks", () => ({
  useCalendarColors: vi.fn(),
}));

const CalendarFormWrapper = ({
  onSubmit,
  onCancel,
  isSubmitting = false,
  defaultValues,
}: {
  onSubmit: (data: CalendarFormValues) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
  defaultValues?: Partial<CalendarFormValues>;
}) => {
  const methods = useForm<CalendarFormValues>({
    resolver: zodResolver(calendarFormSchema),
    defaultValues: defaultValues,
  });

  return (
    <CalendarForm
      methods={methods}
      submitLabel="Submit"
      onSubmit={onSubmit}
      onCancel={onCancel}
      isSubmitting={isSubmitting}
    />
  );
};

describe("CalendarForm", () => {
  const mockCalendarColors = ["PURPLE", "BLUE", "GREEN", "PINK"];
  const mockOnSubmit = vi.fn();
  const mockOnCancel = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useCalendarColors).mockReturnValue({
      data: mockCalendarColors,
      isLoading: false,
      isError: false,
    } as ReturnType<typeof useCalendarColors>);
  });

  it("Should call onSubmit when the form is submitted with valid values", async () => {
    const user = userEvent.setup();

    render(
      <CalendarFormWrapper onSubmit={mockOnSubmit} onCancel={mockOnCancel} />,
    );

    const nameInput = screen.getByRole("textbox", { name: "Name *" });
    const colorDropdown = screen.getByRole("combobox", { name: "Color *" });
    const submitBtn = screen.getByRole("button", { name: "Submit" });

    await user.type(nameInput, "Holidays");
    await user.selectOptions(colorDropdown, "blue");
    await user.click(submitBtn);

    expect(mockOnSubmit).toHaveBeenCalledOnce();
    expect(mockOnSubmit).toHaveBeenCalledWith({
      name: "Holidays",
      color: "BLUE",
    });
  });

  it("Should render zod validation error messages when form is submitted with invalid values", async () => {
    const user = userEvent.setup();

    render(
      <CalendarFormWrapper onSubmit={mockOnSubmit} onCancel={mockOnCancel} />,
    );

    const submitBtn = screen.getByRole("button", { name: "Submit" });
    await user.click(submitBtn);

    expect(screen.getByText("Name cannot be empty")).toBeInTheDocument();
  });

  it("Should render default form field values when provided", async () => {
    render(
      <CalendarFormWrapper
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
        defaultValues={{ name: "Basic", color: "blue" }}
      />,
    );

    const nameInput = screen.getByRole("textbox", { name: "Name *" });
    const colorDropdown = screen.getByRole("combobox", { name: "Color *" });

    expect(nameInput).toHaveValue("Basic");
    expect(colorDropdown).toHaveValue("blue");
  });

  it("Should call onCancel when the Cancel button is clicked", async () => {
    const user = userEvent.setup();

    render(
      <CalendarFormWrapper onSubmit={mockOnSubmit} onCancel={mockOnCancel} />,
    );

    const cancelBtn = screen.getByRole("button", { name: "Cancel" });
    await user.click(cancelBtn);

    expect(mockOnCancel).toHaveBeenCalledOnce();
  });

  it("Should disable the submit button while isSubmitting is true", () => {
    render(
      <CalendarFormWrapper
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
        isSubmitting={true}
      />,
    );

    const submitBtn = screen.getByRole("button", { name: "Submit" });

    expect(submitBtn).toHaveAttribute("disabled");
  });

  it("Should have fetched calendar color options in dropdown", () => {
    render(
      <CalendarFormWrapper onSubmit={mockOnSubmit} onCancel={mockOnCancel} />,
    );

    const dropdownOptions = screen.getAllByRole("option");

    expect(dropdownOptions).toHaveLength(4);
    expect(dropdownOptions[0]).toHaveTextContent("Purple");
    expect(dropdownOptions[0]).toHaveValue("purple");
    expect(dropdownOptions[1]).toHaveTextContent("Blue");
    expect(dropdownOptions[1]).toHaveValue("blue");
    expect(dropdownOptions[2]).toHaveTextContent("Green");
    expect(dropdownOptions[3]).toHaveTextContent("Pink");
  });

  it("Should render an error alert when there is an error with fetching the calendar color options", () => {
    vi.mocked(useCalendarColors).mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
    } as ReturnType<typeof useCalendarColors>);

    render(
      <CalendarFormWrapper onSubmit={mockOnSubmit} onCancel={mockOnCancel} />,
    );

    expect(screen.getByText("Error:")).toBeInTheDocument();
    expect(screen.getByText("Failed to fetch form")).toBeInTheDocument();
    expect(screen.getByText("Issue fetching this form")).toBeInTheDocument();
  });

  it("Should render a spinner when the form data is being fetched", () => {
    vi.mocked(useCalendarColors).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as ReturnType<typeof useCalendarColors>);

    render(
      <CalendarFormWrapper onSubmit={mockOnSubmit} onCancel={mockOnCancel} />,
    );

    expect(screen.getByText("Loading")).toBeInTheDocument();
  });
});
