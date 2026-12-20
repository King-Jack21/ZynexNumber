import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

// NextAuth instance yang ringan (edge-safe) untuk middleware.
export const { auth: middleware } = NextAuth(authConfig);

export default middleware((req) => {
  const { pathname } = req.nextUrl;

  // Semua halaman /dashboard/* wajib memiliki sesi.
  if (pathname.startsWith("/dashboard") && !req.auth) {
    const loginUrl = new URL("/login", req.nextUrl);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return Response.redirect(loginUrl);
  }

  // Pengguna yang sudah login tidak perlu kembali ke /login atau /register.
  if (req.auth && (pathname === "/login" || pathname === "/register")) {
    return Response.redirect(new URL("/dashboard", req.nextUrl));
  }
});

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
};
