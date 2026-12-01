import type { Meta, StoryObj } from "@storybook/react-vite";
import { faEllipsis } from "@fortawesome/free-solid-svg-icons";
import Dropdown from "./Dropdown";

const meta = {
  title: "UI/Dropdown",
  component: Dropdown,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="flex justify-center p-10 min-h-50">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Dropdown>;

export default meta;
type Story = StoryObj<typeof Dropdown>;

export const Default: Story = {
  args: {
    icon: faEllipsis,
    label: "More",
    children: (
      <>
        <button onClick={() => {}} className="w-full" role="menuitem">
          Edit
        </button>
        <button onClick={() => {}} className="w-full" role="menuitem">
          Delete
        </button>
      </>
    ),
  },
};

// export const Primary: Story = {
//   args: {
//     variant: "primary",
//   },
// };

// export const Secondary: Story = {
//   args: {
//     variant: "secondary",
//   },
// };
