import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { isEmailAllowedAdmin } from "@/lib/supabase/admin-auth";

const PUBLIC_ADMIN_PATHS = new Set([
  "/admin/login",
  "/admin/lupa-kata-sandi",
  "/admin/atur-ulang-kata-sandi",
  "/admin/auth/callback",
]);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    if (pathname.startsWith("/api/admin")) {
      return NextResponse.json(
        { error: "Supabase Auth belum dikonfigurasi." },
        { status: 503 }
      );
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const isPublicAuthPage = PUBLIC_ADMIN_PATHS.has(pathname);

  let user = null;
  try {
    const { data, error } = await supabase.auth.getUser();
    if (!error) {
      user = data.user;
    }
  } catch (err) {
    console.error("proxy auth check error:", err);
    if (pathname.startsWith("/api/admin")) {
      return NextResponse.json(
        { error: "Layanan autentikasi sedang sibuk. Coba beberapa saat lagi." },
        { status: 503 }
      );
    }
    if (!isPublicAuthPage) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      loginUrl.search = "?error=service_unavailable";
      return NextResponse.redirect(loginUrl);
    }
    return response;
  }

  const isAuthorizedAdmin = Boolean(user && isEmailAllowedAdmin(user.email));

  // Protect /api/admin/* endpoints
  if (pathname.startsWith("/api/admin")) {
    if (!isAuthorizedAdmin) {
      return NextResponse.json(
        { error: "Unauthorized. Silakan masuk sebagai admin." },
        { status: 401 }
      );
    }
    return response;
  }

  // Handle /admin/* pages
  if (pathname === "/admin/login" && isAuthorizedAdmin) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/admin";
    redirectUrl.search = "";
    return NextResponse.redirect(redirectUrl);
  }

  if (!isPublicAuthPage && !isAuthorizedAdmin) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/admin/login";
    loginUrl.search = user ? "?error=unauthorized" : "";
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
