import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { DestinationSuggestion, SuggestDestinations } from "../types";
import { SearchBox } from "./SearchBox";

function suggestion(name: string): DestinationSuggestion {
  return {
    id: name,
    name,
    region: "Brasil",
    resolve: async () => ({ id: name, name, coordinates: { lat: 1, lng: 2 } }),
  };
}

function setup(suggest: SuggestDestinations, isAvailable = true) {
  const onSelect = vi.fn();
  render(
    <SearchBox
      isAvailable={isAvailable}
      onSelect={onSelect}
      suggest={suggest}
    />,
  );
  return { onSelect, input: screen.getByRole("combobox") };
}

const cities = [suggestion("Belo Horizonte"), suggestion("Belém")];

describe("SearchBox", () => {
  it("searches once after a pause and selects with the keyboard", async () => {
    const suggest = vi.fn(async () => cities);
    const { input, onSelect } = setup(suggest);

    await userEvent.type(input, "Belo Horiz");
    await screen.findByRole("option", { name: /Belo Horizonte/ });
    expect(suggest).toHaveBeenCalledExactlyOnceWith("Belo Horiz");

    await userEvent.keyboard("{ArrowDown}");
    expect(input).toHaveAttribute(
      "aria-activedescendant",
      screen.getByRole("option", { name: /Belém/ }).id,
    );
    await userEvent.keyboard("{Enter}");

    await waitFor(() =>
      expect(onSelect).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ name: "Belém" }),
      ),
    );
    expect(input).toHaveValue("Belém");
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
    expect(suggest).toHaveBeenCalledOnce();
  });

  it("selects with the mouse", async () => {
    const { input, onSelect } = setup(async () => cities);
    await userEvent.type(input, "Belo");

    await userEvent.click(await screen.findByRole("option", { name: /Belém/ }));

    await waitFor(() => expect(onSelect).toHaveBeenCalledOnce());
  });

  it("closes with Escape and does not search short texts", async () => {
    const suggest = vi.fn(async () => cities);
    const { input } = setup(suggest);

    await userEvent.type(input, "Be ");
    await act(() => new Promise((resolve) => setTimeout(resolve, 350)));
    expect(suggest).not.toHaveBeenCalled();

    await userEvent.type(input, "lo");
    await screen.findAllByRole("option");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
  });

  it("ignores suggestions for a previous text", async () => {
    const pending = new Map<string, (found: DestinationSuggestion[]) => void>();
    const { input } = setup(
      (text) => new Promise((resolve) => pending.set(text, resolve)),
    );

    await userEvent.type(input, "Belo");
    await waitFor(() => expect(pending.has("Belo")).toBe(true));
    await userEvent.clear(input);
    await userEvent.type(input, "Recife");
    await waitFor(() => expect(pending.has("Recife")).toBe(true));

    await act(async () => pending.get("Recife")?.([suggestion("Recife")]));
    await act(async () => pending.get("Belo")?.(cities));

    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByRole("option")).toHaveTextContent("Recife");
  });

  it("explains when nothing is found or the search fails", async () => {
    const suggest = vi
      .fn<SuggestDestinations>()
      .mockResolvedValueOnce([])
      .mockRejectedValueOnce(new Error("denied"));
    const { input } = setup(suggest);

    await userEvent.type(input, "Xyz");
    expect(
      await screen.findByText("Nenhum destino encontrado."),
    ).toBeInTheDocument();

    await userEvent.type(input, "w");
    expect(
      await screen.findByText("Não foi possível buscar destinos."),
    ).toBeInTheDocument();
  });

  it("explains when the chosen destination cannot be loaded", async () => {
    const { input, onSelect } = setup(async () => [
      {
        ...suggestion("Belém"),
        resolve: () => Promise.reject(new Error("denied")),
      },
    ]);
    await userEvent.type(input, "Belém");
    await screen.findByRole("option");
    await userEvent.keyboard("{Enter}");

    expect(
      await screen.findByText("Não foi possível buscar destinos."),
    ).toBeInTheDocument();
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("is disabled while the map service is unavailable", () => {
    const { input } = setup(async () => cities, false);

    expect(input).toBeDisabled();
  });
});
