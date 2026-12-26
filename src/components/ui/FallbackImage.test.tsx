import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FallbackImage } from "./FallbackImage";

const first = "https://images.example.com/first.jpg";
const second = "https://images.example.com/second.jpg";

describe("FallbackImage", () => {
  it("loads the image straight from its origin", () => {
    render(<FallbackImage src={first} alt="Los Italians" sizes="100px" />);

    expect(screen.getByRole("img", { name: "Los Italians" })).toHaveAttribute(
      "src",
      first,
    );
  });

  it("shows the placeholder when there is no image", () => {
    render(<FallbackImage src={null} alt="Los Italians" sizes="100px" />);

    expect(
      screen.getByRole("img", { name: "Los Italians (imagem indisponível)" }),
    ).toBeInTheDocument();
  });

  it("recovers from a failure when the source changes", () => {
    const { rerender } = render(
      <FallbackImage src={first} alt="Los Italians" sizes="100px" />,
    );
    fireEvent.error(screen.getByRole("img"));
    expect(
      screen.getByRole("img", { name: "Los Italians (imagem indisponível)" }),
    ).toBeInTheDocument();

    rerender(<FallbackImage src={second} alt="Los Italians" sizes="100px" />);

    expect(screen.getByRole("img", { name: "Los Italians" })).toHaveAttribute(
      "src",
      second,
    );
  });
});
