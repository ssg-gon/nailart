"use client";

import { useEffect, useState } from "react";
import { PromptBox } from "./prompt-box";

type Provider = "claude" | "antigravity";

type GenerateResult = {
  job_id: string;
  provider?: Provider;
  png_url?: string;
  thumb_url?: string;
  elapsed_ms?: number;
};

const PROVIDER_LABELS: Record<Provider, string> = {
  claude: "Claude · SVG",
  antigravity: "Antigravity · PNG",
};

/** Center of the dashboard: a heading, the PromptBox, and the generated result. */
export function PromptArea() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [provider, setProvider] = useState<Provider>("claude");

  useEffect(() => {
    if (!loading) return;
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [loading]);

  async function handleSend(prompt: string) {
    setError(null);
    setResult(null);
    setElapsed(0);
    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, provider }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error ?? "썸네일 생성에 실패했습니다.");
      }
      setResult(data as GenerateResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "썸네일 생성에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="pa">
      <h1 className="pa-title">어떤 썸네일을 만들까요?</h1>
      <p className="pa-sub">영상 주제나 분위기를 자유롭게 적어보세요.</p>

      <div className="pa-provider" role="group" aria-label="생성 엔진 선택">
        <span className="pa-provider-label">생성 엔진</span>
        {(Object.keys(PROVIDER_LABELS) as Provider[]).map((p) => (
          <button
            key={p}
            type="button"
            className={`pa-provider-btn${provider === p ? " active" : ""}`}
            aria-pressed={provider === p}
            onClick={() => setProvider(p)}
            disabled={loading}
          >
            {PROVIDER_LABELS[p]}
          </button>
        ))}
      </div>

      <PromptBox className="pa-box" onSend={handleSend} busy={loading} />

      {loading ? (
        <p role="status" className="pa-status">
          <span className="pa-spinner" aria-hidden="true" />
          썸네일을 생성하는 중… 경과 {elapsed}s (수십 초 걸릴 수 있어요)
        </p>
      ) : null}

      {error ? (
        <p role="alert" className="pa-error">
          {error}
        </p>
      ) : null}

      {result?.png_url ? (
        <div className="pa-result">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={result.png_url} alt="생성된 썸네일" className="pa-result-img" />
          <div className="pa-result-actions">
            <a href={result.png_url} target="_blank" rel="noopener noreferrer">
              PNG 열기
            </a>
            {result.provider ? (
              <span className="pa-elapsed">{PROVIDER_LABELS[result.provider]}</span>
            ) : null}
            {typeof result.elapsed_ms === "number" ? (
              <span className="pa-elapsed">
                {(result.elapsed_ms / 1000).toFixed(1)}s
              </span>
            ) : null}
          </div>
        </div>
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
        .pa-provider {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin: 0 0 16px;
          padding: 6px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.12);
        }
        .pa-provider-label {
          font-size: 0.82rem;
          color: rgba(255, 255, 255, 0.45);
          padding: 0 6px 0 10px;
        }
        .pa-provider-btn {
          font: inherit;
          font-size: 0.88rem;
          font-weight: 600;
          color: rgba(255, 255, 255, 0.7);
          background: transparent;
          border: none;
          cursor: pointer;
          padding: 7px 14px;
          border-radius: 999px;
          transition: background 0.15s ease, color 0.15s ease;
        }
        .pa-provider-btn:hover:not(:disabled) {
          color: #fff;
        }
        .pa-provider-btn.active {
          color: #fff;
          background: linear-gradient(135deg, #f97316, #db2777, #7c3aed);
        }
        .pa-provider-btn:disabled {
          cursor: default;
          opacity: 0.6;
        }
        .pa :global(.pa-box) {
          text-align: left;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5);
        }
        .pa-status {
          margin: 20px 0 0;
          display: inline-flex;
          align-items: center;
          gap: 10px;
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.95rem;
        }
        .pa-spinner {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          border: 2px solid rgba(255, 255, 255, 0.25);
          border-top-color: #fff;
          animation: pa-spin 0.8s linear infinite;
        }
        @keyframes pa-spin {
          to {
            transform: rotate(360deg);
          }
        }
        .pa-error {
          margin: 20px 0 0;
          font-size: 0.92rem;
          color: #ffd7d7;
          background: rgba(220, 38, 38, 0.16);
          border: 1px solid rgba(248, 113, 113, 0.36);
          padding: 10px 12px;
          border-radius: 10px;
        }
        .pa-result {
          margin: 28px 0 0;
        }
        .pa-result-img {
          width: 100%;
          height: auto;
          border-radius: 16px;
          border: 1px solid rgba(255, 255, 255, 0.12);
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5);
          background: #0e0e0e;
        }
        .pa-result-actions {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 18px;
          margin-top: 14px;
          font-size: 0.9rem;
        }
        .pa-result-actions a {
          color: #99ceff;
          text-decoration: none;
        }
        .pa-result-actions a:hover {
          text-decoration: underline;
        }
        .pa-elapsed {
          color: rgba(255, 255, 255, 0.4);
        }
      `}</style>
    </div>
  );
}
