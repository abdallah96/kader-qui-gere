import { withAuth } from "next-auth/middleware"

export default withAuth(
  // `withAuth` augments your `Request` with the user's token.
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
    "/api/orders/:path*",
    "/api/menu-items/:path*",
    "/api/categories/:path*",
    "/api/stock-movements/:path*",
    "/api/analytics/:path*",
    "/orders/:path*",
    "/menu/:path*",
    "/analytics/:path*",
    "/stock/:path*",
  ]
}