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

  it("shows a single year once", () => {
    expect(formatDateRange({ year: 2024 }, { year: 2024 }, "en", "")).toBe(
      "2024",
    );
    expect(formatDateRange({ year: 2018 }, { year: 2019 }, "en", "")).toBe(
      "2018 - 2019",
    );
  });
});
