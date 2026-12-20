import NextAuth, { CredentialsSignin } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

import { authConfig } from "@/auth.config";
import { db } from "@/lib/db";
import { loginSchema } from "@/lib/validations";
import { googleOAuthConfig } from "@/lib/env";
import { slugify } from "@/lib/utils";

/** Error khusus agar pesan Indonesia bisa dipetakan di halaman login. */
class GoogleOnlyError extends CredentialsSignin {
  code = "google_only";
}

class InvalidCredentialsError extends CredentialsSignin {
  code = "invalid_credentials";
}

/** Buat username unik dari bagian lokal email (mis. `budi123`). */
async function generateUniqueUsername(localPart: string): Promise<string> {
  const base = slugify(localPart) || "user";
  let candidate = base;
  let suffix = 0;
  while (await db.user.findUnique({ where: { username: candidate } })) {
    suffix += 1;
    candidate = `${base}${suffix}`;
  }
  return candidate;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    ...(googleOAuthConfig.enabled
      ? [
          Google({
            clientId: googleOAuthConfig.clientId,
            clientSecret: googleOAuthConfig.clientSecret,
            authorization: { params: { prompt: "select_account" } },
          }),
        ]
      : []),
    Credentials({
      credentials: {
        identifier: { label: "Username atau Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsed = loginSchema.safeParse(rawCredentials);
        if (!parsed.success) throw new InvalidCredentialsError();

        const identifier = parsed.data.identifier.trim();
        const user = await db.user.findFirst({
          where: {
            OR: [{ username: identifier }, { email: identifier.toLowerCase() }],
          },
        });

        if (!user) throw new InvalidCredentialsError();
        if (!user.passwordHash) throw new GoogleOnlyError();

        const passwordMatches = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!passwordMatches) throw new InvalidCredentialsError();

        return {
          id: user.id,
          name: user.name ?? user.username,
          username: user.username,
          email: user.email,
          image: user.image,
          provider: user.provider,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ account, profile }) {
      // Akun Google pertama kali: buat baris User dengan provider GOOGLE.
      if (account?.provider === "google" && profile?.email) {
        const existing = await db.user.findUnique({ where: { email: profile.email } });
        if (!existing) {
          const localPart = (profile.email as string).split("@")[0];
          const username = await generateUniqueUsername(localPart);
          await db.user.create({
            data: {
              email: profile.email as string,
              name: (profile.name as string) ?? username,
              username,
              image: (profile.picture as string) ?? null,
              provider: "GOOGLE",
              emailVerified: new Date(),
              passwordHash: null,
            },
          });
        }
      }
      return true;
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.username = (user as { username?: string }).username;
        token.provider =
          account?.provider?.toUpperCase() ??
          ((user as { provider?: string }).provider as string | undefined) ??
          "CREDENTIALS";
        token.image = user.image;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.username = token.username as string | undefined;
        session.user.provider = token.provider as string | undefined;
        if (token.image) session.user.image = token.image as string;
      }
      return session;
    },
  },
});
