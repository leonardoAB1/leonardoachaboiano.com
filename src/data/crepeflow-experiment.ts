export type Level = -1 | 0 | 1;

export interface ExperimentSetting {
  // Text lives in messages under the story step's experiment.settings.<id>.
  id: string;
  unit?: string;
  digits: number;
  // Low, middle, and high.
  values: [number, number, number];
}

export const experimentSettings: ExperimentSetting[] = [
  { id: "fanPower", digits: 3, values: [0.85, 0.925, 1] },
  { id: "fanTail", unit: "°", digits: 0, values: [5, 15, 25] },
  { id: "flowRate", unit: "g/s", digits: 0, values: [12, 13, 14] },
  { id: "fanInset", unit: "mm", digits: 1, values: [5, 12.5, 20] },
  { id: "plateCentre", unit: "mm", digits: 0, values: [-46, -44, -42] },
  { id: "scraperHeight", unit: "mm", digits: 1, values: [38.9, 40.2, 41.5] },
];

// Definitive screening design: one row per run, one level per setting in the
// order above. Output of dsd(6) in code/maus_export/doe.py of
// leonardoAB1/maus-crepe-insights.
export const experimentRuns: Level[][] = [
  [0, 1, 1, 1, 1, 1],
  [-1, 0, 1, 1, -1, 1],
  [-1, -1, 0, 1, 1, -1],
  [-1, -1, -1, 0, 1, 1],
  [-1, 1, -1, -1, 0, 1],
  [-1, -1, 1, -1, -1, 0],
  [-1, 1, -1, 1, -1, -1],
  [-1, 1, 1, -1, 1, -1],
  [0, -1, -1, -1, -1, -1],
  [1, 0, -1, -1, 1, -1],
  [1, 1, 0, -1, -1, 1],
  [1, 1, 1, 0, -1, -1],
  [1, -1, 1, 1, 0, -1],
  [1, 1, -1, 1, 1, 0],
  [1, -1, 1, -1, 1, 1],
  [1, -1, -1, 1, -1, 1],
  [0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0],
];
