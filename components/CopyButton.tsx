"use client";

import { useEffect, useState } from "react";

export function CopyButton({ text, children }: { text: string; children: string }) {
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 2000);
    return () => clearTimeout(timer);
  }, [message]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Copied");
    } catch {
      setMessage("Select the text to copy");
    }
  }

  return (
    <button className="chip" onClick={copy} aria-live="polite">
      {message || children}
    </button>
  );
}
