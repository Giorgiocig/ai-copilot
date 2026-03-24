"use client";

import { useEffect, useRef } from "react";
import { MessageBubble } from "./MessageBubble";
import { MessageListProps } from "@/lib/utlis/interfaces";
import Suggestions from "./Suggestions";

export function MessageList({
  messages,
  isLoading,
  setInput,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col gap-6 max-w-275 w-full mx-auto box-border">
      {messages.length === 0 && (
        <div className="m-auto text-center py-12">
          <h2 className="text-[22px] font-semibold text-[#e8e6e0] m-0 mb-2">
            Interroga il tuo database
          </h2>
          <p className="text-sm text-[#6b6a7a] m-0 mb-6">
            Scrivi una domanda in italiano o inglese
          </p>
          <Suggestions setInput={setInput} />
        </div>
      )}

      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}

      {isLoading && (
        <div className="flex gap-1.5 py-2">
          <span className="w-1.75 h-1.75 rounded-full bg-[#7c6af7] animate-pulse" />
          <span className="w-1.75 h-1.75 rounded-full bg-[#7c6af7] animate-pulse [animation-delay:0.2s]" />
          <span className="w-1.75 h-1.75 rounded-full bg-[#7c6af7] animate-pulse [animation-delay:0.4s]" />
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
