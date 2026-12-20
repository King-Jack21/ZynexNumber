import type { NextAuthConfig } from "next-auth";

/**
 * Konfigurasi NextAuth yang aman untuk edge (dipakai oleh middleware).
 * Provider dan logika database ada di auth.ts (Node runtime).
 */
export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/login",
  },
  session: { strategy: "jwt" },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.username = (user as { username?: string }).username;
        token.provider = (user as { provider?: string }).provider;
        token.image = user.image;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.username = token.username as string | undefined;
        session.user.provider = token.provider as string | undefined;
        if (token.image) session.user.image = token.image as string;
      }
      return session;
    },
  },
  providers: [],
};
