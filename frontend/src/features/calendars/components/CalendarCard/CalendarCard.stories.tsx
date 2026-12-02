import type { Meta, StoryObj } from "@storybook/react-vite";
import { makeCalendar } from "../../../../lib/utils/test-utils";
import CalendarCard from "./CalendarCard";
import { fn } from "storybook/test";

const meta = {
  title: "Calendars/CalendarCard",
  component: CalendarCard,
  tags: ["autodocs"],
  args: {
    calendar: makeCalendar(),
    selected: true,
    onUpdate: fn(),
    onDelete: fn(),
  },
} satisfies Meta<typeof CalendarCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Selected: Story = {};

export const Unselected: Story = {
  args: { selected: false },
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col w-100 gap-1 max-w-full">
      <CalendarCard
        calendar={makeCalendar()}
        selected
        onUpdate={fn()}
        onDelete={fn()}
      />
      <CalendarCard
        calendar={makeCalendar()}
        selected={false}
        onUpdate={fn()}
        onDelete={fn()}
      />
      <CalendarCard
        calendar={makeCalendar({ name: "Work", color: "purple" })}
        selected
        onUpdate={fn()}
        onDelete={fn()}
      />
      <CalendarCard
        calendar={makeCalendar({ name: "Work", color: "purple" })}
        selected={false}
        onUpdate={fn()}
        onDelete={fn()}
      />
      <CalendarCard
        calendar={makeCalendar({ name: "Family", color: "green" })}
        selected
        onUpdate={fn()}
        onDelete={fn()}
      />
      <CalendarCard
        calendar={makeCalendar({ name: "Family", color: "green" })}
        selected={false}
        onUpdate={fn()}
        onDelete={fn()}
      />
      <CalendarCard
        calendar={makeCalendar({ name: "Household", color: "pink" })}
        selected
        onUpdate={fn()}
        onDelete={fn()}
      />
      <CalendarCard
        calendar={makeCalendar({ name: "Household", color: "pink" })}
        selected={false}
        onUpdate={fn()}
        onDelete={fn()}
      />
    </div>
  ),
};
