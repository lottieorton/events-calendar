import { render, screen } from "@testing-library/react";
import Dropdown from "./Dropdown";
import { faEllipsis } from "@fortawesome/free-solid-svg-icons";
import userEvent from "@testing-library/user-event";

describe("Dropdown", () => {
  it("Should open the dropdown when click on the dropdown button", async () => {
    const user = userEvent.setup();

    render(
      <Dropdown label="Edit" icon={faEllipsis}>
        <div>Child component</div>
      </Dropdown>,
    );

    const dropdownBtn = screen.getByRole("button", { name: "Edit" });
    await user.click(dropdownBtn);

    const children = screen.getByText("Child component");
    expect(children).toBeInTheDocument();
  });

  it("Should close the dropdown when dropdown is open and dropdown button is clicked", async () => {
    const user = userEvent.setup();

    render(
      <Dropdown label="Edit" icon={faEllipsis}>
        <div>Child component</div>
      </Dropdown>,
    );

    const dropdownBtn = screen.getByRole("button", { name: "Edit" });
    await user.click(dropdownBtn);

    const children = screen.getByText("Child component");
    expect(children).toBeInTheDocument();

    await user.click(dropdownBtn);

    expect(children).not.toBeInTheDocument();
  });

  it("Should close the dropdown when dropdown is open and click outside the dropdown", async () => {
    const user = userEvent.setup();

    render(
      <div>
        <Dropdown label="Edit" icon={faEllipsis}>
          <div>Child component</div>
        </Dropdown>
        <p>Sibling element</p>
      </div>,
    );

    const dropdownBtn = screen.getByRole("button", { name: "Edit" });
    await user.click(dropdownBtn);

    const children = screen.getByText("Child component");
    expect(children).toBeInTheDocument();

    const dropDownSibling = screen.getByText("Sibling element");
    await user.click(dropDownSibling);

    expect(children).not.toBeInTheDocument();
  });
});
