import type { SubmitHandler, UseFormReturn } from "react-hook-form";
import Alert from "../../../../ui/components/Alert/Alert";
import Spinner from "../../../../ui/components/Spinner/Spinner";
import InputField from "../../../../ui/components/Form/InputField/InputField";
import SelectField from "../../../../ui/components/Form/SelectField/SelectField";
import {
  capitalize,
  parseCalendarColorVariant,
} from "../../utils/calendar-utils";
import TextButton from "../../../../ui/components/TextButton/TextButton";
import type { CalendarFormValues } from "./schema";
import type { CalendarColorVariant } from "../../types";
import { useCalendarColors } from "../../hooks/calendar-hooks";

interface CalendarFormProps {
  methods: UseFormReturn<CalendarFormValues>;
  submitLabel: string;
  onSubmit: (formData: CalendarFormValues) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

export default function CalendarForm({
  methods,
  submitLabel,
  onSubmit,
  onCancel,
  isSubmitting,
}: CalendarFormProps) {
  const { data: colors = [], isLoading, isError } = useCalendarColors();

  const opts = colors.map((c) => {
    const color: CalendarColorVariant = parseCalendarColorVariant(c);
    return {
      label: capitalize(color),
      value: color,
    };
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = methods;

  const onFormSubmit: SubmitHandler<CalendarFormValues> = async (d) => {
    await onSubmit(d);
  };

  if (isError) {
    return (
      <Alert variant="error" title="Failed to fetch form">
        Issue fetching this form
      </Alert>
    );
  }

  if (isLoading) {
    return <Spinner />;
  }

  return (
    <form
      onSubmit={handleSubmit(onFormSubmit)}
      className="flex flex-col gap-6 w-full p-2"
    >
      <div className="grid grid-cols-2 gap-2 w-full">
        <InputField
          id="name"
          label="Name"
          required
          registration={register("name")}
          error={errors.name?.message}
        />
        <SelectField
          id="color"
          label="Color"
          options={opts}
          required
          registration={register("color")}
          error={errors.color?.message}
        />
      </div>
      <div className="flex flex-col gap-2 w-full">
        <TextButton type="submit" size="lg" disabled={isSubmitting}>
          {submitLabel}
        </TextButton>
        <TextButton variant="secondary" size="lg" onClick={onCancel}>
          Cancel
        </TextButton>
      </div>
    </form>
  );
}
