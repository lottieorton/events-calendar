import { faRightFromBracket } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import TextButton from "../../../../ui/components/TextButton/TextButton";
import { useCurrentUser, useLogout } from "../../hooks/auth-hooks";

export default function UserMenu() {
  const { data: user } = useCurrentUser();
  const { mutate: logoutUser, isPending } = useLogout();

  return (
    <div className="flex items-center gap-3">
      {user && (
        <span className="hidden sm:inline font-main text-sm font-medium text-pale-purple 3xl:text-lg">
          Hi, {user.firstName}
        </span>
      )}
      <TextButton
        variant="secondary"
        size="sm"
        disabled={isPending}
        onClick={() => logoutUser()}
      >
        <span className="inline-flex items-center gap-1.5">
          <FontAwesomeIcon icon={faRightFromBracket} />
          <span>{isPending ? "Logging out..." : "Log out"}</span>
        </span>
      </TextButton>
    </div>
  );
}
