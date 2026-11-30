import { NextResponse, type NextRequest } from "next/server"
import { getSessionCookie } from "better-auth/cookies"

/**
 * Route Protection Proxy / Middleware for HireLoop
 * Intercepts incoming requests to private pages (/dashboard and subroutes)
 * and safely redirects unauthenticated visitors to /sign-in.
 */
export async function proxy(request: NextRequest) {
  try {
    const { pathname } = request.nextUrl

    // Only protect /dashboard and subroutes
    if (pathname.startsWith("/dashboard")) {
      const sessionToken =
        getSessionCookie(request) ||
        request.cookies.get("better-auth.session_token")?.value ||
        request.cookies.get("__Secure-better-auth.session_token")?.value

      if (!sessionToken) {
        const signInUrl = new URL("/sign-in", request.url)
        signInUrl.searchParams.set("callbackUrl", pathname)
        return NextResponse.redirect(signInUrl)
      }
    }

    return NextResponse.next()
  } catch (err) {
    console.error("Proxy route protection error:", err)
    return NextResponse.next()
  }
}

export default proxy
export { proxy as middleware }

export const config = {
  matcher: [
    /*
     * Match private dashboard routes
     */
    "/dashboard/:path*",
  ],
}
