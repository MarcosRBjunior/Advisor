import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { samplePlace } from "../../../../tests/sample-place";
import { PlaceCard } from "./PlaceCard";

describe("PlaceCard", () => {
  it("shows the details of the place", () => {
    render(<PlaceCard place={samplePlace({ reviewCount: 1 })} />);

    expect(
      screen.getByRole("heading", { name: "Los Italians" }),
    ).toBeInTheDocument();
    expect(screen.getByText("1 avaliação")).toBeInTheDocument();
    expect(screen.getByText("Rua de Exemplo, 100")).toBeInTheDocument();
    expect(screen.getByText("+55 31 0000-0000")).toBeInTheDocument();
  });

  it("leaves out everything the provider did not supply", () => {
    render(
      <PlaceCard
        place={samplePlace({
          rating: null,
          reviewCount: null,
          address: null,
          phone: null,
        })}
      />,
    );

    expect(screen.getByText("Sem nota")).toBeInTheDocument();
    expect(screen.queryByText(/avaliaç/)).not.toBeInTheDocument();
    expect(screen.queryByText("📍")).not.toBeInTheDocument();
    expect(screen.queryByText("📞")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("opens external links in a new tab without access to this page", () => {
    render(
      <PlaceCard place={samplePlace({ websiteUrl: "https://example.com/" })} />,
    );

    const link = screen.getByRole("link", { name: /Website de Los Italians/ });
    expect(link).toHaveAttribute("href", "https://example.com/");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("never renders an unsafe link", () => {
    render(
      <PlaceCard place={samplePlace({ websiteUrl: "javascript:alert(1)" })} />,
    );

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
