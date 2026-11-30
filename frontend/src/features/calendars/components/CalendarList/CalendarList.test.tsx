import { useCalendars } from "../../hooks/calendar-hooks";
import CalendarList from "./CalendarList";
import { render, screen } from "@testing-library/react";
import { makeCalendar } from "../../../../lib/utils/test-utils";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";

vi.mock("../../hooks/calendar-hooks", () => ({
  useCalendars: vi.fn(),
}));

vi.mock("../../../../ui/components/Modal/Modal", () => {
  return {
    default: ({
      open,
      title,
      onClose,
      children,
    }: {
      open: boolean;
      title: string;
      onClose: () => void;
      children: ReactNode;
    }) => {
      if (open) {
        return (
          <div>
            <button
              data-testid="mockModal"
              onClick={onClose}
            >{`${title}`}</button>
            {children}
          </div>
        );
      }

      return null;
    },
  };
});

vi.mock("../CreateCalendarForm/CreateCalendarForm", () => {
  return {
    default: ({
      onSuccess,
      onCancel,
    }: {
      onSuccess: () => void;
      onCancel: () => void;
    }) => (
      <div>
        <form data-testid="create-calendar-form">
          <label htmlFor="create-calendar-form">Name:</label>
          <input id="create-calendar-form" />
        </form>
        <button data-testid="mockCreateCalendarFormSuccess" onClick={onSuccess}>
          Success
        </button>
        <button data-testid="mockCreateCalendarFormCancel" onClick={onCancel}>
          Cancel
        </button>
      </div>
    ),
  };
});

describe("CalendarList", () => {
  const mockCalendars = [
    makeCalendar(),
    makeCalendar({ id: 2, name: "Family", color: "purple" }),
  ];

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useCalendars).mockReturnValue({
      data: mockCalendars,
      isLoading: false,
      isError: false,
    } as ReturnType<typeof useCalendars>);
  });

  it("Should call useCalendars on render", () => {
    render(<CalendarList />);
    expect(useCalendars).toHaveBeenCalledOnce();
  });

  it("Should return empty list of calendars if data returned undefined", () => {
    vi.mocked(useCalendars).mockReturnValue({
      isLoading: false,
      isError: false,
    } as ReturnType<typeof useCalendars>);
    render(<CalendarList />);
    const header = screen.getByRole("heading", { level: 2 });
    expect(header).toHaveTextContent("My Calendars");
    expect(screen.queryByText("Family")).not.toBeInTheDocument();
  });

  it("Should return array of calendars if data returned", () => {
    render(<CalendarList />);
    const header = screen.getByRole("heading", { level: 2 });
    expect(header).toHaveTextContent("My Calendars");
    expect(screen.getByText("Personal")).toBeInTheDocument();
    expect(screen.getByText("Family")).toBeInTheDocument();
  });

  it("Should render alert if useCalendars fetch errors", () => {
    vi.mocked(useCalendars).mockReturnValue({
      isLoading: false,
      isError: true,
      error: {
        message: "Could not fetch calendars",
      },
    } as ReturnType<typeof useCalendars>);
    render(<CalendarList />);
    expect(screen.getByText("Error:")).toBeInTheDocument();
    expect(screen.getByText("Failed to fetch calendars")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Issue fetching calendars. Please try refreshing the page.",
      ),
    ).toBeInTheDocument();
  });

  it("Should render spinner if useCalendars isLoading", () => {
    vi.mocked(useCalendars).mockReturnValue({
      isLoading: true,
      isError: false,
    } as ReturnType<typeof useCalendars>);
    render(<CalendarList />);
    expect(screen.getByText("Loading")).toBeInTheDocument();
  });

  it("Should open the create modal when the Add calendar button is clicked", async () => {
    const user = userEvent.setup();
    render(<CalendarList />);

    const addCalendarBtn = screen.getByRole("button", { name: "Add calendar" });
    await user.click(addCalendarBtn);
    const createCalendarForm = screen.getByTestId("create-calendar-form");

    const modal = screen.getByTestId("mockModal");

    expect(modal).toBeInTheDocument();
    expect(modal).toHaveTextContent("Create Calendar");
    expect(createCalendarForm).toBeInTheDocument();
  });

  it("Should close the modal when called from modal", async () => {
    const user = userEvent.setup();
    render(<CalendarList />);

    const addCalendarBtn = screen.getByRole("button", { name: "Add calendar" });
    await user.click(addCalendarBtn);

    const modal = screen.getByTestId("mockModal");
    await user.click(modal);

    expect(modal).not.toBeInTheDocument();
  });

  it("Should close the modal when onSuccess called from Create Calendar Form", async () => {
    const user = userEvent.setup();
    render(<CalendarList />);

    const addCalendarBtn = screen.getByRole("button", { name: "Add calendar" });
    await user.click(addCalendarBtn);

    const modal = screen.getByTestId("mockModal");
    const onSuccessBtn = screen.getByRole("button", { name: "Success" });
    expect(modal).toBeInTheDocument();

    await user.click(onSuccessBtn);
    expect(modal).not.toBeInTheDocument();
  });

  it("Should close the modal when onCancel called from Create Calendar Form", async () => {
    const user = userEvent.setup();
    render(<CalendarList />);

    const addCalendarBtn = screen.getByRole("button", { name: "Add calendar" });
    await user.click(addCalendarBtn);

    const modal = screen.getByTestId("mockModal");
    const onCancelBtn = screen.getByRole("button", { name: "Cancel" });
    expect(modal).toBeInTheDocument();

    await user.click(onCancelBtn);
    expect(modal).not.toBeInTheDocument();
  });

  it("Should clear the modal form values when modal reopened", async () => {
    const user = userEvent.setup();
    render(<CalendarList />);

    const addCalendarBtn = screen.getByRole("button", { name: "Add calendar" });
    await user.click(addCalendarBtn);

    const modal = screen.getByTestId("mockModal");
    const createCalendarForm = screen.getByRole("textbox", {
      name: "Name:",
    });

    await user.type(createCalendarForm, "Testing");
    expect(createCalendarForm).toHaveValue("Testing");

    await user.click(modal);
    expect(modal).not.toBeInTheDocument();
    await user.click(addCalendarBtn);

    const reopenedModal = screen.getByTestId("mockModal");
    expect(reopenedModal).toBeInTheDocument();
    const reopenedCreateCalendarForm = screen.getByRole("textbox", {
      name: "Name:",
    });
    expect(reopenedCreateCalendarForm).toHaveValue("");
  });
});
