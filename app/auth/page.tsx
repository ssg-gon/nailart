'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import ShaderBackground from '@/components/main/shader-background';
import { NailArtLogo } from '@/components/main/logo';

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
      overlayGradient="linear-gradient(180deg, #000000aa, #00000066 45%, #00000099)"
      ariaLabel="로그인 배경"
    >
      {/* Brand top-left, links back to landing */}
      <Link
        href="/"
        aria-label="Nail Art 홈으로"
        style={{
          position: 'absolute',
          top: 'min(5vw, 32px)',
          left: 'min(6vw, 48px)',
          zIndex: 3,
          textDecoration: 'none',
        }}
      >
        <NailArtLogo />
      </Link>

      {/* Centered login card */}
      <div
        style={{
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 'min(6vw, 48px)',
          color: '#ffffff',
          fontFamily:
            "'Indie Flower', 'Noto Sans KR', ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, 'Helvetica Neue', Arial",
        }}
      >
        <div
          role="main"
          style={{
            width: '100%',
            maxWidth: 400,
            padding: 36,
            borderRadius: 20,
            textAlign: 'center',
            background: 'rgba(255,255,255,0.10)',
            boxShadow:
              'inset 0 0 0 1px rgba(255,255,255,0.22), 0 24px 60px rgba(0,0,0,0.45)',
            backdropFilter: 'blur(16px) saturate(120%)',
            WebkitBackdropFilter: 'blur(16px) saturate(120%)',
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: 'clamp(1.9rem, 4vw, 2.4rem)',
              fontWeight: 700,
              letterSpacing: '-0.01em',
            }}
          >
            Nail Art 시작하기
          </h1>
          <p style={{ margin: '10px 0 28px', opacity: 0.85, lineHeight: 1.6 }}>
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

          <p style={{ margin: '24px 0 0', fontSize: '0.85rem', opacity: 0.7, lineHeight: 1.6 }}>
            계속 진행하면 서비스 약관 및 개인정보 처리방침에 동의하는 것으로 간주됩니다.
          </p>
        </div>
      </div>

      <style jsx>{`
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
      `}</style>
    </ShaderBackground>
  );
}
