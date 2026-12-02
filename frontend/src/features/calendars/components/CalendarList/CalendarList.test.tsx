import { useCalendars, useUpdateCalendar } from "../../hooks/calendar-hooks";
import CalendarList from "./CalendarList";
import { render, screen } from "@testing-library/react";
import { makeCalendar } from "../../../../lib/utils/test-utils";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import type { Calendar } from "../../types";

vi.mock("../../hooks/calendar-hooks", () => ({
  useCalendars: vi.fn(),
  useUpdateCalendar: vi.fn(),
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

vi.mock("../CalendarCard/CalendarCard", () => {
  return {
    default: ({
      calendar,
      selected,
      onUpdate,
      onDelete,
    }: {
      calendar: Calendar;
      selected: boolean;
      onUpdate: (calendar: Calendar) => void;
      onDelete: (calendar: Calendar) => void;
    }) => {
      return (
        <div aria-label={calendar.name}>
          <div>{selected && "Selected"}</div>
          <button
            data-testid={`mockEditBtn-${calendar.id}`}
            onClick={() => onUpdate(calendar)}
          >
            Edit
          </button>
          <button
            data-testid={`mockDeleteBtn-${calendar.id}`}
            onClick={() => onDelete(calendar)}
          >
            Edit
          </button>
        </div>
      );
    },
  };
});

vi.mock("../UpdateCalendarForm/UpdateCalendarForm", () => {
  return {
    default: ({
      onSuccess,
      onCancel,
      calendar,
    }: {
      onSuccess: () => void;
      onCancel: () => void;
      calendar: Calendar;
    }) => (
      <div>
        <form data-testid="update-calendar-form">
          <label htmlFor="update-calendar-form">Name:</label>
          <input id="update-calendar-form" />
          <p aria-label="calendar-name">{calendar.name}</p>
        </form>
        <button data-testid="mockUpdateCalendarFormSuccess" onClick={onSuccess}>
          Success
        </button>
        <button data-testid="mockUpdateCalendarFormCancel" onClick={onCancel}>
          Cancel
        </button>
      </div>
    ),
  };
});

vi.mock("../DeleteCalendarCheck/DeleteCalendarCheck", () => {
  return {
    default: ({
      onSuccess,
      onCancel,
      calendar,
    }: {
      onSuccess: () => void;
      onCancel: () => void;
      calendar: Calendar;
    }) => (
      <div>
        <p aria-label="delete-calendar-name">{calendar.name}</p>
        <button data-testid="mockDeleteCalendarFormSuccess" onClick={onSuccess}>
          Success
        </button>
        <button data-testid="mockDeleteCalendarFormCancel" onClick={onCancel}>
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
  const mockUpdateCalendar = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useCalendars).mockReturnValue({
      data: mockCalendars,
      isLoading: false,
      isError: false,
    } as ReturnType<typeof useCalendars>);

    vi.mocked(useUpdateCalendar).mockReturnValue({
      mutate: mockUpdateCalendar,
      isPending: false,
      isError: false,
    } as any);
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
    expect(screen.getByLabelText("Personal")).toBeInTheDocument();
    expect(screen.getByLabelText("Family")).toBeInTheDocument();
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

  it("Should close the modal when called from create modal", async () => {
    const user = userEvent.setup();
    render(<CalendarList />);

    const addCalendarBtn = screen.getByRole("button", { name: "Add calendar" });
    await user.click(addCalendarBtn);

    const modal = screen.getByTestId("mockModal");
    await user.click(modal);

    expect(modal).not.toBeInTheDocument();
  });

  it("Should close the create modal when onSuccess called from Create Calendar Form", async () => {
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

  it("Should close the create modal when onCancel called from Create Calendar Form", async () => {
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

  it("Should clear the create modal form values when modal reopened", async () => {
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

  it("Should open the update Modal when clicked from a calendar card", async () => {
    const user = userEvent.setup();
    render(<CalendarList />);

    const openUpdateModalBtn = screen.getByTestId("mockEditBtn-1");
    await user.click(openUpdateModalBtn);

    const modal = screen.getByTestId("mockModal");
    const updateCalendarForm = screen.getByRole("textbox", {
      name: "Name:",
    });
    const calendarName = screen.getByLabelText("calendar-name");

    expect(modal).toBeInTheDocument();
    expect(modal).toHaveTextContent("Update Calendar");
    expect(updateCalendarForm).toBeInTheDocument();
    expect(calendarName).toHaveTextContent("Personal");
  });

  it("Should close the modal when called from update modal", async () => {
    const user = userEvent.setup();
    render(<CalendarList />);

    const openUpdateModalBtn = screen.getByTestId("mockEditBtn-1");
    await user.click(openUpdateModalBtn);

    const modal = screen.getByTestId("mockModal");
    expect(modal).toHaveTextContent("Update Calendar");
    await user.click(modal);

    expect(modal).not.toBeInTheDocument();
  });

  it("Should close the update modal when onSuccess called from Update Calendar Form", async () => {
    const user = userEvent.setup();
    render(<CalendarList />);

    const openUpdateModalBtn = screen.getByTestId("mockEditBtn-1");
    await user.click(openUpdateModalBtn);

    const modal = screen.getByTestId("mockModal");
    expect(modal).toHaveTextContent("Update Calendar");

    const onSuccessBtn = screen.getByRole("button", { name: "Success" });
    await user.click(onSuccessBtn);

    expect(modal).not.toBeInTheDocument();
  });

  it("Should close the update modal when onCancel called from Update Calendar Form", async () => {
    const user = userEvent.setup();
    render(<CalendarList />);

    const openUpdateModalBtn = screen.getByTestId("mockEditBtn-1");
    await user.click(openUpdateModalBtn);

    const modal = screen.getByTestId("mockModal");
    expect(modal).toHaveTextContent("Update Calendar");

    const onCancelBtn = screen.getByRole("button", { name: "Cancel" });
    await user.click(onCancelBtn);

    expect(modal).not.toBeInTheDocument();
  });

  it("Should clear the update modal form values when modal reopened", async () => {
    const user = userEvent.setup();
    render(<CalendarList />);

    const openUpdateModalBtn = screen.getByTestId("mockEditBtn-1");
    await user.click(openUpdateModalBtn);

    const modal = screen.getByTestId("mockModal");
    expect(modal).toHaveTextContent("Update Calendar");
    const updateCalendarForm = screen.getByRole("textbox", {
      name: "Name:",
    });

    expect(updateCalendarForm).toHaveValue("");
    await user.type(updateCalendarForm, "Updated name");
    expect(updateCalendarForm).toHaveValue("Updated name");

    await user.click(modal);
    expect(modal).not.toBeInTheDocument();
    await user.click(openUpdateModalBtn);

    const reopenedModal = screen.getByTestId("mockModal");
    expect(reopenedModal).toBeInTheDocument();
    const reopenedUpdateCalendarForm = screen.getByRole("textbox", {
      name: "Name:",
    });
    expect(reopenedUpdateCalendarForm).toHaveValue("");
  });

  it("Should open the delete Modal when clicked from a calendar card", async () => {
    const user = userEvent.setup();
    render(<CalendarList />);

    const openDeleteModalBtn = screen.getByTestId("mockDeleteBtn-1");
    await user.click(openDeleteModalBtn);

    const modal = screen.getByTestId("mockModal");
    const deleteCalendarCheck = screen.getByLabelText("delete-calendar-name");

    expect(modal).toBeInTheDocument();
    expect(modal).toHaveTextContent("Delete Calendar");
    expect(deleteCalendarCheck).toBeInTheDocument();
    expect(deleteCalendarCheck).toHaveTextContent("Personal");
  });

  it("Should close the modal when called from delete modal", async () => {
    const user = userEvent.setup();
    render(<CalendarList />);

    const openDeleteModalBtn = screen.getByTestId("mockDeleteBtn-1");
    await user.click(openDeleteModalBtn);

    const modal = screen.getByTestId("mockModal");
    expect(modal).toHaveTextContent("Delete Calendar");
    await user.click(modal);

    expect(modal).not.toBeInTheDocument();
  });

  it("Should close the update modal when onSuccess called from DeleteCheck", async () => {
    const user = userEvent.setup();
    render(<CalendarList />);

    const openDeleteModalBtn = screen.getByTestId("mockDeleteBtn-1");
    await user.click(openDeleteModalBtn);

    const modal = screen.getByTestId("mockModal");
    expect(modal).toHaveTextContent("Delete Calendar");

    const onSuccessBtn = screen.getByRole("button", { name: "Success" });
    await user.click(onSuccessBtn);

    expect(modal).not.toBeInTheDocument();
  });

  it("Should close the update modal when onCancel called from DeleteCheck", async () => {
    const user = userEvent.setup();
    render(<CalendarList />);

    const openDeleteModalBtn = screen.getByTestId("mockDeleteBtn-1");
    await user.click(openDeleteModalBtn);

    const modal = screen.getByTestId("mockModal");
    expect(modal).toHaveTextContent("Delete Calendar");

    const onCancelBtn = screen.getByRole("button", { name: "Cancel" });
    await user.click(onCancelBtn);

    expect(modal).not.toBeInTheDocument();
  });
});
