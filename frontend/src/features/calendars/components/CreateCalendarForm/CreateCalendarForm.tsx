import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Alert from "../../../../ui/components/Alert/Alert";
import CalendarForm from "../CalendarForm/CalendarForm";
import {
  calendarFormSchema,
  type CalendarFormValues,
} from "../CalendarForm/schema";
import { useCreateCalendar } from "../../hooks/calendar-hooks";

interface CreateCalendarFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function CreateCalendarForm({
  onSuccess,
  onCancel,
}: CreateCalendarFormProps) {
  const methods = useForm<CalendarFormValues>({
    resolver: zodResolver(calendarFormSchema),
  });

  const { mutate: createCalendar, isPending, isError } = useCreateCalendar();

  const onSubmit = async (formData: CalendarFormValues) => {
    createCalendar(formData, {
      onSuccess: () => {
        onSuccess();
      },
    });
  };

  return (
    <div>
      {isError && (
        <Alert variant="error" title="Error creating calendar">
          Please check the details and try again.
        </Alert>
      )}
      <CalendarForm
        methods={methods}
        submitLabel="Create Calendar"
        onSubmit={onSubmit}
        onCancel={onCancel}
        isSubmitting={isPending}
      />
    </div>
  );
}
