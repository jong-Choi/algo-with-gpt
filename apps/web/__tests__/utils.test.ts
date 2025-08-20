import { describe, expect, test } from "vitest";
import { sum } from "@/utils/sum";
import { multiply } from "@/utils/multiply";

describe("web utils", () => {
  test("sum", () => {
    expect(sum(1, 2)).toBe(3);
  });

  test("multiply", () => {
    expect(multiply(2, 4)).toBe(8);
  });
});
