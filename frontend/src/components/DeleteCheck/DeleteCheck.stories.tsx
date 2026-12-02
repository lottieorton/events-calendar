import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import DeleteCheck from "./DeleteCheck";

const meta = {
  title: "Components/DeleteCheck",
  component: DeleteCheck,
  decorators: [
    (Story) => {
      return (
        <div className="border border-border p-4">
          <Story />
        </div>
      );
    },
  ],
  tags: ["autodocs"],
  args: {
    itemName: "Go to the gym",
    itemId: 1,
    onDelete: fn(),
    onCancel: fn(),
    isPending: false,
  },
} satisfies Meta<typeof DeleteCheck>;
export default meta;
type Story = StoryObj<typeof DeleteCheck>;

export const Default: Story = {};

export const Pending: Story = {
  args: {
    isPending: true,
  },
};

export const WithError: Story = {
  args: {
    errorMsg: "Something went wrong. Please try again or refresh the page.",
  },
};
