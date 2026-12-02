import CalendarCard from "../CalendarCard/CalendarCard";
import { useCalendars } from "../../hooks/calendar-hooks";
import Alert from "../../../../ui/components/Alert/Alert";
import Spinner from "../../../../ui/components/Spinner/Spinner";
import IconButton from "../../../../ui/components/IconButton/IconButton";
import { faPlus } from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";
import Modal from "../../../../ui/components/Modal/Modal";
import CreateCalendarForm from "../CreateCalendarForm/CreateCalendarForm";
import type { Calendar } from "../../types";
import UpdateCalendarForm from "../UpdateCalendarForm/UpdateCalendarForm";
import DeleteCalendarCheck from "../DeleteCalendarCheck/DeleteCalendarCheck";

export type ModalState =
  | null
  | { type: "create"; calendar: null }
  | { type: "update"; calendar: Calendar }
  | { type: "delete"; calendar: Calendar };

export default function CalendarList() {
  const { data: calendars = [], isLoading, isError } = useCalendars();

  const [modal, setModal] = useState<ModalState>(null);

  const onCreate = () => setModal({ type: "create", calendar: null });
  const onUpdate = (calendar: Calendar) =>
    setModal({ type: "update", calendar: calendar });
  const onDelete = (calendar: Calendar) =>
    setModal({ type: "delete", calendar: calendar });
  const closeModal = () => setModal(null);

  if (isError) {
    return (
      <Alert variant="error" title="Failed to fetch calendars">
        Issue fetching calendars. Please try refreshing the page.
      </Alert>
    );
  }

  if (isLoading) {
    return <Spinner />;
  }

  return (
    <section className="flex flex-col gap-2">
      <div className="flex justify-between items-center">
        <h2 className="font-main font-semibold text-sm 3xl:text-base">
          My Calendars
        </h2>
        <IconButton
          icon={faPlus}
          label="Add calendar"
          onClick={onCreate}
          variant="secondary"
        />
      </div>
      {calendars.map((c) => {
        return (
          <CalendarCard
            key={c.id}
            calendar={c}
            selected
            onUpdate={onUpdate}
            onDelete={onDelete}
          />
        );
      })}
      <Modal
        open={modal?.type === "create"}
        title="Create Calendar"
        onClose={closeModal}
      >
        {modal?.type === "create" && (
          <CreateCalendarForm onSuccess={closeModal} onCancel={closeModal} />
        )}
      </Modal>
      <Modal
        open={modal?.type === "update"}
        title="Update Calendar"
        onClose={closeModal}
      >
        {modal?.calendar && (
          <UpdateCalendarForm
            onSuccess={closeModal}
            onCancel={closeModal}
            calendar={modal.calendar}
          />
        )}
      </Modal>
      <Modal
        open={modal?.type === "delete"}
        title="Delete Calendar"
        onClose={closeModal}
      >
        {modal?.calendar && (
          <DeleteCalendarCheck
            onSuccess={closeModal}
            onCancel={closeModal}
            calendar={modal.calendar}
          />
        )}
      </Modal>
    </section>
  );
}
