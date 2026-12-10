import { expect, it } from "vitest";

it("provides indexedDB", () => {
  expect(typeof indexedDB).not.toBe("undefined");
});

it("provides working localStorage", () => {
  localStorage.setItem("k", "v");
  expect(localStorage.getItem("k")).toBe("v");
});
