import { faSun } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export default function Logo() {
  return (
    <div className="flex items-center gap-1.5 font-sans text-d-purple text-xl font-extrabold 3xl:gap-2.5 3xl:text-2xl">
      <div className="flex items-center justify-center bg-secondary rounded-lg text-white p-1 leading-none aspect-square">
        <FontAwesomeIcon icon={faSun} />
      </div>
      <h2>my time</h2>
    </div>
  );
}
