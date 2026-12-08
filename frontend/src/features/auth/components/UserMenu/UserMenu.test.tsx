import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { makeUser } from "../../../../lib/utils/test-utils";
import { useCurrentUser, useLogout } from "../../hooks/auth-hooks";
import UserMenu from "./UserMenu";

vi.mock("../../hooks/auth-hooks", () => ({
  useCurrentUser: vi.fn(),
  useLogout: vi.fn(),
}));

describe("UserMenu", () => {
  const mockLogoutMutate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useCurrentUser).mockReturnValue({
      data: makeUser({ firstName: "Alice" }),
    } as unknown as ReturnType<typeof useCurrentUser>);

    vi.mocked(useLogout).mockReturnValue({
      mutate: mockLogoutMutate,
      isPending: false,
    } as unknown as ReturnType<typeof useLogout>);
  });

  it("Should render user greeting and Log out button", () => {
    render(<UserMenu />);

    expect(screen.getByText("Hi, Alice")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log out" })).toBeEnabled();
  });

  it("Should call logout mutation when Log out button is clicked", async () => {
    const user = userEvent.setup();

    render(<UserMenu />);

    await user.click(screen.getByRole("button", { name: "Log out" }));

    expect(mockLogoutMutate).toHaveBeenCalledOnce();
  });

  it("Should disable button and show Logging out... while logout is pending", () => {
    vi.mocked(useLogout).mockReturnValue({
      mutate: mockLogoutMutate,
      isPending: true,
    } as unknown as ReturnType<typeof useLogout>);

    render(<UserMenu />);

    expect(
      screen.getByRole("button", { name: "Logging out..." }),
    ).toBeDisabled();
  });

  it("Should render Log out button without greeting when user is undefined", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: undefined,
    } as unknown as ReturnType<typeof useCurrentUser>);

    render(<UserMenu />);

    expect(screen.queryByText(/Hi,/i)).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Log out" }),
    ).toBeInTheDocument();
  });
});
