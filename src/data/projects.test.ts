import { describe, expect, it } from "vitest";
import { mainProjects, otherProjects } from "@/data/projects";

describe("otherProjects", () => {
  it("lists every other project once, starting after the current one", () => {
    mainProjects.forEach((current, index) => {
      const others = otherProjects(current);
      const following = mainProjects[(index + 1) % mainProjects.length];
      expect(others[0]).toBe(following);
      expect(others).not.toContain(current);
      expect(new Set(others).size).toBe(mainProjects.length - 1);
    });
  });
});
