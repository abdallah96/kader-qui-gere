'use client'

import React, { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { 
  ClipboardDocumentListIcon,
  ChartBarIcon,
  CubeIcon,
  PlusIcon,
  ArrowTrendingUpIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  Cog6ToothIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card'

interface DashboardStats {
  totalOrders: number
  totalRevenue: number
  pendingOrders: number
  lowStockItems: number
}

export default function Dashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    lowStockItems: 0
  })
  const [loading, setLoading] = useState(true)
  const [dataPeriod, setDataPeriod] = useState('7d')

  const getPeriodText = (period: string) => {
    switch (period) {
      case '7d':
        return '7 derniers jours'
      case '30d':
        return '30 derniers jours'
      case '90d':
        return '90 derniers jours'
      case '1y':
        return '12 derniers mois'
      default:
        return '7 derniers jours'
    }
  }

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    } else if (status === 'authenticated') {
      fetchDashboardStats()
    }
  }, [status, router, dataPeriod])

  const fetchDashboardStats = async () => {
    try {
      setLoading(true)
      
      // Fetch analytics data for current period
      const response = await fetch(`/api/analytics/enhanced?period=${dataPeriod}`)
      if (response.ok) {
        const data = await response.json()
        
        // Fetch pending orders count
        const pendingResponse = await fetch('/api/orders?status=PENDING')
        const pendingData = pendingResponse.ok ? await pendingResponse.json() : []
        
        setStats({
          totalOrders: data.summary?.totalOrders || 0,
          totalRevenue: data.summary?.totalRevenue || 0,
          pendingOrders: pendingData.length || 0,
          lowStockItems: data.stockAlerts?.lowStockItems?.length || 0
        })
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const quickActions = [
    {
      name: 'Nouvelle Commande',
      description: 'Créer une nouvelle commande',
      icon: PlusIcon,
      href: '/orders/new',
      color: 'bg-blue-500',
      gradient: 'from-blue-500 to-blue-600'
    },
    {
      name: 'Gérer le Menu',
      description: 'Ajouter ou modifier des plats',
      icon: ClipboardDocumentListIcon,
      href: '/menu',
      color: 'bg-green-500',
      gradient: 'from-green-500 to-green-600'
    },
    {
      name: 'Analytics',
      description: 'Voir les statistiques',
      icon: ChartBarIcon,
      href: '/analytics',
      color: 'bg-purple-500',
      gradient: 'from-purple-500 to-purple-600'
    },
    {
      name: 'Stock',
      description: 'Gérer l\'inventaire',
      icon: CubeIcon,
      href: '/stock',
      color: 'bg-orange-500',
      gradient: 'from-orange-500 to-orange-600'
    }
  ]

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="spinner h-12 w-12 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Chargement...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  // SUPER_ADMIN: show a special dashboard
  if (session.user?.role === 'SUPER_ADMIN') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-8">
            <h1 className="text-3xl font-bold gradient-text mb-2">
              Bonjour, {session.user?.name} 👋
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-4">
              Vous êtes Super Administrateur. Vous pouvez gérer tous les restaurants, administrateurs et utilisateurs de l'application.
            </p>
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6 mb-8">
              <h2 className="text-xl font-semibold text-blue-800 dark:text-blue-200 mb-2">Pouvoirs du Super Administrateur</h2>
              <ul className="list-disc pl-6 text-blue-900 dark:text-blue-100 text-base space-y-1">
                <li>Créer, modifier et supprimer des restaurants</li>
                <li>Créer et gérer les comptes administrateurs</li>
                <li>Voir et gérer tous les utilisateurs</li>
                <li>Accès complet à toutes les fonctionnalités</li>
              </ul>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <button
                onClick={() => router.push('/settings')}
                className="flex items-center justify-center px-6 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow transition-colors text-lg font-medium"
              >
                <Cog6ToothIcon className="h-6 w-6 mr-3" /> Gérer les Restaurants
              </button>
              <button
                onClick={() => router.push('/users')}
                className="flex items-center justify-center px-6 py-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow transition-colors text-lg font-medium"
              >
                <UserGroupIcon className="h-6 w-6 mr-3" /> Gérer les Utilisateurs
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold gradient-text">
                Bonjour, {session.user?.name} 👋
              </h1>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Voici un aperçu de votre restaurant
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <select
                value={dataPeriod}
                onChange={(e) => setDataPeriod(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="7d">7 derniers jours</option>
                <option value="30d">30 derniers jours</option>
                <option value="90d">90 derniers jours</option>
              </select>
            </div>
            <div className="hidden sm:block">
              <div className="text-right">
                <p className="text-sm text-gray-500 dark:text-gray-400">Restaurant</p>
                <p className="font-semibold text-gray-900 dark:text-gray-100">
                  {(session.user as any)?.restaurant?.name || 'K-Gère'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="hover-lift">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Commandes ({getPeriodText(dataPeriod)})
              </CardTitle>
              <ClipboardDocumentListIcon className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loading ? (
                  <div className="h-8 w-16 bg-gray-200 dark:bg-gray-800 rounded animate-pulse"></div>
                ) : (
                  stats.totalOrders
                )}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {stats.totalOrders > 0 ? `${stats.totalOrders} commandes` : 'Aucune commande'}
              </p>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Revenus ({getPeriodText(dataPeriod)})
              </CardTitle>
              <ArrowTrendingUpIcon className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loading ? (
                  <div className="h-8 w-20 bg-gray-200 dark:bg-gray-800 rounded animate-pulse"></div>
                ) : (
                  `${stats.totalRevenue.toLocaleString('fr-FR')} CFA`
                )}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {stats.totalRevenue > 0 ? 'Revenus totaux' : 'Aucun revenu'}
              </p>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Commandes en Attente
              </CardTitle>
              <ClockIcon className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loading ? (
                  <div className="h-8 w-12 bg-gray-200 dark:bg-gray-800 rounded animate-pulse"></div>
                ) : (
                  stats.pendingOrders
                )}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Nécessitent votre attention
              </p>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Stock Faible
              </CardTitle>
              <ExclamationTriangleIcon className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loading ? (
                  <div className="h-8 w-12 bg-gray-200 dark:bg-gray-800 rounded animate-pulse"></div>
                ) : (
                  stats.lowStockItems
                )}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Produits à réapprovisionner
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Actions Rapides
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action) => (
              <button
                key={action.name}
                onClick={() => router.push(action.href)}
                className="group relative overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 text-left hover:shadow-lg transition-all duration-200 hover:-translate-y-1"
              >
                <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${action.gradient} opacity-10 rounded-full -translate-y-10 translate-x-10 group-hover:scale-110 transition-transform duration-200`}></div>
                <div className="relative">
                  <div className={`inline-flex p-2 rounded-lg ${action.color} text-white mb-3`}>
                    <action.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                    {action.name}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {action.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Activity & Tips */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Activité Récente</CardTitle>
              <CardDescription>
                Vos dernières actions dans le système
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats.pendingOrders > 0 ? (
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {stats.pendingOrders} commande{stats.pendingOrders > 1 ? 's' : ''} en attente
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Nécessitent votre attention
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        Aucune commande en attente
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Toutes les commandes sont traitées
                      </p>
                    </div>
                  </div>
                )}
                
                {stats.lowStockItems > 0 ? (
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {stats.lowStockItems} produit{stats.lowStockItems > 1 ? 's' : ''} en stock faible
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Réapprovisionnement nécessaire
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        Stock en bon état
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Tous les niveaux sont corrects
                      </p>
                    </div>
                  </div>
                )}
                
                {stats.totalOrders > 0 ? (
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {stats.totalOrders} commande{stats.totalOrders > 1 ? 's' : ''} traitées
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Sur les {getPeriodText(dataPeriod)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        Aucune activité récente
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Créez votre première commande
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Tips & Help */}
          <Card>
            <CardHeader>
              <CardTitle>Conseils & Aide</CardTitle>
              <CardDescription>
                Quelques conseils pour optimiser votre restaurant
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <CheckCircleIcon className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      Surveillez votre stock
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Vérifiez régulièrement les niveaux de stock pour éviter les ruptures
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircleIcon className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      Analysez vos données
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Utilisez les analytics pour identifier vos meilleurs vendeurs
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircleIcon className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      Gérez vos commandes
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Traitez rapidement les commandes en attente pour une meilleure satisfaction client
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
} 