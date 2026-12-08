import Calendar from "../../components/Calendar/Calendar";
import CalendarList from "../../features/calendars/components/CalendarList/CalendarList";

export default function CalendarDashboard() {
  return (
    <div className="flex flex-col-reverse lg:flex-row lg:py-10 lg:px-4 lg:gap-4 max-w-7xl w-full">
      <div className="p-4 sm:px-6 lg:w-72 xl:w-80 lg:shrink-0">
        <CalendarList />
      </div>
      <div className="lg:flex-1 lg:justify-start">
        <Calendar />
      </div>
    </div>
  );
}
