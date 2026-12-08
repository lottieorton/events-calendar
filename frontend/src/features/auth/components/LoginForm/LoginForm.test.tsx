import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApiError } from "../../../../lib/utils/api-error";
import { useLogin } from "../../hooks/auth-hooks";
import LoginForm from "./LoginForm";

vi.mock("../../hooks/auth-hooks", () => ({
  useLogin: vi.fn(),
}));

describe("LoginForm", () => {
  const mockLoginMutate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useLogin).mockReturnValue({
      mutate: mockLoginMutate,
      isPending: false,
      isError: false,
      error: null,
    } as unknown as ReturnType<typeof useLogin>);
  });

  it("Should show validation errors when submitting empty fields", async () => {
    const user = userEvent.setup();

    render(<LoginForm />);

    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByText("Email is required")).toBeInTheDocument();
    expect(screen.getByText("Password is required")).toBeInTheDocument();
    expect(mockLoginMutate).not.toHaveBeenCalled();
  });

  it("Should show validation error for invalid email format", async () => {
    const user = userEvent.setup();

    render(<LoginForm />);

    await user.type(screen.getByLabelText(/Email address/i), "not-an-email");
    await user.type(screen.getByLabelText(/Password/i), "Password123!");
    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(
      await screen.findByText("Please enter a valid email address"),
    ).toBeInTheDocument();
    expect(mockLoginMutate).not.toHaveBeenCalled();
  });

  it("Should call login mutation with trimmed email and password on valid submit", async () => {
    const user = userEvent.setup();

    render(<LoginForm />);

    await user.type(
      screen.getByLabelText(/Email address/i),
      "  alice@example.com  ",
    );
    await user.type(screen.getByLabelText(/Password/i), "Password123!");
    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(mockLoginMutate).toHaveBeenCalledOnce();
    expect(mockLoginMutate).toHaveBeenCalledWith({
      email: "alice@example.com",
      password: "Password123!",
    });
  });

  it("Should disable inputs and submit button while login is pending", () => {
    vi.mocked(useLogin).mockReturnValue({
      mutate: mockLoginMutate,
      isPending: true,
      isError: false,
      error: null,
    } as unknown as ReturnType<typeof useLogin>);

    render(<LoginForm />);

    const submitBtn = screen.getByRole("button", { name: "Logging in..." });
    expect(submitBtn).toBeDisabled();
    expect(screen.getByLabelText(/Email address/i)).toBeDisabled();
    expect(screen.getByLabelText(/Password/i)).toBeDisabled();
  });

  it("Should display backend 401 error message when login fails", () => {
    vi.mocked(useLogin).mockReturnValue({
      mutate: mockLoginMutate,
      isPending: false,
      isError: true,
      error: new ApiError("Invalid email or password", 401),
    } as unknown as ReturnType<typeof useLogin>);

    render(<LoginForm />);

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("Login failed")).toBeInTheDocument();
    expect(screen.getByText("Invalid email or password")).toBeInTheDocument();
  });

  it("Should display default fallback error message when login error has no message", () => {
    vi.mocked(useLogin).mockReturnValue({
      mutate: mockLoginMutate,
      isPending: false,
      isError: true,
      error: new ApiError("", 500),
    } as unknown as ReturnType<typeof useLogin>);

    render(<LoginForm />);

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("Login failed")).toBeInTheDocument();
    expect(
      screen.getByText("Unable to log in. Please try again."),
    ).toBeInTheDocument();
  });
});
