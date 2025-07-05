import NextAuth from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      email: string
      name: string
      role: string
      restaurantId: string
      restaurant?: {
        id: string
        name: string
        slug: string
      }
    }
  }

  interface User {
    id: string
    email: string
    name: string
    role: string
    restaurantId: string
    restaurant?: {
      id: string
      name: string
      slug: string
    }
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string
    role: string
    restaurantId: string
    restaurant?: {
      id: string
      name: string
      slug: string
    }
  }
}