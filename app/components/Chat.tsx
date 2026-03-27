"use client";

import { useChat } from "@ai-sdk/react";
import { ChatInput } from "./ChatInput";
import { MessageList } from "./MessageList";
import { useState } from "react";
import { DefaultChatTransport } from "ai";

export function Chat() {
  const [input, setInput] = useState("");

  const { messages, status, sendMessage } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage({ text: input });
    setInput("");
  };

  const isLoading = status === "streaming" || status === "submitted";

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0f] text-[#e8e6e0] font-sans">
      {/* Header */}
      <header className="sticky top-0 z-10 px-6 py-4 bg-[#0a0a0f] border-b border-[#1e1e2e]">
        <div className="flex items-center gap-2.5 max-w-275 mx-auto">
          <span className="text-xl text-[#7c6af7]">◈</span>
          <span className="text-[15px] font-semibold tracking-wider uppercase">
            SQL Copilot
          </span>
        </div>
      </header>

      {/* Messages Area */}
      <main className="flex-1 overflow-y-auto">
        <MessageList
          messages={messages}
          isLoading={isLoading}
          setInput={setInput}
        />
      </main>

      {/* Input */}
      <footer className="p-4 md:p-6 bg-linear-to-t from-[#0a0a0f] to-transparent">
        <ChatInput
          input={input}
          onChange={setInput}
          onSubmit={handleSubmit}
          isLoading={isLoading}
        />
      </footer>
    </div>
  );
}
