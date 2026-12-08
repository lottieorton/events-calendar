import { registerFormSchema, type RegisterFormValues } from "./schema";

const defaults: RegisterFormValues = {
  firstName: "Alice",
  lastName: "Smith",
  email: "alice@example.com",
  password: "Password123!",
  confirmPassword: "Password123!",
};

const messagesFor = (overrides: Partial<RegisterFormValues>): string[] => {
  const result = registerFormSchema.safeParse({
    ...defaults,
    ...overrides,
  });
  return result.success
    ? []
    : result.error.issues.map((issue) => issue.message);
};

describe("registerFormSchema", () => {
  it("Should accept a fully valid registration form", () => {
    const result = registerFormSchema.safeParse(defaults);

    expect(result.success).toBe(true);
  });

  describe("firstName", () => {
    it("Should be required", () => {
      expect(messagesFor({ firstName: "" })).toEqual([
        "First name is required",
      ]);
    });

    it("Should not just contain whitespace", () => {
      expect(messagesFor({ firstName: "   " })).toEqual([
        "First name is required",
      ]);
    });

    it("Should trim whitespace", () => {
      const parsed = registerFormSchema.parse({
        ...defaults,
        firstName: "  Alice  ",
      });
      expect(parsed.firstName).toBe("Alice");
    });
  });

  describe("lastName", () => {
    it("Should be required", () => {
      expect(messagesFor({ lastName: "" })).toEqual(["Last name is required"]);
    });

    it("Should not just contain whitespace", () => {
      expect(messagesFor({ lastName: "   " })).toEqual([
        "Last name is required",
      ]);
    });

    it("Should trim whitespace", () => {
      const parsed = registerFormSchema.parse({
        ...defaults,
        lastName: "  Smith  ",
      });
      expect(parsed.lastName).toBe("Smith");
    });
  });

  describe("email", () => {
    it("Should be required", () => {
      expect(messagesFor({ email: "" })).toContain("Email is required");
    });

    it("Should not just contain whitespace", () => {
      expect(messagesFor({ email: "   " })).toContain("Email is required");
    });

    it("Should reject invalid email format", () => {
      expect(messagesFor({ email: "not-an-email" })).toEqual([
        "Please enter a valid email address",
      ]);
    });

    it("Should trim whitespace around a valid email", () => {
      const parsed = registerFormSchema.parse({
        ...defaults,
        email: "  alice@example.com  ",
      });
      expect(parsed.email).toBe("alice@example.com");
    });
  });

  describe("password", () => {
    it("Should be required", () => {
      expect(messagesFor({ password: "", confirmPassword: "" })).toContain(
        "Password is required",
      );
    });

    it("Should reject passwords shorter than 8 characters", () => {
      expect(
        messagesFor({ password: "Pass1!", confirmPassword: "Pass1!" }),
      ).toEqual(["Password must be between 8 and 72 characters"]);
    });

    it("Should reject passwords longer than 72 characters", () => {
      const longPassword = "A!" + "a".repeat(71);
      expect(
        messagesFor({ password: longPassword, confirmPassword: longPassword }),
      ).toEqual(["Password must be between 8 and 72 characters"]);
    });

    it("Should require at least one uppercase letter", () => {
      expect(
        messagesFor({
          password: "password123!",
          confirmPassword: "password123!",
        }),
      ).toEqual(["Password must contain at least one uppercase letter"]);
    });

    it("Should require at least one special character", () => {
      expect(
        messagesFor({
          password: "Password1234",
          confirmPassword: "Password1234",
        }),
      ).toEqual(["Password must contain at least one special character"]);
    });

    it("Should preserve whitespace in password without trimming", () => {
      const parsed = registerFormSchema.parse({
        ...defaults,
        password: " Password123! ",
        confirmPassword: " Password123! ",
      });
      expect(parsed.password).toBe(" Password123! ");
    });
  });

  describe("confirmPassword", () => {
    it("Should be required", () => {
      expect(messagesFor({ confirmPassword: "" })).toContain(
        "Please confirm your password",
      );
    });

    it("Should fail when passwords do not match", () => {
      expect(messagesFor({ confirmPassword: "Different123!" })).toEqual([
        "Passwords do not match",
      ]);
    });
  });
});
