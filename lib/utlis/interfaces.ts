import { UIMessage } from "ai";

export interface ChartData {
  type: "bar" | "line" | "pie";
  title: string;
  data: Record<string, unknown>[];
  xKey: string;
  yKey: string;
}

export interface DynamicChartProps {
  chart: ChartData;
}

export interface MessageListProps {
  messages: UIMessage[];
  isLoading: boolean;
}
