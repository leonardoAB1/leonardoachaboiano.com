import { describe, expect, it } from "vitest";
import { buildVcard } from "@/lib/vcard";

const contact = {
  givenName: "Ana",
  familyName: "Pérez; López",
  title: "Engineer, robots",
  email: "ana@example.com",
  phone: "(+41)00 000 00 00",
  website: "https://example.com",
  linkedin: "https://www.linkedin.com/in/ana",
};

describe("buildVcard", () => {
  it("ends every line with CRLF, as the format requires", () => {
    const card = buildVcard(contact);
    expect(card.startsWith("BEGIN:VCARD\r\nVERSION:3.0\r\n")).toBe(true);
    expect(card.endsWith("END:VCARD\r\n")).toBe(true);
    expect(card.replaceAll("\r\n", "")).not.toMatch(/[\r\n]/);
  });

  it("escapes separators and keeps only dialable characters", () => {
    const lines = buildVcard(contact).split("\r\n");
    expect(lines).toContain("N:Pérez\\; López;Ana;;;");
    expect(lines).toContain("TITLE:Engineer\\, robots");
    expect(lines).toContain("TEL;TYPE=CELL:+41000000000");
  });
});
