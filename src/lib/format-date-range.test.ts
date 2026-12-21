import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { formatDateRange } from "@/lib/format-date-range";

describe("formatDateRange", () => {
  const original = process.env.TZ;

  afterEach(() => {
    process.env.TZ = original;
  });

  for (const zone of ["America/La_Paz", "Europe/Zurich", "Asia/Tokyo"]) {
    describe(`in ${zone}`, () => {
      beforeEach(() => {
        process.env.TZ = zone;
      });

      it("keeps the stored month", () => {
        expect(
          formatDateRange({ year: 2025, month: 8 }, "present", "en", "Present"),
        ).toBe("Aug 2025 - Present");
        expect(
          formatDateRange(
            { year: 2024, month: 1 },
            { year: 2024, month: 6 },
            "en",
            "Present",
          ),
        ).toBe("Jan - Jun 2024");
      });
    });
  }
});
