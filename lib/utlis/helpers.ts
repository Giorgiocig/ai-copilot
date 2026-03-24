import { ChartData } from "./interfaces";

export const extractChart = (
  text: string,
): { text: string; chart: ChartData | null } => {
  const match = text.match(/\{"chart":\s*\{[\s\S]*?\}\s*\}/);
  if (!match) return { text, chart: null };
  try {
    const parsed = JSON.parse(match[0]);
    return { text: text.replace(match[0], "").trim(), chart: parsed.chart };
  } catch {
    return { text, chart: null };
  }
};
