import { SUGGESTIONS } from "@/lib/utlis/constants";
import { SuggestionsProps } from "@/lib/utlis/interfaces";
import React from "react";

export default function Suggestions({ setInput }: SuggestionsProps) {
  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {SUGGESTIONS.map((suggestion, idx) => (
        <button
          key={idx}
          className="px-3.5 py-1.75 border border-[#2a2a3e] rounded-full text-[13px] text-[#9997b3] cursor-pointer transition-all hover:border-[#7c6af7] hover:text-[#c4c0f0] bg-transparent"
          onClick={() => setInput(suggestion)}
        >
          {suggestion}
        </button>
      ))}
    </div>
  );
}
