import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Rating } from "./Rating";

describe("Rating", () => {
  it("announces the value using Brazilian formatting", () => {
    render(<Rating value={4.5} />);

    expect(
      screen.getByRole("img", { name: "Nota 4,5 de 5" }),
    ).toBeInTheDocument();
  });

  it("fills the stars in proportion to the value", () => {
    render(<Rating value={4.5} />);

    expect(screen.getByRole("img").lastElementChild).toHaveStyle({
      width: "90%",
    });
  });

  it("distinguishes a missing rating from zero", () => {
    render(<Rating value={null} />);

    expect(screen.getByText("Sem nota")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
