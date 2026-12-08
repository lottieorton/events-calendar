import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApiError } from "../../../../lib/utils/api-error";
import { useRegister } from "../../hooks/auth-hooks";
import RegisterForm from "./RegisterForm";

vi.mock("../../hooks/auth-hooks", () => ({
  useRegister: vi.fn(),
}));

describe("RegisterForm", () => {
  const mockRegisterMutate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useRegister).mockReturnValue({
      mutate: mockRegisterMutate,
      isPending: false,
      isError: false,
      error: null,
    } as unknown as ReturnType<typeof useRegister>);
  });

  it("Should show validation errors when submitting empty fields", async () => {
    const user = userEvent.setup();

    render(<RegisterForm />);

    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(
      await screen.findByText("First name is required"),
    ).toBeInTheDocument();
    expect(screen.getByText("Last name is required")).toBeInTheDocument();
    expect(screen.getByText("Email is required")).toBeInTheDocument();
    expect(screen.getByText("Password is required")).toBeInTheDocument();
    expect(
      screen.getByText("Please confirm your password"),
    ).toBeInTheDocument();
    expect(mockRegisterMutate).not.toHaveBeenCalled();
  });

  it("Should show validation error when passwords do not match", async () => {
    const user = userEvent.setup();

    render(<RegisterForm />);

    await user.type(screen.getByLabelText(/First name/i), "Alice");
    await user.type(screen.getByLabelText(/Last name/i), "Smith");
    await user.type(
      screen.getByLabelText(/Email address/i),
      "alice@example.com",
    );
    await user.type(screen.getByLabelText(/^Password/i), "Password123!");
    await user.type(
      screen.getByLabelText(/Confirm password/i),
      "Different123!",
    );
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(
      await screen.findByText("Passwords do not match"),
    ).toBeInTheDocument();
    expect(mockRegisterMutate).not.toHaveBeenCalled();
  });

  it("Should submit trimmed registration payload without confirmPassword on valid submit", async () => {
    const user = userEvent.setup();

    render(<RegisterForm />);

    await user.type(screen.getByLabelText(/First name/i), "  Alice  ");
    await user.type(screen.getByLabelText(/Last name/i), "  Smith  ");
    await user.type(
      screen.getByLabelText(/Email address/i),
      "  alice@example.com  ",
    );
    await user.type(screen.getByLabelText(/^Password/i), "Password123!");
    await user.type(
      screen.getByLabelText(/Confirm password/i),
      "Password123!",
    );
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(mockRegisterMutate).toHaveBeenCalledOnce();
    expect(mockRegisterMutate).toHaveBeenCalledWith({
      firstName: "Alice",
      lastName: "Smith",
      email: "alice@example.com",
      password: "Password123!",
    });
  });

  it("Should disable inputs and submit button while registration is pending", () => {
    vi.mocked(useRegister).mockReturnValue({
      mutate: mockRegisterMutate,
      isPending: true,
      isError: false,
      error: null,
    } as unknown as ReturnType<typeof useRegister>);

    render(<RegisterForm />);

    expect(
      screen.getByRole("button", { name: "Creating account..." }),
    ).toBeDisabled();
    expect(screen.getByLabelText(/First name/i)).toBeDisabled();
    expect(screen.getByLabelText(/Last name/i)).toBeDisabled();
    expect(screen.getByLabelText(/Email address/i)).toBeDisabled();
    expect(screen.getByLabelText(/^Password/i)).toBeDisabled();
    expect(screen.getByLabelText(/Confirm password/i)).toBeDisabled();
  });

  it("Should display backend 409 error message when email already exists", () => {
    vi.mocked(useRegister).mockReturnValue({
      mutate: mockRegisterMutate,
      isPending: false,
      isError: true,
      error: new ApiError("An account with this email already exists", 409),
    } as unknown as ReturnType<typeof useRegister>);

    render(<RegisterForm />);

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("Registration failed")).toBeInTheDocument();
    expect(
      screen.getByText("An account with this email already exists"),
    ).toBeInTheDocument();
  });

  it("Should display default fallback error message when registration error has no message", () => {
    vi.mocked(useRegister).mockReturnValue({
      mutate: mockRegisterMutate,
      isPending: false,
      isError: true,
      error: new ApiError("", 500),
    } as unknown as ReturnType<typeof useRegister>);

    render(<RegisterForm />);

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("Registration failed")).toBeInTheDocument();
    expect(
      screen.getByText("Unable to create account. Please try again."),
    ).toBeInTheDocument();
  });
});
