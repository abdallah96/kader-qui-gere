"use client"

import { useSession, signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import {
  ShoppingCartIcon,
  ChartBarIcon,
  CogIcon,
  UserGroupIcon,
  LockClosedIcon,
  CubeIcon,
  PresentationChartLineIcon
} from "@heroicons/react/24/outline"

export default function HomePage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/auth/signin")
    }
  }, [status, router])

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!session?.user) {
    // Should never be shown, as redirect happens above
    return null
  }

  // Role-based menu
  const userRole = (session.user as any).role || "WAITER"
  const userName = session.user.name || "Utilisateur"

  const menuItems = [
    {
      title: "Nouvelle Commande",
      description: "Créer une nouvelle commande client",
      icon: ShoppingCartIcon,
      href: "/orders/new",
      roles: ["WAITER", "ADMIN"]
    },
    {
      title: "Commandes en Cours",
      description: "Voir et gérer les commandes",
      icon: ChartBarIcon,
      href: "/orders",
      roles: ["WAITER", "KITCHEN", "ADMIN"]
    },
    {
      title: "Gestion du Menu",
      description: "Gérer les articles du menu",
      icon: CogIcon,
      href: "/menu",
      roles: ["ADMIN"]
    },
    {
      title: "Gestion des Stocks",
      description: "Suivre et ajuster les stocks",
      icon: CubeIcon,
      href: "/stock",
      roles: ["ADMIN"]
    },
    {
      title: "Analytics",
      description: "Analyses et rapports de vente",
      icon: PresentationChartLineIcon,
      href: "/analytics",
      roles: ["ADMIN"]
    }
  ].filter(item => item.roles.includes(userRole))

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">K-Gère</h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                {userRole === "WAITER" ? "Serveur" : userRole === "KITCHEN" ? "Cuisine" : "Admin"}
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">{userName}</span>
              <button
                onClick={() => signOut({ callbackUrl: "/auth/signin" })}
                className="text-gray-400 hover:text-gray-600"
              >
                <LockClosedIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto py-10 px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {menuItems.map(item => (
            <a
              key={item.title}
              href={item.href}
              className="bg-white rounded-lg shadow p-6 flex flex-col items-start hover:shadow-lg transition"
            >
              <item.icon className="h-8 w-8 text-primary-600 mb-4" />
              <h2 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h2>
              <p className="text-gray-600">{item.description}</p>
            </a>
          ))}
        </div>
      </main>
    </div>
  )
} 