import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";

import { network } from "../../../tests/network";
import { samplePlace } from "../../../tests/sample-place";
import { ExploreScreen } from "./ExploreScreen";

function servePlaces() {
  const requests: string[] = [];
  network.use(
    http.get("*/api/places", ({ request }) => {
      const category = new URL(request.url).searchParams.get("category") ?? "";
      requests.push(category);
      return HttpResponse.json({
        data: [
          samplePlace({ id: "a", name: `${category} A`, rating: 4 }),
          samplePlace({ id: "b", name: `${category} B`, rating: 3.5 }),
        ],
      });
    }),
  );
  return requests;
}

const cardTitles = () =>
  screen
    .queryAllByRole("listitem")
    .map((item) => within(item).getByRole("heading").textContent);

describe("ExploreScreen", () => {
  // The list must work even when the map does not.
  beforeEach(() =>
    network.use(
      http.get("https://tiles.openfreemap.org/*", () => HttpResponse.error()),
    ),
  );

  it("starts with restaurants and switches category", async () => {
    servePlaces();
    render(<ExploreScreen />);
    await screen.findByText("restaurants A");
    expect(
      screen.getByRole("heading", { level: 2, name: "Restaurantes" }),
    ).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText("Tipo"), "Hotéis");

    await screen.findByText("hotels A");
    expect(
      screen.getByRole("heading", { level: 2, name: "Hotéis" }),
    ).toBeInTheDocument();
    expect(cardTitles()).toEqual(["hotels A", "hotels B"]);
  });

  it("filters by rating without a new request", async () => {
    const requests = servePlaces();
    render(<ExploreScreen />);
    await screen.findByText("restaurants A");
    const rating = screen.getByLabelText("Avaliação");

    await userEvent.selectOptions(rating, "4 ou mais");
    expect(cardTitles()).toEqual(["restaurants A"]);
    const list = screen.getByRole("region", { name: "Restaurantes" });
    expect(within(list).getByRole("status")).toHaveTextContent("1 lugar");

    await userEvent.selectOptions(rating, "4,5 ou mais");
    expect(
      screen.getByText("Nenhum lugar com essa avaliação."),
    ).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: "Limpar filtro" }),
    );
    expect(cardTitles()).toHaveLength(2);
    expect(requests).toEqual(["restaurants"]);
  });

  it("explains an empty area", async () => {
    network.use(
      http.get("*/api/places", () => HttpResponse.json({ data: [] })),
    );
    render(<ExploreScreen />);

    expect(
      await screen.findByText("Nenhum lugar nesta área."),
    ).toBeInTheDocument();
  });

  it("recovers from a failure", async () => {
    network.use(
      http.get("*/api/places", () => HttpResponse.error(), { once: true }),
    );
    render(<ExploreScreen />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Sem conexão");

    servePlaces();
    await userEvent.click(
      screen.getByRole("button", { name: "Tentar novamente" }),
    );

    expect(await screen.findByText("restaurants A")).toBeInTheDocument();
  });
});
