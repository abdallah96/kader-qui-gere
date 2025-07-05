import { withAuth } from "next-auth/middleware"

export default withAuth(
  function middleware(req) {
    // Add any additional middleware logic here if needed
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
)

export const config = {
  matcher: [
    // Only protect specific routes, exclude auth completely
    "/((?!api/auth|auth|_next/static|_next/image|favicon.ico|$).*)",
  ]
}