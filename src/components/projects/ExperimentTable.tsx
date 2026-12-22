import { useFormatter } from "next-intl";
import type { ReactElement } from "react";
import {
  experimentRuns,
  experimentSettings,
  type Level,
} from "@/data/crepeflow-experiment";
import { cn } from "@/lib/utils";

export interface ExperimentText {
  caption: string;
  run: string;
  settings: Record<string, string>;
  low: string;
  middle: string;
  high: string;
  note: string;
}

interface ExperimentTableProps {
  text: ExperimentText;
}

const levelClasses: Record<Level, string> = {
  [-1]: "bg-surface-1 text-ink-1",
  0: "bg-brand/25 text-ink-1",
  1: "bg-brand text-white",
};

export function ExperimentTable({ text }: ExperimentTableProps): ReactElement {
  const format = useFormatter();
  const legend: [Level, string][] = [
    [-1, text.low],
    [0, text.middle],
    [1, text.high],
  ];

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-wrap gap-2 text-sm">
        {legend.map(([level, label]) => (
          <li
            key={level}
            className={cn("rounded px-3 py-1", levelClasses[level])}
          >
            {label}
          </li>
        ))}
      </ul>
      <section
        className="overflow-x-auto"
        aria-label={text.caption}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable box needs focus to scroll by keyboard.
        tabIndex={0}
      >
        <table className="w-full min-w-[40rem] border-separate border-spacing-0.5 text-center text-sm tabular-nums">
          <caption className="sr-only">{text.caption}</caption>
          <thead>
            <tr>
              <th scope="col" className="px-2 py-2 font-medium text-ink-2">
                {text.run}
              </th>
              {experimentSettings.map((setting) => (
                <th
                  key={setting.id}
                  scope="col"
                  className="px-2 py-2 align-bottom font-medium text-ink-2"
                >
                  {text.settings[setting.id]}
                  {setting.unit ? (
                    <span className="block font-normal text-ink-3">
                      {setting.unit}
                    </span>
                  ) : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {experimentRuns.map((levels, index) => {
              const run = index + 1;
              return (
                <tr key={run}>
                  <th scope="row" className="px-2 py-1 font-normal text-ink-3">
                    {run}
                  </th>
                  {experimentSettings.map((setting, column) => {
                    const level = levels[column];
                    return (
                      <td
                        key={setting.id}
                        className={cn("rounded px-2 py-1", levelClasses[level])}
                      >
                        {format.number(setting.values[level + 1], {
                          minimumFractionDigits: setting.digits,
                        })}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      <p className="text-sm leading-6 text-ink-3">{text.note}</p>
    </div>
  );
}
