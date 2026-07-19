"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { NailArtLogo } from "@/components/main/logo";
import { useAuth } from "@/components/auth/auth-context";

/**
 * Dashboard navbar — transparent bar. Two independent "floating" pill buttons:
 * the logo (left) and a profile popover (right). Hovering the avatar reveals a
 * sign-out popover beneath it.
 */
export function Navbar({
  name,
  email,
  avatarUrl,
  avatarInitial,
}: {
  name: string;
  email: string;
  avatarUrl: string | null;
  avatarInitial: string;
}) {
  const { signOut } = useAuth();
  const router = useRouter();

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <nav className="nav">
      <Link href="/" className="nav-float nav-logo" aria-label="Nail Art 홈으로">
        <NailArtLogo size={30} />
      </Link>

      <div className="nav-profile">
        <button
          type="button"
          className="nav-float nav-avatar"
          style={
            avatarUrl ? { backgroundImage: `url(${avatarUrl})` } : undefined
          }
          aria-label="프로필 메뉴"
        >
          {avatarUrl ? "" : avatarInitial}
        </button>

        <div className="nav-pop">
          <div className="nav-float nav-pop-card">
            <div className="nav-pop-user">
              <strong>{name}</strong>
              <span>{email}</span>
            </div>
            <button
              type="button"
              className="nav-pop-signout"
              onClick={handleSignOut}
            >
              로그아웃
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .nav {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          z-index: 20;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px clamp(16px, 3vw, 32px);
          background: transparent;
        }

        /* Shared floating-button look */
        .nav-float {
          background: rgba(28, 28, 28, 0.55);
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45),
            inset 0 1px 0 rgba(255, 255, 255, 0.06);
          backdrop-filter: blur(12px) saturate(120%);
          -webkit-backdrop-filter: blur(12px) saturate(120%);
        }

        .nav-logo {
          display: inline-flex;
          align-items: center;
          padding: 10px 16px;
          border-radius: 999px;
          text-decoration: none;
          transition: transform 0.1s ease, box-shadow 0.2s ease;
        }
        .nav-logo:hover {
          transform: translateY(-1px);
          box-shadow: 0 14px 36px rgba(0, 0, 0, 0.5),
            inset 0 1px 0 rgba(255, 255, 255, 0.08);
        }

        /* Profile */
        .nav-profile {
          position: relative;
        }
        .nav-avatar {
          width: 46px;
          height: 46px;
          border-radius: 999px;
          padding: 0;
          display: grid;
          place-items: center;
          font: inherit;
          font-weight: 700;
          color: #fff;
          cursor: pointer;
          background-color: #2a2a2a;
          background-size: cover;
          background-position: center;
          transition: transform 0.1s ease, box-shadow 0.2s ease;
        }
        .nav-avatar:hover {
          transform: translateY(-1px);
          box-shadow: 0 14px 36px rgba(0, 0, 0, 0.5),
            inset 0 1px 0 rgba(255, 255, 255, 0.08);
        }

        /* Popover (with a transparent bridge so hover doesn't drop in the gap) */
        .nav-pop {
          position: absolute;
          top: 100%;
          right: 0;
          padding-top: 12px;
          opacity: 0;
          transform: translateY(-6px);
          pointer-events: none;
          transition: opacity 0.16s ease, transform 0.16s ease;
        }
        .nav-profile:hover .nav-pop,
        .nav-profile:focus-within .nav-pop {
          opacity: 1;
          transform: translateY(0);
          pointer-events: auto;
        }
        .nav-pop-card {
          min-width: 220px;
          border-radius: 16px;
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .nav-pop-user {
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding: 4px 6px;
        }
        .nav-pop-user strong {
          font-size: 0.95rem;
          color: #f5f5f5;
        }
        .nav-pop-user span {
          font-size: 0.8rem;
          color: rgba(255, 255, 255, 0.5);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .nav-pop-signout {
          width: 100%;
          font: inherit;
          font-size: 0.9rem;
          font-weight: 600;
          color: #ffdada;
          cursor: pointer;
          padding: 10px 12px;
          border-radius: 10px;
          background: rgba(220, 38, 38, 0.14);
          border: 1px solid rgba(248, 113, 113, 0.32);
          transition: background 0.15s ease;
        }
        .nav-pop-signout:hover {
          background: rgba(220, 38, 38, 0.24);
        }
      `}</style>
    </nav>
  );
}
