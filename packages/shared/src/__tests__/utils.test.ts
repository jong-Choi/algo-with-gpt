import { describe, expect, test } from "vitest";
import { sum } from "../utils/sum.js";
import { multiply } from "../utils/multiply.js";

describe("shared utils", () => {
  test("sum", () => {
    expect(sum(10, 20)).toBe(30);
  });

  test("multiply", () => {
    expect(multiply(7, 6)).toBe(42);
  });
});
