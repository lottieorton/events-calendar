import type { Meta, StoryObj } from "@storybook/react-vite";
import TextButton from "../TextButton/TextButton";
import Header from "./Header";

const meta = {
  title: "UI/Header",
  component: Header,
  tags: ["autodocs"],
} satisfies Meta<typeof Header>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithActions: Story = {
  args: {
    children: (
      <TextButton variant="secondary" size="sm">
        Log out
      </TextButton>
    ),
  },
};
