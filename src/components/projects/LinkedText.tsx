import type { ReactElement } from "react";
import { textLinks } from "@/data/text-links";

const names = new RegExp(`\\b(${Object.keys(textLinks).join("|")})\\b`);

interface LinkedTextProps {
  text: string;
}

export function LinkedText({ text }: LinkedTextProps): ReactElement {
  return (
    <>
      {text.split(names).map((part) =>
        textLinks[part] ? (
          <a
            key={part}
            href={textLinks[part]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent underline-offset-4 hover:underline"
          >
            {part}
          </a>
        ) : (
          part
        ),
      )}
    </>
  );
}
