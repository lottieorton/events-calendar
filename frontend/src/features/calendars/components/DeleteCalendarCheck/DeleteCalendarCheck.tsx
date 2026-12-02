import DeleteCheck from "../../../../components/DeleteCheck/DeleteCheck";
import { useDeleteCalendar } from "../../hooks/calendar-hooks";
import type { Calendar } from "../../types";

interface DeleteCalendarCheckProps {
  onSuccess: () => void;
  onCancel: () => void;
  calendar: Calendar;
}

export default function DeleteCalendarCheck({
  onSuccess,
  onCancel,
  calendar,
}: DeleteCalendarCheckProps) {
  const {
    mutate: deleteCalendar,
    isPending,
    isError,
    error,
  } = useDeleteCalendar();

  const onDelete = (calendarId: number): void => {
    deleteCalendar(calendarId, {
      onSuccess: () => {
        onSuccess();
      },
    });
  };

  const errorMessage =
    error?.message === "Cannot delete this calendar as has associated events"
      ? error.message
      : "Something went wrong. Please try again or refresh the page.";

  return (
    <DeleteCheck
      itemName={calendar.name}
      itemId={calendar.id}
      onDelete={onDelete}
      onCancel={onCancel}
      isPending={isPending}
      errorMsg={isError ? errorMessage : undefined}
    />
  );
}
