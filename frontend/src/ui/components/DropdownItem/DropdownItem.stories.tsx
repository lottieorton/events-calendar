import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import DropdownItem from "./DropdownItem";

const meta = {
  title: "UI/DropdownItem",
  component: DropdownItem,
  tags: ["autodocs"],
  args: {
    label: "Edit",
    onClick: fn(),
    variant: "default",
  },
} satisfies Meta<typeof DropdownItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Danger: Story = {
  args: {
    variant: "danger",
  },
};
