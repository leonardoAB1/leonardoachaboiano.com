import type { ReactElement } from "react";
import { people } from "@/data/people";

const names = new RegExp(`(${Object.keys(people).join("|")})`);

interface LinkedNamesProps {
  text: string;
}

export function LinkedNames({ text }: LinkedNamesProps): ReactElement {
  return (
    <>
      {text.split(names).map((part) =>
        people[part] ? (
          <a
            key={part}
            href={people[part]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand underline-offset-4 hover:underline"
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
