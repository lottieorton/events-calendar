import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import AuthTabs from "./AuthTabs";

const meta = {
  title: "Auth/AuthTabs",
  component: AuthTabs,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <MemoryRouter>
        <div className="w-96 max-w-full">
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
  args: {
    activeTab: "login",
  },
} satisfies Meta<typeof AuthTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const LoginActive: Story = {};

export const RegisterActive: Story = {
  args: {
    activeTab: "register",
  },
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <AuthTabs activeTab="login" />
      <AuthTabs activeTab="register" />
    </div>
  ),
};
