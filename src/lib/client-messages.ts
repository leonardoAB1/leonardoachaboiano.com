import type { AbstractIntlMessages } from "next-intl";

/**
 * Keep only the given dotted paths of a message catalog. Messages handed to
 * client components are serialized into the page, so each page sends only the
 * texts its client components read.
 */
export function pickMessages(
  messages: AbstractIntlMessages,
  paths: readonly string[],
): AbstractIntlMessages {
  const picked: AbstractIntlMessages = {};
  for (const path of paths) {
    const keys = path.split(".");
    let source: AbstractIntlMessages[string] = messages;
    let target = picked;
    for (const [index, key] of keys.entries()) {
      const next: AbstractIntlMessages[string] | undefined =
        typeof source === "string" ? undefined : source[key];
      if (next === undefined) throw new Error(`Missing message: ${path}`);
      if (index === keys.length - 1) {
        target[key] = next;
      } else {
        const existing = target[key];
        const child =
          existing && typeof existing !== "string" ? { ...existing } : {};
        target[key] = child;
        target = child;
      }
      source = next;
    }
  }
  return picked;
}
