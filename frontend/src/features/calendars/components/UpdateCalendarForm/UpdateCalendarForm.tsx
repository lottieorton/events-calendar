import { useForm } from "react-hook-form";
import {
  calendarFormSchema,
  type CalendarFormValues,
} from "../CalendarForm/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Calendar } from "../../types";
import Alert from "../../../../ui/components/Alert/Alert";
import CalendarForm from "../CalendarForm/CalendarForm";
import { useUpdateCalendar } from "../../hooks/calendar-hooks";

interface UpdateCalendarFormProps {
  onSuccess: () => void;
  onCancel: () => void;
  calendar: Calendar;
}

export default function UpdateCalendarForm({
  onSuccess,
  onCancel,
  calendar,
}: UpdateCalendarFormProps) {
  const methods = useForm<CalendarFormValues>({
    resolver: zodResolver(calendarFormSchema),
    defaultValues: calendar,
  });

  const { mutate: updateCalendar, isPending, isError } = useUpdateCalendar();

  const onSubmit = async (formData: CalendarFormValues) => {
    updateCalendar(
      { id: calendar.id, formData: formData },
      {
        onSuccess: () => {
          onSuccess();
        },
      },
    );
  };

  return (
    <div>
      {isError && (
        <Alert variant="error" title="Error updating calendar">
          Please check the details and try again.
        </Alert>
      )}
      <CalendarForm
        methods={methods}
        submitLabel="Update Calendar"
        onSubmit={onSubmit}
        onCancel={onCancel}
        isSubmitting={isPending}
      />
    </div>
  );
}
