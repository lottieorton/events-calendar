import { loginFormSchema, type LoginFormValues } from "./schema";

const defaults: LoginFormValues = {
  email: "alice@example.com",
  password: "Password123!",
};

const messagesFor = (overrides: Partial<LoginFormValues>): string[] => {
  const result = loginFormSchema.safeParse({
    ...defaults,
    ...overrides,
  });
  return result.success
    ? []
    : result.error.issues.map((issue) => issue.message);
};

describe("loginFormSchema", () => {
  it("Should accept a valid email and password", () => {
    const result = loginFormSchema.safeParse(defaults);

    expect(result.success).toBe(true);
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
      const parsed = loginFormSchema.parse({
        ...defaults,
        email: "  alice@example.com  ",
      });
      expect(parsed.email).toBe("alice@example.com");
    });
  });

  describe("password", () => {
    it("Should be required", () => {
      expect(messagesFor({ password: "" })).toEqual(["Password is required"]);
    });

    it("Should preserve password whitespace without trimming", () => {
      const parsed = loginFormSchema.parse({
        ...defaults,
        password: "  secret-with-spaces  ",
      });
      expect(parsed.password).toBe("  secret-with-spaces  ");
    });
  });
});
