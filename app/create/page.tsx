import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import ShaderBackground from "@/components/main/shader-background";
import { NailArtLogo } from "@/components/main/logo";

export default async function CreatePage() {
  const session = await auth();
  if (!session?.user) redirect("/auth");

  const user = session.user;

  return (
    <ShaderBackground
      height="100vh"
      overlayGradient="linear-gradient(180deg, #000000aa, #00000066 45%, #00000099)"
      ariaLabel="작업 공간 배경"
    >
      {/* Brand top-left */}
      <a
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
      </a>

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
            환영합니다{user.name ? `, ${user.name}` : ""} 👋
          </h1>
          <p style={{ margin: "10px 0 28px", opacity: 0.85, lineHeight: 1.6 }}>
            {user.email}
            <br />
            로그인되었습니다. 여기에서 AI 썸네일 생성 기능을 붙이면 됩니다.
          </p>

          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <button
              type="submit"
              style={{
                width: "100%",
                padding: "13px 18px",
                borderRadius: 12,
                font: "inherit",
                fontWeight: 600,
                color: "#fff",
                cursor: "pointer",
                border: "none",
                background:
                  "linear-gradient(180deg, rgba(255,255,255,.2), rgba(255,255,255,.06))",
                boxShadow:
                  "inset 0 0 0 1px rgba(255,255,255,.28), 0 10px 30px rgba(0,0,0,.25)",
                backdropFilter: "blur(6px) saturate(120%)",
              }}
            >
              로그아웃
            </button>
          </form>
        </div>
      </div>
    </ShaderBackground>
  );
}
