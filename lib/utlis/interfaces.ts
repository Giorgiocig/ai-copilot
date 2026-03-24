import { UIMessage } from "ai";
import { FormEvent } from "react";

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
  setInput: (arg: string) => void;
}

export interface ChatInputProps {
  input: string;
  onChange: (value: string) => void;
  onSubmit: (e: any) => void;
  isLoading: boolean;
}

export interface SuggestionsProps {
  setInput: (arg: string) => void;
}
