import DeleteCheck from "../../../../components/DeleteCheck/DeleteCheck";
import { useDeleteEvent } from "../../hooks/event-hooks";
import type { Event } from "../../types";

interface DeleteEventCheckProps {
  event: Event;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function DeleteEventCheck({
  event,
  onSuccess,
  onCancel,
}: DeleteEventCheckProps) {
  const { mutate: deleteEvent, isPending, isError } = useDeleteEvent();

  const onDelete = (eventId: number): void => {
    deleteEvent(eventId, {
      onSuccess: () => {
        onSuccess();
      },
    });
  };

  return (
    <DeleteCheck
      itemName={event.title}
      itemId={event.id}
      onDelete={onDelete}
      onCancel={onCancel}
      isPending={isPending}
      errorMsg={
        isError
          ? "Something went wrong. Please try again or refresh the page."
          : undefined
      }
    />
  );
}
