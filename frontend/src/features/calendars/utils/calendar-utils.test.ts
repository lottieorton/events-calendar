import type { Calendar, CalendarResponse } from "../types";
import {
  capitalize,
  parseCalendarColorVariant,
  toCalendar,
} from "./calendar-utils";

describe("parseCalendarColorVariant", () => {
  it("Should return a valid calendar color variant when provided", () => {
    expect(parseCalendarColorVariant("purple")).toBe("purple");
  });

  it("Should be case insensitive when returning a valid calendar color variant", () => {
    expect(parseCalendarColorVariant("PURPLE")).toBe("purple");
  });

  it("Should return default value for invalid inputs", () => {
    expect(parseCalendarColorVariant("hello")).toBe("blue");
  });

  it("Should return default value for empty input", () => {
    expect(parseCalendarColorVariant("")).toBe("blue");
  });
});

describe("toCalendar", () => {
  it("Should return a valid calendar with updated color", () => {
    const testCalendarResponse: CalendarResponse = {
      id: 1,
      name: "Personal",
      color: "PURPLE",
    };
    const result = toCalendar(testCalendarResponse);
    expectTypeOf(result).toEqualTypeOf<Calendar>();
    expect(result).toEqual({ id: 1, name: "Personal", color: "purple" });
  });

  it("Should return a valid calendar with default color", () => {
    const testCalendarResponse: CalendarResponse = {
      id: 1,
      name: "Personal",
      color: "hello",
    };
    const result = toCalendar(testCalendarResponse);
    expect(result).toEqual({ id: 1, name: "Personal", color: "blue" });
  });
});

describe("capitalize", () => {
  it("Should convert a string to begin with a capital letter followed by lowercase characters", () => {
    expect(capitalize("tEsTing")).toEqual("Testing");
  });

  it("Should capitalize a single character", () => {
    expect(capitalize("a")).toEqual("A");
  });

  it("Should return an already correctly formatted string", () => {
    expect(capitalize("Testing")).toEqual("Testing");
  });

  it("Should capitalize only the first character of the first word followed by lower case characters", () => {
    expect(capitalize("tEsTing thIS worKS With Multiple Words")).toEqual(
      "Testing this works with multiple words",
    );
  });

  it("Should not update a non-alphabetic starting capital", () => {
    expect(capitalize("1ST PLace")).toEqual("1st place");
  });

  it("Should capitalize the first word if it is a single character", () => {
    expect(capitalize("a Test")).toEqual("A test");
  });

  it("Should leave a blank string untouched", () => {
    expect(capitalize("")).toEqual("");
  });
});
