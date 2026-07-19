import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/dashboard/navbar";
import { PromptArea } from "@/components/dashboard/prompt-area";

/** Post-login landing page. Server-gated on the Supabase session. */
export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth");

  const name =
    (user.user_metadata?.full_name as string | undefined) ??
    (user.user_metadata?.name as string | undefined) ??
    "크리에이터";
  const email = user.email ?? "";
  const avatarUrl =
    (user.user_metadata?.avatar_url as string | undefined) ??
    (user.user_metadata?.picture as string | undefined) ??
    null;
  const avatarInitial = (name.trim()[0] ?? "N").toUpperCase();

  return (
    <main
      style={{
        position: "relative",
        minHeight: "100vh",
        color: "#ededed",
        backgroundColor: "#181818",
        // Plain grid tiles (thin lines), not a checkerboard.
        backgroundImage:
          "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
        fontFamily:
          "var(--font-geist-sans), 'Noto Sans KR', system-ui, sans-serif",
      }}
    >
      <Navbar
        name={name}
        email={email}
        avatarUrl={avatarUrl}
        avatarInitial={avatarInitial}
      />
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: "96px 24px 48px",
        }}
      >
        <PromptArea />
      </div>
    </main>
  );
}
