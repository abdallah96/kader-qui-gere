'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { 
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ArrowPathIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { useCategories } from '@/lib/api'

interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  category: {
    id: string
    name: string
  }
  stock: number
  minStock: number
  unit: string
  isAvailable: boolean
}

export default function StockContent() {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
  const [showLowStockOnly, setShowLowStockOnly] = useState(false)

  // Use the optimized hook - this will automatically cache and deduplicate requests
  const { data: categories = [], loading: categoriesLoading, error: categoriesError } = useCategories()

  // Mock data for demonstration - in real app this would come from an API
  const mockMenuItems: MenuItem[] = [
    {
      id: '1',
      name: 'Poulet Yassa',
      description: 'Poulet mariné avec oignons et citron',
      price: 2500,
      category: { id: '1', name: 'Plats principaux' },
      stock: 15,
      minStock: 10,
      unit: 'portions',
      isAvailable: true
    },
    {
      id: '2',
      name: 'Thiéboudienne',
      description: 'Riz au poisson avec légumes',
      price: 2000,
      category: { id: '1', name: 'Plats principaux' },
      stock: 8,
      minStock: 15,
      unit: 'portions',
      isAvailable: true
    },
    {
      id: '3',
      name: 'Mafé',
      description: 'Ragoût de viande à la sauce arachide',
      price: 2200,
      category: { id: '1', name: 'Plats principaux' },
      stock: 12,
      minStock: 10,
      unit: 'portions',
      isAvailable: true
    },
    {
      id: '4',
      name: 'Attieke',
      description: 'Semoule de manioc fermentée',
      price: 800,
      category: { id: '2', name: 'Accompagnements' },
      stock: 25,
      minStock: 20,
      unit: 'kg',
      isAvailable: true
    },
    {
      id: '5',
      name: 'Bissap',
      description: 'Jus d\'hibiscus traditionnel',
      price: 500,
      category: { id: '3', name: 'Boissons' },
      stock: 5,
      minStock: 10,
      unit: 'litres',
      isAvailable: true
    },
    {
      id: '6',
      name: 'Dibi',
      description: 'Viande grillée à la sénégalaise',
      price: 3000,
      category: { id: '1', name: 'Plats principaux' },
      stock: 3,
      minStock: 8,
      unit: 'portions',
      isAvailable: true
    }
  ]

  const formatCurrency = (amount: number) => {
    return (amount || 0).toLocaleString('fr-FR') + ' CFA'
  }

  const getStockStatus = (stock: number, minStock: number) => {
    if (stock === 0) return { status: 'out', color: 'text-red-600', bgColor: 'bg-red-100' }
    if (stock <= minStock) return { status: 'low', color: 'text-orange-600', bgColor: 'bg-orange-100' }
    return { status: 'good', color: 'text-green-600', bgColor: 'bg-green-100' }
  }

  const filteredItems = mockMenuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || item.category.id === selectedCategory
    const matchesLowStock = !showLowStockOnly || item.stock <= item.minStock
    
    return matchesSearch && matchesCategory && matchesLowStock
  })

  const sortedItems = [...filteredItems].sort((a, b) => {
    let aValue: any, bValue: any
    
    switch (sortBy) {
      case 'name':
        aValue = a.name.toLowerCase()
        bValue = b.name.toLowerCase()
        break
      case 'price':
        aValue = a.price
        bValue = b.price
        break
      case 'stock':
        aValue = a.stock
        bValue = b.stock
        break
      case 'category':
        aValue = a.category.name.toLowerCase()
        bValue = b.category.name.toLowerCase()
        break
      default:
        aValue = a.name.toLowerCase()
        bValue = b.name.toLowerCase()
    }
    
    if (sortOrder === 'asc') {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
    }
  })

  const lowStockItems = mockMenuItems.filter(item => item.stock <= item.minStock)
  const outOfStockItems = mockMenuItems.filter(item => item.stock === 0)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold gradient-text">
                Gestion des Stocks
              </h1>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Surveillez et gérez vos stocks de produits
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/stock/new')}
                className="btn-primary flex items-center space-x-2"
              >
                <PlusIcon className="h-4 w-4" />
                <span>Ajouter un produit</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stock Alerts */}
        {(lowStockItems.length > 0 || outOfStockItems.length > 0) && (
          <div className="mb-8 space-y-4">
            {outOfStockItems.length > 0 && (
              <div className="alert alert-error">
                <div className="flex">
                  <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
                  <div className="ml-3">
                    <p className="text-sm font-medium">
                      {outOfStockItems.length} produit(s) en rupture de stock
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            {lowStockItems.length > 0 && (
              <div className="alert alert-warning">
                <div className="flex">
                  <ExclamationTriangleIcon className="h-5 w-5 text-orange-400" />
                  <div className="ml-3">
                    <p className="text-sm font-medium">
                      {lowStockItems.length} produit(s) avec stock faible
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Filters and Search */}
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un produit..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="input-field"
            >
              <option value="all">Toutes les catégories</option>
              {categories.map((category: any) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            {/* Sort By */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-field"
            >
              <option value="name">Trier par nom</option>
              <option value="price">Trier par prix</option>
              <option value="stock">Trier par stock</option>
              <option value="category">Trier par catégorie</option>
            </select>

            {/* Sort Order */}
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
              className="input-field"
            >
              <option value="asc">Croissant</option>
              <option value="desc">Décroissant</option>
            </select>
          </div>

          {/* Additional Filters */}
          <div className="mt-4 flex items-center space-x-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={showLowStockOnly}
                onChange={(e) => setShowLowStockOnly(e.target.checked)}
                className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">
                Stock faible uniquement
              </span>
            </label>
          </div>
        </div>

        {/* Stock Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="hover-lift">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CheckCircleIcon className="h-8 w-8 text-green-600 dark:text-green-400" />
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Total produits
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {mockMenuItems.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CheckCircleIcon className="h-8 w-8 text-green-600 dark:text-green-400" />
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Stock OK
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {mockMenuItems.filter(item => item.stock > item.minStock).length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ExclamationTriangleIcon className="h-8 w-8 text-orange-600 dark:text-orange-400" />
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Stock faible
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {lowStockItems.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ExclamationTriangleIcon className="h-8 w-8 text-red-600 dark:text-red-400" />
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Rupture
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {outOfStockItems.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Products Table */}
        <Card>
          <CardHeader>
            <CardTitle>Liste des produits</CardTitle>
            <CardDescription>
              {sortedItems.length} produit(s) trouvé(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Produit
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Catégorie
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Prix
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Stock
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                  {sortedItems.map((item) => {
                    const stockStatus = getStockStatus(item.stock, item.minStock)
                    
                    return (
                      <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                              {item.name}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              {item.description}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200">
                            {item.category.name}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {formatCurrency(item.price)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 dark:text-gray-100">
                            {item.stock} {item.unit}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Min: {item.minStock} {item.unit}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${stockStatus.bgColor} ${stockStatus.color}`}>
                            {stockStatus.status === 'out' && 'Rupture'}
                            {stockStatus.status === 'low' && 'Faible'}
                            {stockStatus.status === 'good' && 'OK'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end space-x-2">
                            <button
                              onClick={() => router.push(`/stock/${item.id}`)}
                              className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300"
                            >
                              <EyeIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => router.push(`/stock/${item.id}/edit`)}
                              className="text-green-600 dark:text-green-400 hover:text-green-900 dark:hover:text-green-300"
                            >
                              <PencilIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => {
                                // Handle delete
                              }}
                              className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {sortedItems.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 dark:text-gray-500">
                  <FunnelIcon className="mx-auto h-12 w-12 mb-4" />
                  <p className="text-lg font-medium">Aucun produit trouvé</p>
                  <p className="text-sm">Essayez de modifier vos filtres de recherche</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 