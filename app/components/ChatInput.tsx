"use client";

import type { FormEvent } from "react";

interface Props {
  input: string;
  onChange: (value: string) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  isLoading: boolean;
}

export function ChatInput({ input, onChange, onSubmit, isLoading }: Props) {
  return (
    <div className="px-6 pb-6 pt-4 bg-[#0a0a0f] border-t border-[#1e1e2e]">
      <form
        onSubmit={onSubmit}
        className="flex items-end gap-2.5 max-w-215 mx-auto bg-[#13131f] border border-[#2a2a3e] rounded-[14px] p-2.5 transition-colors focus-within:border-[#7c6af7]"
      >
        <textarea
          value={input}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Chiedi qualcosa sul database…"
          rows={1}
          disabled={isLoading}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          className="flex-1 bg-transparent border-none outline-none text-[#e8e6e0] text-sm font-sans resize-none leading-relaxed max-h-35 overflow-y-auto placeholder-[#3e3d52] disabled:opacity-50"
        />

        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="w-8.5 h-8.5 rounded-[9px] bg-[#7c6af7] text-white text-lg flex items-center justify-center shrink-0 transition-opacity disabled:opacity-35 disabled:cursor-default hover:opacity-90"
        >
          {isLoading ? <span className="animate-pulse">…</span> : "↑"}
        </button>
      </form>
    </div>
  );
}
