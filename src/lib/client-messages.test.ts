import { describe, expect, it } from "vitest";
import { pickMessages } from "@/lib/client-messages";

const messages = {
  Nav: { cv: "CV" },
  Projects: {
    talos: { title: "TALOS", story: "long" },
    labels: { back: "Back" },
  },
};

describe("pickMessages", () => {
  it("keeps only the listed paths and leaves the catalog untouched", () => {
    const copy = structuredClone(messages);
    expect(
      pickMessages(messages, [
        "Nav",
        "Projects.talos.title",
        "Projects.labels",
      ]),
    ).toEqual({
      Nav: { cv: "CV" },
      Projects: { talos: { title: "TALOS" }, labels: { back: "Back" } },
    });
    expect(messages).toEqual(copy);
  });

  it("fails on a path that does not exist", () => {
    expect(() => pickMessages(messages, ["Nav.blog"])).toThrow("Nav.blog");
  });
});
