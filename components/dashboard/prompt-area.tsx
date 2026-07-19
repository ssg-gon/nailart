"use client";

import { useState } from "react";
import { PromptBox } from "./prompt-box";

/** Center of the dashboard: a heading and the large PromptBox input. */
export function PromptArea() {
  const [note, setNote] = useState<string | null>(null);

  function handleSend() {
    // TODO: wire to the thumbnail generation backend.
    setNote("썸네일 생성 기능은 곧 제공됩니다.");
  }

  return (
    <div className="pa">
      <h1 className="pa-title">어떤 썸네일을 만들까요?</h1>
      <p className="pa-sub">영상 주제나 분위기를 자유롭게 적어보세요.</p>

      <PromptBox className="pa-box" onSend={handleSend} />

      {note ? (
        <p role="status" className="pa-note">
          {note}
        </p>
      ) : null}

      <style jsx>{`
        .pa {
          width: 100%;
          max-width: 760px;
          text-align: center;
        }
        .pa-title {
          margin: 0;
          font-size: clamp(2rem, 5vw, 3rem);
          font-weight: 700;
          letter-spacing: -0.02em;
          color: #f5f5f5;
        }
        .pa-sub {
          margin: 12px 0 28px;
          color: rgba(255, 255, 255, 0.55);
          font-size: 1.05rem;
        }
        .pa :global(.pa-box) {
          text-align: left;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5);
        }
        .pa-note {
          margin: 18px 0 0;
          font-size: 0.92rem;
          color: #ffe9c7;
        }
      `}</style>
    </div>
  );
}
