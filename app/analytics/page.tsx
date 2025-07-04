'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { formatCurrency } from '@/lib/utils'
import { 
  ArrowLeftIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  CurrencyEuroIcon,
  ShoppingBagIcon,
  UsersIcon,
  ClockIcon
} from '@heroicons/react/24/outline'
import { useSession } from "next-auth/react"

interface SalesData {
  date: string
  revenue: number
  orders: number
  averageOrderValue: number
}

interface TopProduct {
  id: string
  name: string
  quantity: number
  revenue: number
  category: string
}

interface CategoryPerformance {
  name: string
  revenue: number
  orders: number
  percentage: number
}

interface TimeRange {
  label: string
  value: string
  days: number
}

const timeRanges: TimeRange[] = [
  { label: 'Aujourd\'hui', value: 'today', days: 1 },
  { label: '7 jours', value: '7d', days: 7 },
  { label: '30 jours', value: '30d', days: 30 },
  { label: '90 jours', value: '90d', days: 90 }
]

// Mock data for demonstration
const mockSalesData: SalesData[] = [
  { date: '2024-01-01', revenue: 1250, orders: 45, averageOrderValue: 27.78 },
  { date: '2024-01-02', revenue: 1380, orders: 52, averageOrderValue: 26.54 },
  { date: '2024-01-03', revenue: 1120, orders: 38, averageOrderValue: 29.47 },
  { date: '2024-01-04', revenue: 1650, orders: 58, averageOrderValue: 28.45 },
  { date: '2024-01-05', revenue: 1420, orders: 49, averageOrderValue: 28.98 },
  { date: '2024-01-06', revenue: 1890, orders: 62, averageOrderValue: 30.48 },
  { date: '2024-01-07', revenue: 2100, orders: 68, averageOrderValue: 30.88 }
]

const mockTopProducts: TopProduct[] = [
  { id: '1', name: 'Steak Frites', quantity: 45, revenue: 1080, category: 'Plats' },
  { id: '2', name: 'Poulet Rôti', quantity: 38, revenue: 703, category: 'Plats' },
  { id: '3', name: 'Salade César', quantity: 32, revenue: 400, category: 'Entrées' },
  { id: '4', name: 'Vin Rouge', quantity: 28, revenue: 168, category: 'Boissons' },
  { id: '5', name: 'Tiramisu', quantity: 25, revenue: 212.5, category: 'Desserts' }
]

const mockCategoryPerformance: CategoryPerformance[] = [
  { name: 'Plats', revenue: 1783, orders: 83, percentage: 45.2 },
  { name: 'Entrées', revenue: 400, orders: 32, percentage: 10.1 },
  { name: 'Boissons', revenue: 168, orders: 28, percentage: 4.3 },
  { name: 'Desserts', revenue: 212.5, orders: 25, percentage: 5.4 }
]

function MetricCard({ title, value, change, icon: Icon, color = 'primary' }: {
  title: string
  value: string
  change?: { value: number; isPositive: boolean }
  icon: any
  color?: string
}) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {change && (
            <div className="flex items-center mt-2">
              {change.isPositive ? (
                <ArrowTrendingUpIcon className="h-4 w-4 text-green-500 mr-1" />
              ) : (
                <ArrowTrendingDownIcon className="h-4 w-4 text-red-500 mr-1" />
              )}
              <span className={`text-sm font-medium ${
                change.isPositive ? 'text-green-600' : 'text-red-600'
              }`}>
                {change.isPositive ? '+' : ''}{change.value}%
              </span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-full bg-${color}-100`}>
          <Icon className={`h-6 w-6 text-${color}-600`} />
        </div>
      </div>
    </div>
  )
}

function SimpleChart({ data, height = 200 }: { data: SalesData[], height?: number }) {
  const maxRevenue = Math.max(...data.map(d => d.revenue))
  
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Évolution des ventes</h3>
      <div className="flex items-end justify-between h-48 space-x-2">
        {data.map((item, index) => (
          <div key={index} className="flex-1 flex flex-col items-center">
            <div 
              className="w-full bg-primary-500 rounded-t"
              style={{ 
                height: `${(item.revenue / maxRevenue) * 100}%`,
                minHeight: '4px'
              }}
            ></div>
            <div className="text-xs text-gray-500 mt-2 text-center">
              {new Date(item.date).toLocaleDateString('fr-FR', { 
                day: '2-digit', 
                month: '2-digit' 
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AnalyticsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [selectedTimeRange, setSelectedTimeRange] = useState<string>('7d')
  const [salesData, setSalesData] = useState<SalesData[]>([])
  const [topProducts, setTopProducts] = useState<TopProduct[]>([])
  const [categoryPerformance, setCategoryPerformance] = useState<CategoryPerformance[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/auth/signin")
    }
  }, [status, router])

  useEffect(() => {
    if (session?.user) {
      fetchAnalyticsData()
    }
  }, [session, selectedTimeRange])

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/analytics?timeRange=${selectedTimeRange}`)
      
      if (!response.ok) throw new Error('Failed to fetch analytics data')
      
      const data = await response.json()
      setSalesData(data.salesData || [])
      setTopProducts(data.topProducts || [])
      setCategoryPerformance(data.categoryPerformance || [])
    } catch (error) {
      console.error('Error fetching analytics data:', error)
      setError('Erreur lors du chargement des données')
    } finally {
      setLoading(false)
    }
  }

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center">Chargement...</div>
  }
  if (!session?.user) {
    return null
  }

  const totalRevenue = salesData.reduce((sum, item) => sum + item.revenue, 0)
  const totalOrders = salesData.reduce((sum, item) => sum + item.orders, 0)
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0
  const averageDailyRevenue = salesData.length > 0 ? totalRevenue / salesData.length : 0

  const previousPeriodRevenue = totalRevenue * 0.85 // Mock previous period
  const revenueChange = previousPeriodRevenue > 0 
    ? ((totalRevenue - previousPeriodRevenue) / previousPeriodRevenue) * 100 
    : 0

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/')}
                className="text-gray-400 hover:text-gray-600"
              >
                <ArrowLeftIcon className="h-6 w-6" />
              </button>
              <h1 className="text-xl font-semibold text-gray-900">Analytics</h1>
            </div>
            
            {/* Time Range Selector */}
            <div className="flex space-x-2">
              {timeRanges.map(range => (
                <button
                  key={range.value}
                  onClick={() => setSelectedTimeRange(range.value)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    selectedTimeRange === range.value
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Error Message */}
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800">{error}</p>
              <button
                onClick={() => setError(null)}
                className="text-red-600 hover:text-red-800 text-sm mt-1"
              >
                Fermer
              </button>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center py-12">
              <div className="text-gray-500">Chargement des analytics...</div>
            </div>
          )}

          {!loading && (
            <>
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <MetricCard
                  title="Chiffre d'affaires"
                  value={formatCurrency(totalRevenue)}
                  change={{ value: Math.round(revenueChange), isPositive: revenueChange >= 0 }}
                  icon={CurrencyEuroIcon}
                  color="primary"
                />
                <MetricCard
                  title="Commandes"
                  value={totalOrders.toString()}
                  change={{ value: 12, isPositive: true }}
                  icon={ShoppingBagIcon}
                  color="green"
                />
                <MetricCard
                  title="Panier moyen"
                  value={formatCurrency(averageOrderValue)}
                  change={{ value: 5, isPositive: true }}
                  icon={UsersIcon}
                  color="blue"
                />
                <MetricCard
                  title="CA moyen/jour"
                  value={formatCurrency(averageDailyRevenue)}
                  change={{ value: 8, isPositive: true }}
                  icon={ClockIcon}
                  color="yellow"
                />
              </div>

              {/* Charts and Tables */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Sales Chart */}
                <SimpleChart data={salesData} />

                {/* Top Products */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Produits les plus vendus</h3>
                  <div className="space-y-3">
                    {topProducts.map((product, index) => (
                      <div key={product.id} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium text-primary-600">{index + 1}</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{product.name}</p>
                            <p className="text-xs text-gray-500">{product.category}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">
                            {product.quantity} vendus
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatCurrency(product.revenue)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Category Performance */}
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Performance par catégorie</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Catégorie
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Commandes
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Chiffre d'affaires
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Pourcentage
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {categoryPerformance.map((category) => (
                        <tr key={category.name}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{category.name}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{category.orders}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{formatCurrency(category.revenue)}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                                <div 
                                  className="bg-primary-600 h-2 rounded-full"
                                  style={{ width: `${category.percentage}%` }}
                                ></div>
                              </div>
                              <span className="text-sm text-gray-500">{category.percentage.toFixed(1)}%</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
} 