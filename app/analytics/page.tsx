'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { formatCurrency, formatDate } from '@/lib/utils'
import { 
  ArrowLeftIcon,
  CurrencyEuroIcon,
  ShoppingBagIcon,
  UsersIcon,
  ChartBarIcon,
  CalendarIcon
} from '@heroicons/react/24/outline'
import { useSession } from "next-auth/react"

interface SalesData {
  date: string
  total: number
  orders: number
  items: number
}

interface TopItem {
  name: string
  quantity: number
  revenue: number
}

// Mock data
const mockSalesData: SalesData[] = [
  { date: '2024-01-01', total: 1250.50, orders: 45, items: 180 },
  { date: '2024-01-02', total: 1380.75, orders: 52, items: 210 },
  { date: '2024-01-03', total: 1120.25, orders: 38, items: 145 },
  { date: '2024-01-04', total: 1650.00, orders: 65, items: 280 },
  { date: '2024-01-05', total: 1420.30, orders: 48, items: 195 },
  { date: '2024-01-06', total: 1890.45, orders: 72, items: 320 },
  { date: '2024-01-07', total: 2100.80, orders: 85, items: 380 }
]

const mockTopItems: TopItem[] = [
  { name: 'Steak Frites', quantity: 45, revenue: 1080.00 },
  { name: 'Poulet Rôti', quantity: 38, revenue: 703.00 },
  { name: 'Salade César', quantity: 32, revenue: 400.00 },
  { name: 'Vin Rouge', quantity: 28, revenue: 168.00 },
  { name: 'Tiramisu', quantity: 25, revenue: 212.50 }
]

const mockCategoryStats = [
  { name: 'Plats', revenue: 1783.00, percentage: 45 },
  { name: 'Entrées', revenue: 400.00, percentage: 10 },
  { name: 'Desserts', revenue: 212.50, percentage: 5 },
  { name: 'Boissons', revenue: 168.00, percentage: 4 }
]

export default function AnalyticsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  // Move all useState hooks to the top before any conditional returns
  const [selectedPeriod, setSelectedPeriod] = useState('week')
  const [salesData, setSalesData] = useState<SalesData[]>(mockSalesData)
  const [topItems, setTopItems] = useState<TopItem[]>(mockTopItems)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/auth/signin")
    }
  }, [status, router])

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center">Chargement...</div>
  }
  if (!session?.user) {
    return null
  }

  const totalRevenue = salesData.reduce((sum, day) => sum + day.total, 0)
  const totalOrders = salesData.reduce((sum, day) => sum + day.orders, 0)
  const totalItems = salesData.reduce((sum, day) => sum + day.items, 0)
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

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
            <div className="flex items-center space-x-2">
              <CalendarIcon className="h-5 w-5 text-gray-400" />
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-1 text-sm"
              >
                <option value="week">Cette semaine</option>
                <option value="month">Ce mois</option>
                <option value="quarter">Ce trimestre</option>
                <option value="year">Cette année</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CurrencyEuroIcon className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Chiffre d'affaires</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {formatCurrency(totalRevenue)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ShoppingBagIcon className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Commandes</p>
                  <p className="text-2xl font-semibold text-gray-900">{totalOrders}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <UsersIcon className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Articles vendus</p>
                  <p className="text-2xl font-semibold text-gray-900">{totalItems}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ChartBarIcon className="h-8 w-8 text-orange-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Panier moyen</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {formatCurrency(averageOrderValue)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Sales Chart */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Évolution des ventes</h3>
              <div className="space-y-4">
                {salesData.map((day, index) => (
                  <div key={day.date} className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-16 text-sm text-gray-600">
                        {formatDate(day.date)}
                      </div>
                      <div className="flex-1">
                        <div className="bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                            style={{ 
                              width: `${(day.total / Math.max(...salesData.map(d => d.total))) * 100}%` 
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{formatCurrency(day.total)}</div>
                      <div className="text-sm text-gray-500">{day.orders} commandes</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Items */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Articles les plus vendus</h3>
              <div className="space-y-4">
                {topItems.map((item, index) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-medium text-sm">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{item.name}</p>
                        <p className="text-sm text-gray-500">{item.quantity} vendus</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">{formatCurrency(item.revenue)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="mt-8">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Répartition par catégorie</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {mockCategoryStats.map((category) => (
                  <div key={category.name} className="text-center">
                    <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-primary-600 font-semibold">{category.percentage}%</span>
                    </div>
                    <h4 className="font-medium text-gray-900">{category.name}</h4>
                    <p className="text-sm text-gray-500">{formatCurrency(category.revenue)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 