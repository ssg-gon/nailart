"use client";

import AetherHero from "@/components/main/hero";
import { NailArtLogo } from "@/components/main/logo";
import { useAuth } from "@/components/auth/auth-context";

/**
 * Pure-SVG mockup of an AI-generated YouTube thumbnail (no icon fonts/libraries).
 * A fanned stack of cards implies multiple generated variations, with a
 * YouTube-style play button, an "AI" badge, sparkle marks, and a duration pill.
 */
function ThumbnailMockup() {
  return (
    <svg
      viewBox="0 0 580 360"
      role="img"
      aria-label="AI가 생성한 유튜브 썸네일 미리보기"
      style={{ width: "100%", maxWidth: 560, height: "auto", display: "block" }}
    >
      <defs>
        <linearGradient id="na-thumb" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F97316" />
          <stop offset="0.5" stopColor="#DB2777" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
        <linearGradient id="na-play" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF1A3C" />
          <stop offset="1" stopColor="#CC0022" />
        </linearGradient>
        <linearGradient id="na-sheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="0.4" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        {/* 4-point sparkle, drawn once and reused */}
        <path
          id="na-sparkle"
          d="M0,-10 C1.4,-3 3,-1.4 10,0 C3,1.4 1.4,3 0,10 C-1.4,3 -3,1.4 -10,0 C-3,-1.4 -1.4,-3 0,-10 Z"
          fill="#ffffff"
        />
      </defs>

      {/* Fanned stack behind the main card (implies multiple variations) */}
      <rect
        x="80"
        y="34"
        width="480"
        height="270"
        rx="22"
        fill="#ffffff"
        fillOpacity="0.06"
        stroke="#ffffff"
        strokeOpacity="0.14"
      />
      <rect
        x="60"
        y="42"
        width="480"
        height="270"
        rx="22"
        fill="#ffffff"
        fillOpacity="0.10"
        stroke="#ffffff"
        strokeOpacity="0.18"
      />

      {/* Main thumbnail card (16:9) */}
      <g>
        <rect
          x="40"
          y="50"
          width="480"
          height="270"
          rx="22"
          fill="#ffffff"
          fillOpacity="0.14"
          stroke="#ffffff"
          strokeOpacity="0.30"
        />
        {/* Image area */}
        <rect x="52" y="62" width="456" height="246" rx="14" fill="url(#na-thumb)" />
        <rect x="52" y="62" width="456" height="246" rx="14" fill="url(#na-sheen)" />

        {/* AI badge (top-left) */}
        <g>
          <rect
            x="66"
            y="76"
            width="70"
            height="30"
            rx="15"
            fill="#000000"
            fillOpacity="0.42"
            stroke="#ffffff"
            strokeOpacity="0.35"
          />
          <use href="#na-sparkle" transform="translate(84,91) scale(0.5)" />
          <text
            x="98"
            y="96"
            fill="#ffffff"
            fontSize="15"
            fontWeight="700"
            fontFamily="'Indie Flower', system-ui, sans-serif"
            letterSpacing="0.06em"
          >
            AI
          </text>
        </g>

        {/* Play button */}
        <rect x="228" y="148" width="104" height="74" rx="18" fill="url(#na-play)" />
        <path d="M268,167 L268,203 L302,185 Z" fill="#ffffff" />

        {/* Duration pill (bottom-right) */}
        <rect x="436" y="272" width="58" height="24" rx="6" fill="#000000" fillOpacity="0.7" />
        <text
          x="465"
          y="289"
          fill="#ffffff"
          fontSize="13"
          fontWeight="600"
          textAnchor="middle"
          fontFamily="'Indie Flower', system-ui, sans-serif"
        >
          10:24
        </text>
      </g>

      {/* Sparkle marks */}
      <use href="#na-sparkle" transform="translate(524,58) scale(1.2)" opacity="0.95" />
      <use href="#na-sparkle" transform="translate(548,110) scale(0.65)" opacity="0.75" />
      <use href="#na-sparkle" transform="translate(60,318) scale(0.85)" opacity="0.85" />
    </svg>
  );
}

export default function Home() {
  const { user, loading } = useAuth();
  const loggedIn = !loading && !!user;

  return (
    <AetherHero
      title="클릭을 부르는 유튜브 썸네일, 1초 만에"
      subtitle="영상 주제만 입력하세요. Nail Art의 AI가 클릭률 높은 썸네일을 자동으로 디자인합니다."
      ctaLabel={loggedIn ? "대시보드로 이동" : "무료로 시작하기"}
      ctaHref={loggedIn ? "/dashboard" : "/auth"}
      secondaryCtaLabel="만든 예시 보기"
      secondaryCtaHref="/gallery"
      maxWidth={760}
      brand={<NailArtLogo />}
      visual={<ThumbnailMockup />}
    />
  );
}
