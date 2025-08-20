import { describe, expect, test } from "vitest";
import { sum } from "@/utils/sum";
import { multiply } from "@/utils/multiply";

describe("api utils", () => {
  test("sum", () => {
    expect(sum(3, 4)).toBe(7);
  });

  test("multiply", () => {
    expect(multiply(5, 6)).toBe(30);
  });
});
