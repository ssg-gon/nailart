import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

/**
 * Auth.js (next-auth v5) configuration.
 *
 * Reads credentials from env automatically:
 *   AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET, AUTH_SECRET
 * (see .env.local). Google-only sign-in for now.
 */
export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [Google],
  pages: {
    signIn: "/auth",
  },
});
