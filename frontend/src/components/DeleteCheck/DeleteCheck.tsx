import Alert from "../../ui/components/Alert/Alert";
import TextButton from "../../ui/components/TextButton/TextButton";

interface DeleteCheckProps {
  itemName: string;
  itemId: number;
  onDelete: (id: number) => void;
  onCancel: () => void;
  isPending: boolean;
  errorMsg?: string;
}

export default function DeleteCheck({
  itemName,
  itemId,
  onDelete,
  onCancel,
  isPending,
  errorMsg,
}: DeleteCheckProps) {
  return (
    <div className="flex flex-col gap-2">
      {errorMsg && (
        <Alert variant="error" title="Error">
          {errorMsg}
        </Alert>
      )}
      <p className="font-main pb-3 text-base">
        Are you sure you want to delete{" "}
        <span className="font-extrabold text-secondary">{itemName}</span>?
      </p>
      <div className="grid grid-cols-2 w-full gap-2">
        <TextButton variant="secondary" size="lg" onClick={onCancel}>
          Cancel
        </TextButton>
        <TextButton
          size="lg"
          onClick={() => onDelete(itemId)}
          disabled={isPending}
        >
          Delete
        </TextButton>
      </div>
    </div>
  );
}
