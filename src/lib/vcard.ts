export interface VcardContact {
  givenName: string;
  familyName: string;
  title: string;
  email: string;
  phone: string;
  website: string;
  linkedin: string;
}

function escapeText(value: string): string {
  return value.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
}

/** Contact file for phones. Version 3.0 is the one iOS and Android both read. */
export function buildVcard(contact: VcardContact): string {
  const given = escapeText(contact.givenName);
  const family = escapeText(contact.familyName);
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${family};${given};;;`,
    `FN:${given} ${family}`,
    `TITLE:${escapeText(contact.title)}`,
    `EMAIL;TYPE=INTERNET:${contact.email}`,
    `TEL;TYPE=CELL:${contact.phone.replace(/[^+\d]/g, "")}`,
    `URL:${contact.website}`,
    `item1.URL:${contact.linkedin}`,
    "item1.X-ABLabel:LinkedIn",
    "END:VCARD",
    "",
  ].join("\r\n");
}
