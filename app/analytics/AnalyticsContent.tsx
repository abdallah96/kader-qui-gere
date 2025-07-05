'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { 
  ChartBarIcon,
  CurrencyDollarIcon,
  ShoppingBagIcon,
  UsersIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  CalendarIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { useAnalytics } from '@/lib/api'

interface AnalyticsData {
  summary: {
    totalRevenue: number
    totalOrders: number
    averageOrderValue: number
    period: {
      start: string
      end: string
    }
  }
  topSellingItems: Array<{
    name: string
    quantity: number
    revenue: number
  }>
  categorySales: Array<{
    name: string
    revenue: number
    quantity: number
  }>
  stockAlerts: {
    lowStockItems: Array<{
      id: string
      name: string
      category: string
      currentStock: number
      minStock: number
      unit: string
    }>
  }
  recentStockMovements: any[]
  chartData: Array<{
    date: string
    revenue: number
  }>
}

export default function AnalyticsContent() {
  const router = useRouter()
  const [timeRange, setTimeRange] = useState('7d')
  const [error, setError] = useState<string | null>(null)

  // Use the optimized hook - this will automatically cache and deduplicate requests
  const analyticsData = useAnalytics(timeRange)

  const formatCurrency = (amount: number) => {
    return (amount || 0).toLocaleString('fr-FR') + ' CFA'
  }

  const getPercentageChange = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0
    return ((current - previous) / previous) * 100
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold gradient-text">
                Tableau de Bord
              </h1>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Analysez vos performances et tendances
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="input-field"
              >
                <option value="7d">7 derniers jours</option>
                <option value="30d">30 derniers jours</option>
                <option value="90d">90 derniers jours</option>
              </select>
              <button
                onClick={() => window.location.reload()}
                className="btn-secondary flex items-center space-x-2"
              >
                <ArrowPathIcon className="h-4 w-4" />
                <span>Actualiser</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Message */}
        {error && (
          <div className="alert alert-error mb-6">
            <div className="flex">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
              <div className="ml-3">
                <p className="text-sm">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="hover-lift">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CurrencyDollarIcon className="h-8 w-8 text-green-600 dark:text-green-400" />
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Chiffre d'affaires
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {formatCurrency(analyticsData.summary.totalRevenue)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ShoppingBagIcon className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Commandes
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {analyticsData.summary.totalOrders}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ChartBarIcon className="h-8 w-8 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Panier moyen
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {formatCurrency(analyticsData.summary.averageOrderValue)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <UsersIcon className="h-8 w-8 text-orange-600 dark:text-orange-400" />
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Alertes stock
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {analyticsData.stockAlerts.lowStockItems.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Top Selling Items */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <ArrowTrendingUpIcon className="h-5 w-5 text-green-600 dark:text-green-400" />
                <span>Articles les plus vendus</span>
              </CardTitle>
              <CardDescription>
                Top 5 des articles les plus populaires
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData.topSellingItems.slice(0, 5).map((item: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0 w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                          {index + 1}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-gray-100">{item.name}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {item.quantity} vendus
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        {formatCurrency(item.revenue)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Stock Alerts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <ExclamationTriangleIcon className="h-5 w-5 text-red-600 dark:text-red-400" />
                <span>Alertes de stock</span>
              </CardTitle>
              <CardDescription>
                Articles avec stock faible
              </CardDescription>
            </CardHeader>
            <CardContent>
              {analyticsData.stockAlerts.lowStockItems.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircleIcon className="h-12 w-12 text-green-500 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">
                    Aucune alerte de stock pour le moment
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {analyticsData.stockAlerts.lowStockItems.slice(0, 5).map((alert: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-gray-100">{alert.name}</p>
                        <p className="text-sm text-red-600 dark:text-red-400">
                          Stock: {alert.currentStock} (min: {alert.minStock})
                        </p>
                      </div>
                      <button
                        onClick={() => router.push('/stock')}
                        className="btn-secondary text-sm"
                      >
                        Gérer
                      </button>
                    </div>
                  ))}
                  {analyticsData.stockAlerts.lowStockItems.length > 5 && (
                    <button
                      onClick={() => router.push('/stock')}
                      className="w-full btn-secondary text-sm"
                    >
                      Voir toutes les alertes ({analyticsData.stockAlerts.lowStockItems.length})
                    </button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Revenue Chart */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <ChartBarIcon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <span>Évolution du chiffre d'affaires</span>
            </CardTitle>
            <CardDescription>
              Chiffre d'affaires par jour
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-end justify-between space-x-2">
              {analyticsData.chartData.map((day: any, index: number) => {
                const maxRevenue = Math.max(...analyticsData.chartData.map((d: any) => d.revenue))
                const height = maxRevenue > 0 ? (day.revenue / maxRevenue) * 100 : 0
                
                return (
                  <div key={index} className="flex-1 flex flex-col items-center">
                    <div className="w-full bg-blue-200 dark:bg-blue-800 rounded-t transition-all duration-300 hover:bg-blue-300 dark:hover:bg-blue-700"
                         style={{ height: `${height}%` }}>
                    </div>
                    <div className="mt-2 text-xs text-gray-600 dark:text-gray-400 text-center">
                      <div>{new Date(day.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}</div>
                      <div className="font-medium">{formatCurrency(day.revenue)}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CalendarIcon className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              <span>Activité récente</span>
            </CardTitle>
            <CardDescription>
              Dernières commandes et mouvements
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analyticsData.chartData.slice(-5).reverse().map((day: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                      <ShoppingBagIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        Chiffre d'affaires
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {new Date(day.date).toLocaleDateString('fr-FR', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {formatCurrency(day.revenue)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 