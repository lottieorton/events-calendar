import { faEllipsis } from "@fortawesome/free-solid-svg-icons";
import Dropdown from "../../../../ui/components/Dropdown/Dropdown";
import { calendarVariantClasses, type Calendar } from "../../types";
import DropdownItem from "../../../../ui/components/DropdownItem/DropdownItem";

interface CalendarCardProps {
  calendar: Calendar;
  selected: boolean;
  onUpdate: (calendar: Calendar) => void;
  onDelete: (calendar: Calendar) => void;
}

export default function CalendarCard({
  calendar,
  selected,
  onUpdate,
  onDelete,
}: CalendarCardProps) {
  return (
    <article
      className={`flex items-center justify-between p-3 border-2 text-d-purple gap-1.5 rounded-xl ${selected ? calendarVariantClasses[calendar.color]["selected"] : "bg-stone-50 text-pale-purple border-border"}`}
    >
      <div className="flex items-center gap-1.5">
        <div
          className={`${calendarVariantClasses[calendar.color]["dotColor"]} rounded-full h-1.5 w-1.5`}
        />
        <p className="font-main font-semibold text-xs 3xl:text-base">
          {calendar.name}
        </p>
      </div>
      <Dropdown icon={faEllipsis} label="More">
        <DropdownItem
          label="Edit"
          onClick={() => {
            onUpdate(calendar);
          }}
        />
        <DropdownItem
          label="Delete"
          variant="danger"
          onClick={() => onDelete(calendar)}
        />
      </Dropdown>
    </article>
  );
}
