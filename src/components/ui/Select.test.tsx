import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { Select } from "./Select";

const options = [
  { value: "restaurants", label: "Restaurantes" },
  { value: "hotels", label: "Hotéis" },
] as const;

it("reports the chosen value through its labelled control", async () => {
  const onChange = vi.fn();
  render(
    <Select
      label="Tipo"
      value="restaurants"
      options={options}
      onChange={onChange}
    />,
  );

  const select = screen.getByRole("combobox", { name: "Tipo" });
  expect(select).toHaveValue("restaurants");

  await userEvent.selectOptions(select, "Hotéis");

  expect(onChange).toHaveBeenCalledExactlyOnceWith("hotels");
});
