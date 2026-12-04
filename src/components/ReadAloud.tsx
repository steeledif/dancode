"use client";
// Read aloud (owner, 4 Dec 2026): the device's own voice reads a work's text or a shared note, in British English,
// with pause, carry on and stop. Nothing is sent anywhere. Hidden where the browser can't speak.
import { useEffect, useRef, useState } from "react";

export default function ReadAloud({ text, label = "Read aloud", className = "" }: { text: string; label?: string; className?: string }) {
  const [can, setCan] = useState(false);
  const [state, setState] = useState<"idle" | "speaking" | "paused">("idle");
  const mine = useRef(false);
  useEffect(() => {
    setCan(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => { if (mine.current) window.speechSynthesis.cancel(); };
  }, []);
  if (!can || !text.trim()) return null;
  const voice = () => {
    const vs = window.speechSynthesis.getVoices();
    return vs.find((v) => v.lang === "en-GB" && /natural|neural|premium|enhanced/i.test(v.name)) ?? vs.find((v) => v.lang === "en-GB") ?? vs.find((v) => v.lang.startsWith("en"));
  };
  const start = () => {
    const s = window.speechSynthesis; s.cancel();
    // Read in sentence-sized pieces: long texts are cut off by some browsers.
    const parts = text.replace(/\s+/g, " ").match(/[^.!?]+[.!?]+["’”]?\s*|[^.!?]+$/g) ?? [text];
    const v = voice();
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p.trim());
      u.lang = "en-GB"; u.rate = 0.95; if (v) u.voice = v;
      if (i === parts.length - 1) u.onend = () => { setState("idle"); mine.current = false; };
      s.speak(u);
    });
    mine.current = true; setState("speaking");
  };
  const b = "inline-flex min-h-9 items-center gap-1.5 rounded-full border border-chip bg-card px-3 text-[13px] font-medium text-ink hover:border-ink";
  return (
    <span className={`inline-flex flex-wrap items-center gap-2 ${className}`} role="group" aria-label="Read aloud">
      {state === "idle" && <button type="button" className={b} onClick={start}><span aria-hidden="true">🔈</span>{label}</button>}
      {state === "speaking" && <button type="button" className={b} onClick={() => { window.speechSynthesis.pause(); setState("paused"); }}>Pause</button>}
      {state === "paused" && <button type="button" className={b} onClick={() => { window.speechSynthesis.resume(); setState("speaking"); }}>Carry on</button>}
      {state !== "idle" && <button type="button" className={b} onClick={() => { window.speechSynthesis.cancel(); mine.current = false; setState("idle"); }}>Stop</button>}
    </span>
  );
}
