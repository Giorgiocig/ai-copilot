"use client";

import type { UIMessage } from "ai";
import { DynamicChart } from "./DynamicChart";
import { useMemo } from "react";
import { extractChart } from "@/lib/utlis/helpers";

export function MessageBubble({ message }: { message: UIMessage }) {
  const textContent = useMemo(
    () =>
      message.parts
        .filter((p) => p.type === "text")
        .map((p) => (p as { type: "text"; text: string }).text)
        .join(""),
    [message.parts],
  );

  const toolParts = useMemo(
    () => message.parts.filter((p) => p.type.startsWith("tool-")),
    [message.parts],
  );

  const { text, chart } = useMemo(
    () => extractChart(textContent),
    [textContent],
  );

  return (
    <div className="flex flex-col gap-3 px-4 w-full">
      {/* Tool badges */}
      {toolParts.map((part, i) => {
        const tp = part as {
          type: string;
          state: string;
          input?: { sql?: string; explanation?: string };
          output?: { data?: unknown[]; rowCount?: number; error?: string };
        };

        const isPending =
          tp.state === "input-streaming" || tp.state === "input";
        const isDone = tp.state === "output-available";
        const hasError =
          typeof tp.output?.error === "string" && tp.output.error.length > 0;

        return (
          <div
            key={i}
            className="flex flex-col gap-2 px-4 py-3 bg-[#0f0f1a] border border-[#2a2a3e] rounded-xl text-xs text-violet-400 max-w-[85%]"
          >
            <span>
              {isPending
                ? "⚡ Generando SQL…"
                : hasError
                  ? `⚡ Errore SQL: ${tp.output!.error}`
                  : isDone
                    ? `⚡ Query eseguita · ${tp.output?.rowCount ?? 0} righe`
                    : "⚡ Elaborando…"}
            </span>
            {isDone && !hasError && tp.input?.sql && (
              <code className="font-mono text-[11px] text-blue-400 bg-[#0a0a15] px-3 py-2 rounded-md whitespace-pre-wrap break-all leading-relaxed">
                {tp.input.sql}
              </code>
            )}
          </div>
        );
      })}

      {/* Testo risposta */}
      {text && (
        <div className="max-w-[85%] bg-[#13131f] text-[#e8e6e0] border border-[#1e1e2e] px-4 py-3 rounded-2xl rounded-bl-sm text-sm leading-relaxed whitespace-pre-wrap">
          {text}
        </div>
      )}

      {/* Grafico — larghezza piena, altezza automatica */}
      {chart && (
        <div className="w-full">
          <DynamicChart chart={chart} />
        </div>
      )}
    </div>
  );
}
