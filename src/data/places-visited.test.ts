import { describe, expect, it } from "vitest";
import { airports, flightRoutes } from "@/data/flight-routes";
import { visitedCountries, visitedPlaces } from "@/data/places-visited";

const inRange = ([lat, lng]: [number, number]) =>
  lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;

describe("visited places", () => {
  it("covers exactly the 21 countries he has been to", () => {
    expect([...visitedCountries].sort()).toEqual(
      [
        "AR",
        "AT",
        "BO",
        "BR",
        "CA",
        "CH",
        "CL",
        "CO",
        "DE",
        "ES",
        "FR",
        "GB",
        "HR",
        "IT",
        "NL",
        "NO",
        "PA",
        "PL",
        "PT",
        "SK",
        "US",
      ].sort(),
    );
  });

  it("lists every place once, with valid coordinates", () => {
    const names = visitedPlaces.map((p) => `${p.name}|${p.country}`);
    expect(new Set(names).size).toBe(names.length);
    for (const place of visitedPlaces) {
      expect(inRange(place.coordinates), place.name).toBe(true);
    }
  });

  it("holds no dates", () => {
    for (const place of visitedPlaces) {
      expect(Object.keys(place).sort()).toEqual([
        "coordinates",
        "country",
        "name",
      ]);
    }
  });
});

describe("flight routes", () => {
  it("uses only known three-letter airports with valid coordinates", () => {
    for (const [code, coords] of Object.entries(airports)) {
      expect(code).toMatch(/^[A-Z]{3}$/);
      expect(inRange(coords), code).toBe(true);
    }
    for (const [from, to] of flightRoutes) {
      expect(airports[from], from).toBeDefined();
      expect(airports[to], to).toBeDefined();
      expect(from).not.toBe(to);
    }
  });

  it("lists each route once, whichever the direction", () => {
    const keys = flightRoutes.map(([a, b]) => [a, b].sort().join("-"));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("uses every airport in at least one route", () => {
    const used = new Set(flightRoutes.flat());
    expect(Object.keys(airports).filter((code) => !used.has(code))).toEqual([]);
  });
});
