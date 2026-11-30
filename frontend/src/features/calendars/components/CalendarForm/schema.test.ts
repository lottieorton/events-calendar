import { calendarFormSchema, type CalendarFormValues } from "./schema";

const defaults = {
  name: "Test",
  color: "blue",
};

const messagesFor = (overrides: Partial<CalendarFormValues>): string[] => {
  const result = calendarFormSchema.safeParse({
    ...defaults,
    ...overrides,
  });
  return result.success
    ? []
    : result.error.issues.map((issue) => issue.message);
};

describe("calendarFormSchema", () => {
  it("Should accept a fully filled form", () => {
    const result = calendarFormSchema.safeParse({
      name: "New calendar",
      color: "purple",
    });

    expect(result.success).toBe(true);
  });

  describe("name", () => {
    it("Should be required", () => {
      expect(messagesFor({ name: "" })).toEqual(["Name cannot be empty"]);
    });

    it("Should not just contain whitespace", () => {
      expect(messagesFor({ name: "  " })).toEqual(["Name cannot be empty"]);
    });

    it("Should trim value", () => {
      const parsed = calendarFormSchema.parse({
        ...defaults,
        name: "  Messy calendar  ",
      });
      expect(parsed.name).toBe("Messy calendar");
    });

    it("Should be maximum 255 characters long", () => {
      expect(
        messagesFor({
          name: "This is testing a very, very, very, incredibly long name. This is testing a very, very, very, incredibly long name. This is testing a very, very, very, incredibly long name. This is testing a very, very, very, incredibly long name. This is testing a very, very, very, incredibly long name.",
        }),
      ).toEqual(["Name must be 255 characters or less"]);
    });
  });

  describe("color", () => {
    it("Should be required", () => {
      expect(messagesFor({ color: "" })).toEqual(["Color cannot be empty"]);
    });

    it("Should not just contain whitespace", () => {
      expect(messagesFor({ color: "  " })).toEqual(["Color cannot be empty"]);
    });

    it("Should convert to uppercase", () => {
      const parsed = calendarFormSchema.parse({
        ...defaults,
        color: "new color",
      });
      expect(parsed.color).toBe("NEW COLOR");
    });

    it("Should trim value", () => {
      const parsed = calendarFormSchema.parse({
        ...defaults,
        color: "  NEW COLOR  ",
      });
      expect(parsed.color).toBe("NEW COLOR");
    });
  });
});
