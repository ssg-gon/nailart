import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import ShaderBackground from "@/components/main/shader-background";
import { NailArtLogo } from "@/components/main/logo";
import { SignOutButton } from "./sign-out-button";

export default async function CreatePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth");

  const name =
    (user.user_metadata?.full_name as string | undefined) ??
    (user.user_metadata?.name as string | undefined) ??
    null;

  return (
    <ShaderBackground
      height="100vh"
      overlayGradient="linear-gradient(180deg, #000000aa, #00000066 45%, #00000099)"
      ariaLabel="작업 공간 배경"
    >
      {/* Brand top-left */}
      <Link
        href="/"
        aria-label="Nail Art 홈으로"
        style={{
          position: "absolute",
          top: "min(5vw, 32px)",
          left: "min(6vw, 48px)",
          zIndex: 3,
          textDecoration: "none",
        }}
      >
        <NailArtLogo />
      </Link>

      <div
        style={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "min(6vw, 48px)",
          color: "#ffffff",
          textAlign: "center",
          fontFamily:
            "'Indie Flower', 'Noto Sans KR', ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, 'Helvetica Neue', Arial",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 480,
            padding: 36,
            borderRadius: 20,
            background: "rgba(255,255,255,0.10)",
            boxShadow:
              "inset 0 0 0 1px rgba(255,255,255,0.22), 0 24px 60px rgba(0,0,0,0.45)",
            backdropFilter: "blur(16px) saturate(120%)",
            WebkitBackdropFilter: "blur(16px) saturate(120%)",
          }}
        >
          <h1 style={{ margin: 0, fontSize: "clamp(1.9rem, 4vw, 2.4rem)", fontWeight: 700 }}>
            환영합니다{name ? `, ${name}` : ""} 👋
          </h1>
          <p style={{ margin: "10px 0 28px", opacity: 0.85, lineHeight: 1.6 }}>
            {user.email}
            <br />
            Supabase로 로그인되었습니다. 여기에 AI 썸네일 생성 기능을 붙이면 됩니다.
          </p>

          <SignOutButton />
        </div>
      </div>
    </ShaderBackground>
  );
}
