'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/auth/auth-context';
import ShaderBackground from '@/components/main/shader-background';

// Showcase video in the left panel.
const YOUTUBE_ID = 'cmjfW6jGe_0';

/** Google "G" brand mark — pure SVG, no icon library. */
function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

export default function AuthPage() {
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  // Already signed in? Skip the login screen.
  useEffect(() => {
    if (!authLoading && user) router.replace('/dashboard');
  }, [authLoading, user, router]);

  async function handleGoogle() {
    setNotice(null);
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    // 성공 시 Google로 리다이렉트되므로 이 아래는 실행되지 않음
    if (error) {
      setLoading(false);
      setNotice('로그인을 시작할 수 없습니다. 잠시 후 다시 시도해 주세요.');
    }
  }

  return (
    <ShaderBackground
      className="na-auth"
      height="100vh"
      overlayGradient="linear-gradient(180deg, #00000066, #00000033 45%, #00000066)"
      ariaLabel="로그인 배경"
    >
      <div className="na-split">
        {/* Left (3): dark-veiled showcase — video on top, oversized brand below */}
        <section className="na-left">
          <div className="na-left-veil" aria-hidden="true" />
          <div className="na-left-content">
            <div className="na-showcase">
              <div className="na-video">
                <iframe
                  src={`https://www.youtube.com/embed/${YOUTUBE_ID}?rel=0&modestbranding=1`}
                  title="Nail Art 소개 영상"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
              <Link href="/" className="na-brand" aria-label="Nail Art 홈으로">
                <svg
                  className="na-brand-svg"
                  viewBox="0 0 300 64"
                  role="img"
                  aria-label="Nail Art"
                >
                  <text
                    x="0"
                    y="50"
                    textLength="300"
                    lengthAdjust="spacingAndGlyphs"
                    fontFamily="'Indie Flower', 'Noto Sans KR', cursive"
                    fontWeight="700"
                    fontSize="56"
                    fill="#ffffff"
                  >
                    Nail Art
                  </text>
                </svg>
              </Link>
            </div>
          </div>
        </section>

        {/* Right (2): the login card */}
        <section className="na-right">
          <div className="na-card" role="main">
            <h1 className="na-title">Nail Art 시작하기</h1>
            <p className="na-sub">
              Google 계정으로 로그인하고 AI 유튜브 썸네일을 만들어 보세요.
            </p>

            <button
              type="button"
              onClick={handleGoogle}
              disabled={loading}
              className="na-btn na-btn--google"
            >
              <GoogleMark />
              <span>{loading ? '연결 중…' : 'Google로 계속하기'}</span>
            </button>

            {notice ? (
              <p role="status" className="na-msg">
                {notice}
              </p>
            ) : null}

            <p className="na-terms">
              계속 진행하면 서비스 약관 및 개인정보 처리방침에 동의하는 것으로 간주됩니다.
            </p>
          </div>
        </section>
      </div>

      <style jsx>{`
        .na-split {
          height: 100%;
          display: grid;
          grid-template-columns: 3fr 2fr;
          color: #fff;
          font-family: 'Indie Flower', 'Noto Sans KR', ui-sans-serif, system-ui,
            -apple-system, Segoe UI, Roboto, 'Helvetica Neue', Arial;
        }

        /* ── Left showcase ── */
        .na-left {
          position: relative;
          overflow: hidden;
        }
        .na-left-veil {
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.45);
        }
        .na-left-content {
          position: relative;
          z-index: 1;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          padding: clamp(28px, 4vw, 64px);
        }
        /* Half-width group: video on top, brand below at the same width */
        .na-showcase {
          width: 50%;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }
        .na-video {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 9;
          border-radius: 16px;
          overflow: hidden;
          background: rgba(0, 0, 0, 0.5);
          box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.18),
            0 24px 60px rgba(0, 0, 0, 0.5);
        }
        .na-video :global(iframe) {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          border: 0;
          display: block;
        }
        /* Brand text sized to exactly the video width (SVG fills the group) */
        .na-brand {
          display: block;
          width: 100%;
          text-decoration: none;
        }
        .na-brand-svg {
          display: block;
          width: 100%;
          height: auto;
          filter: drop-shadow(0 8px 40px rgba(0, 0, 0, 0.55));
        }

        /* ── Right login card ── */
        .na-right {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: clamp(24px, 4vw, 48px);
        }
        .na-card {
          width: 100%;
          max-width: 400px;
          padding: 36px;
          border-radius: 20px;
          text-align: center;
          background: rgba(255, 255, 255, 0.1);
          box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.22),
            0 24px 60px rgba(0, 0, 0, 0.45);
          backdrop-filter: blur(16px) saturate(120%);
          -webkit-backdrop-filter: blur(16px) saturate(120%);
        }
        .na-title {
          margin: 0;
          font-size: clamp(1.9rem, 4vw, 2.4rem);
          font-weight: 700;
          letter-spacing: -0.01em;
        }
        .na-sub {
          margin: 10px 0 28px;
          opacity: 0.85;
          line-height: 1.6;
        }
        .na-terms {
          margin: 24px 0 0;
          font-size: 0.85rem;
          opacity: 0.7;
          line-height: 1.6;
        }

        /* ── Buttons / messages ── */
        .na-btn {
          width: 100%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 14px 18px;
          border-radius: 12px;
          font: inherit;
          font-weight: 600;
          font-size: 1.05rem;
          cursor: pointer;
          border: none;
          transition: transform 0.05s ease, background 0.2s ease, box-shadow 0.2s ease;
        }
        .na-btn:disabled {
          opacity: 0.6;
          cursor: default;
        }
        .na-btn:not(:disabled):active {
          transform: translateY(1px);
        }
        .na-btn--google {
          background: rgba(255, 255, 255, 0.94);
          color: #1f1f1f;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
        }
        .na-btn--google:not(:disabled):hover {
          background: #ffffff;
        }
        .na-msg {
          margin: 18px 0 0;
          font-size: 0.92rem;
          line-height: 1.4;
          padding: 10px 12px;
          border-radius: 10px;
          color: #ffe9c7;
          background: rgba(249, 115, 22, 0.16);
          border: 1px solid rgba(251, 146, 60, 0.4);
        }

        /* ── Responsive: collapse to the card on small screens ── */
        @media (max-width: 860px) {
          .na-split {
            grid-template-columns: 1fr;
          }
          .na-left {
            display: none;
          }
        }
      `}</style>
    </ShaderBackground>
  );
}
