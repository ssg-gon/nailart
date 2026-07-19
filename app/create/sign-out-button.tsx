"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/auth-context";

/** Signs out via the global AuthContext, then returns to the landing page. */
export function SignOutButton() {
  const { signOut } = useAuth();
  const router = useRouter();

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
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
  );
}
