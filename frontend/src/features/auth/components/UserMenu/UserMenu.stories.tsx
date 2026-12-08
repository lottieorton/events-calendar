import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { userEvent, within } from "storybook/test";
import { makeUser } from "../../../../lib/utils/test-utils";
import { CURRENT_USER_KEY } from "../../hooks/auth-hooks";
import UserMenu from "./UserMenu";

const meta = {
  title: "Auth/UserMenu",
  component: UserMenu,
  tags: ["autodocs"],
  decorators: [
    (Story, context) => {
      const pendingLogout = Boolean(context.parameters?.pendingLogout);

      window.fetch = async (input) => {
        const url = input.toString();

        if (url.includes("/auth/logout")) {
          if (pendingLogout) {
            return new Promise<Response>(() => {});
          }
          return { ok: true, status: 204 } as Response;
        }

        if (url.includes("/users/current")) {
          return {
            ok: true,
            status: 200,
            json: async () => makeUser(),
          } as Response;
        }

        return Promise.reject(
          new Error(`Unmocked request in Storybook: ${url}`),
        );
      };

      const queryClient = new QueryClient({
        defaultOptions: {
          queries: { retry: false, staleTime: Infinity },
          mutations: { retry: false },
        },
      });
      queryClient.setQueryData([CURRENT_USER_KEY], makeUser());

      return (
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>
            <div className="flex justify-end p-4 border border-border bg-white rounded-xl">
              <Story />
            </div>
          </MemoryRouter>
        </QueryClientProvider>
      );
    },
  ],
} satisfies Meta<typeof UserMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LoggingOut: Story = {
  parameters: {
    pendingLogout: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Log out" }));
  },
};
