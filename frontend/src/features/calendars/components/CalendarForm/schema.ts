import { z } from "zod";

export const calendarFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name cannot be empty")
    .max(255, "Name must be 255 characters or less"),
  color: z.string().trim().toUpperCase().min(1, "Color cannot be empty"),
});

export type CalendarFormValues = z.infer<typeof calendarFormSchema>;
