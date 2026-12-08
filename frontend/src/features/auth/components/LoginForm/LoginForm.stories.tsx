import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { userEvent, within } from "storybook/test";
import { makeUser } from "../../../../lib/utils/test-utils";
import LoginForm from "./LoginForm";

const mockAuthFetch: typeof window.fetch = async (input, init) => {
  const url = input.toString();

  if (url.includes("/auth/login")) {
    const rawBody = typeof init?.body === "string" ? init.body : "{}";
    const parsed = JSON.parse(rawBody) as { email?: string };

    if (parsed.email === "pending@example.com") {
      return new Promise<Response>(() => {});
    }

    if (parsed.email === "wrong@example.com") {
      return {
        ok: false,
        status: 401,
        json: async () => ({
          status: 401,
          error: "Unauthorized",
          message: "Invalid email or password",
        }),
      } as Response;
    }

    return {
      ok: true,
      status: 200,
      json: async () => makeUser({ email: parsed.email ?? "alice@example.com" }),
    } as Response;
  }

  return Promise.reject(new Error(`Unmocked request in Storybook: ${url}`));
};

const meta = {
  title: "Auth/LoginForm",
  component: LoginForm,
  tags: ["autodocs"],
  decorators: [
    (Story) => {
      window.fetch = mockAuthFetch;
      const queryClient = new QueryClient({
        defaultOptions: {
          queries: { retry: false },
          mutations: { retry: false },
        },
      });

      return (
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>
            <div className="w-96 max-w-full rounded-2xl border border-border bg-white p-6">
              <Story />
            </div>
          </MemoryRouter>
        </QueryClientProvider>
      );
    },
  ],
} satisfies Meta<typeof LoginForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Filled: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(
      canvas.getByLabelText(/Email address/i),
      "alice@example.com",
    );
    await userEvent.type(canvas.getByLabelText(/Password/i), "Password123!");
  },
};

export const WithValidationErrors: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Log in" }));
  },
};

export const WithInvalidEmailError: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(
      canvas.getByLabelText(/Email address/i),
      "not-an-email",
    );
    await userEvent.type(canvas.getByLabelText(/Password/i), "Password123!");
    await userEvent.click(canvas.getByRole("button", { name: "Log in" }));
  },
};

export const WithInvalidCredentialsError: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(
      canvas.getByLabelText(/Email address/i),
      "wrong@example.com",
    );
    await userEvent.type(canvas.getByLabelText(/Password/i), "WrongPass123!");
    await userEvent.click(canvas.getByRole("button", { name: "Log in" }));
  },
};

export const Submitting: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(
      canvas.getByLabelText(/Email address/i),
      "pending@example.com",
    );
    await userEvent.type(canvas.getByLabelText(/Password/i), "Password123!");
    await userEvent.click(canvas.getByRole("button", { name: "Log in" }));
  },
};
