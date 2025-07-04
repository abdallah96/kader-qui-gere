'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  UserIcon, 
  LockClosedIcon,
  ShoppingCartIcon,
  ChartBarIcon,
  CogIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline'

interface User {
  id: string
  name: string
  email: string
  role: 'WAITER' | 'KITCHEN' | 'ADMIN'
}

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Check if user is logged in (in a real app, this would check localStorage or cookies)
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
    setIsLoading(false)
  }, [])

  const handleLogin = (role: 'WAITER' | 'KITCHEN' | 'ADMIN') => {
    const mockUser: User = {
      id: '1',
      name: role === 'WAITER' ? 'Serveur' : role === 'KITCHEN' ? 'Cuisine' : 'Administrateur',
      email: `${role.toLowerCase()}@restaurant.com`,
      role
    }
    setUser(mockUser)
    localStorage.setItem('user', JSON.stringify(mockUser))
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('user')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100">
        <div className="max-w-md w-full space-y-8 p-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Kader Qui Gère</h1>
            <p className="text-gray-600">Système de Point de Vente</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-lg p-6 space-y-4">
            <h2 className="text-xl font-semibold text-center text-gray-800 mb-6">
              Connexion
            </h2>
            
            <button
              onClick={() => handleLogin('WAITER')}
              className="w-full flex items-center justify-center space-x-3 bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200"
            >
              <UserIcon className="h-5 w-5" />
              <span>Mode Serveur</span>
            </button>
            
            <button
              onClick={() => handleLogin('KITCHEN')}
              className="w-full flex items-center justify-center space-x-3 bg-restaurant-orange hover:bg-orange-600 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200"
            >
              <CogIcon className="h-5 w-5" />
              <span>Mode Cuisine</span>
            </button>
            
            <button
              onClick={() => handleLogin('ADMIN')}
              className="w-full flex items-center justify-center space-x-3 bg-gray-800 hover:bg-gray-900 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200"
            >
              <UserGroupIcon className="h-5 w-5" />
              <span>Mode Administrateur</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  const menuItems = [
    {
      title: 'Nouvelle Commande',
      description: 'Créer une nouvelle commande client',
      icon: ShoppingCartIcon,
      href: '/orders/new',
      roles: ['WAITER', 'ADMIN']
    },
    {
      title: 'Commandes en Cours',
      description: 'Voir et gérer les commandes',
      icon: ChartBarIcon,
      href: '/orders',
      roles: ['WAITER', 'KITCHEN', 'ADMIN']
    },
    {
      title: 'Menu & Stock',
      description: 'Gérer le menu et les stocks',
      icon: CogIcon,
      href: '/menu',
      roles: ['ADMIN']
    },
    {
      title: 'Analytics',
      description: 'Statistiques et rapports',
      icon: ChartBarIcon,
      href: '/analytics',
      roles: ['ADMIN']
    }
  ].filter(item => item.roles.includes(user.role))

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Kader Qui Gère</h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                {user.role === 'WAITER' ? 'Serveur' : user.role === 'KITCHEN' ? 'Cuisine' : 'Admin'}
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">{user.name}</span>
              <button
                onClick={handleLogout}
                className="text-gray-400 hover:text-gray-600"
              >
                <LockClosedIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {menuItems.map((item) => (
              <div
                key={item.title}
                onClick={() => router.push(item.href)}
                className="bg-white overflow-hidden shadow rounded-lg cursor-pointer hover:shadow-lg transition-shadow duration-200"
              >
                <div className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <item.icon className="h-8 w-8 text-primary-600" />
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-medium text-gray-900">
                        {item.title}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
} 