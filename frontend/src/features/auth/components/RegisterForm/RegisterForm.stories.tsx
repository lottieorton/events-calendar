import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { userEvent, within } from "storybook/test";
import { makeUser } from "../../../../lib/utils/test-utils";
import RegisterForm from "./RegisterForm";

const mockRegisterFetch: typeof window.fetch = async (input, init) => {
  const url = input.toString();

  if (url.includes("/auth/register")) {
    const rawBody = typeof init?.body === "string" ? init.body : "{}";
    const parsed = JSON.parse(rawBody) as {
      email?: string;
      firstName?: string;
      lastName?: string;
    };

    if (parsed.email === "pending@example.com") {
      return new Promise<Response>(() => {});
    }

    if (parsed.email === "taken@example.com") {
      return {
        ok: false,
        status: 409,
        json: async () => ({
          status: 409,
          error: "Conflict",
          message: "An account with this email already exists",
        }),
      } as Response;
    }

    return {
      ok: true,
      status: 201,
      json: async () =>
        makeUser({
          email: parsed.email ?? "alice@example.com",
          firstName: parsed.firstName ?? "Alice",
          lastName: parsed.lastName ?? "Smith",
        }),
    } as Response;
  }

  return Promise.reject(new Error(`Unmocked request in Storybook: ${url}`));
};

const meta = {
  title: "Auth/RegisterForm",
  component: RegisterForm,
  tags: ["autodocs"],
  decorators: [
    (Story) => {
      window.fetch = mockRegisterFetch;
      const queryClient = new QueryClient({
        defaultOptions: {
          queries: { retry: false },
          mutations: { retry: false },
        },
      });

      return (
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>
            <div className="w-md max-w-full rounded-2xl border border-border bg-white p-6">
              <Story />
            </div>
          </MemoryRouter>
        </QueryClientProvider>
      );
    },
  ],
} satisfies Meta<typeof RegisterForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Filled: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText(/First name/i), "Alice");
    await userEvent.type(canvas.getByLabelText(/Last name/i), "Smith");
    await userEvent.type(
      canvas.getByLabelText(/Email address/i),
      "alice@example.com",
    );
    await userEvent.type(canvas.getByLabelText(/^Password/i), "Password123!");
    await userEvent.type(
      canvas.getByLabelText(/Confirm password/i),
      "Password123!",
    );
  },
};

export const WithValidationErrors: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Create account" }),
    );
  },
};

export const WithPasswordMismatchError: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText(/First name/i), "Alice");
    await userEvent.type(canvas.getByLabelText(/Last name/i), "Smith");
    await userEvent.type(
      canvas.getByLabelText(/Email address/i),
      "alice@example.com",
    );
    await userEvent.type(canvas.getByLabelText(/^Password/i), "Password123!");
    await userEvent.type(
      canvas.getByLabelText(/Confirm password/i),
      "Different123!",
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Create account" }),
    );
  },
};

export const WithError: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText(/First name/i), "Alice");
    await userEvent.type(canvas.getByLabelText(/Last name/i), "Smith");
    await userEvent.type(
      canvas.getByLabelText(/Email address/i),
      "taken@example.com",
    );
    await userEvent.type(canvas.getByLabelText(/^Password/i), "Password123!");
    await userEvent.type(
      canvas.getByLabelText(/Confirm password/i),
      "Password123!",
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Create account" }),
    );
  },
};

export const Submitting: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText(/First name/i), "Alice");
    await userEvent.type(canvas.getByLabelText(/Last name/i), "Smith");
    await userEvent.type(
      canvas.getByLabelText(/Email address/i),
      "pending@example.com",
    );
    await userEvent.type(canvas.getByLabelText(/^Password/i), "Password123!");
    await userEvent.type(
      canvas.getByLabelText(/Confirm password/i),
      "Password123!",
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Create account" }),
    );
  },
};
