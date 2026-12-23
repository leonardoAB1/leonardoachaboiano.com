import { describe, expect, it } from "vitest";
import { mainProjects, nextProject } from "@/data/projects";

describe("nextProject", () => {
  it("visits every project once before returning to the first", () => {
    const visited = new Set<string>();
    let project = mainProjects[0];
    do {
      visited.add(project.id);
      project = nextProject(project);
    } while (!visited.has(project.id));
    expect(project.id).toBe(mainProjects[0].id);
    expect(visited.size).toBe(mainProjects.length);
  });
});
