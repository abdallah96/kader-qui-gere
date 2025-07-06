'use client'
export const dynamic = "force-dynamic";

import React, { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { 
  ArrowLeftIcon, 
  PencilIcon, 
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card'
import { MenuItem } from '@/lib/api'

export default function StockItemPage() {
  const router = useRouter()
  const params = useParams()
  const itemId = params.id as string
  
  const [item, setItem] = useState<MenuItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const response = await fetch(`/api/menu-items/${itemId}`)
        if (!response.ok) {
          throw new Error('Produit non trouvé')
        }
        
        const data = await response.json()
        setItem(data)
      } catch (error) {
        console.error('Erreur:', error)
        setError(error instanceof Error ? error.message : 'Erreur lors du chargement du produit')
      } finally {
        setLoading(false)
      }
    }

    if (itemId) {
      fetchItem()
    }
  }, [itemId])

  const formatCurrency = (amount: number) => {
    return (amount || 0).toLocaleString('fr-FR') + ' CFA'
  }

  const getStockStatus = (stock: number, minStock: number) => {
    if (stock === 0) return { 
      status: 'Rupture', 
      color: 'text-red-600', 
      bgColor: 'bg-red-100 dark:bg-red-900',
      icon: <XCircleIcon className="h-5 w-5" />
    }
    if (stock <= minStock) return { 
      status: 'Stock faible', 
      color: 'text-orange-600', 
      bgColor: 'bg-orange-100 dark:bg-orange-900',
      icon: <ExclamationTriangleIcon className="h-5 w-5" />
    }
    return { 
      status: 'Stock OK', 
      color: 'text-green-600', 
      bgColor: 'bg-green-100 dark:bg-green-900',
      icon: <CheckCircleIcon className="h-5 w-5" />
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto"></div>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Chargement du produit...</p>
        </div>
      </div>
    )
  }

  if (error || !item) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center space-x-4 mb-8">
            <button
              onClick={() => router.back()}
              className="btn-secondary flex items-center space-x-2"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              <span>Retour</span>
            </button>
          </div>
          
          <Card>
            <CardContent className="p-8">
              <div className="text-center">
                <div className="text-red-400 mb-4">
                  <XCircleIcon className="h-12 w-12 mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                  Produit non trouvé
                </h3>
                <p className="text-gray-600 dark:text-gray-400">{error || 'Le produit demandé n\'existe pas'}</p>
                <button
                  onClick={() => router.push('/stock')}
                  className="mt-4 btn-primary"
                >
                  Retour à la liste
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const stockStatus = getStockStatus(item.stockLevel, item.minStockLevel)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.back()}
                className="btn-secondary flex items-center space-x-2"
              >
                <ArrowLeftIcon className="h-4 w-4" />
                <span>Retour</span>
              </button>
              <div>
                <h1 className="text-3xl font-bold gradient-text">
                  {item.name}
                </h1>
                <p className="mt-2 text-gray-600 dark:text-gray-400">
                  Détails du produit
                </p>
              </div>
            </div>
            <button
              onClick={() => router.push(`/stock/${item.id}/edit`)}
              className="btn-primary flex items-center space-x-2"
            >
              <PencilIcon className="h-4 w-4" />
              <span>Modifier</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Product Details */}
            <Card>
              <CardHeader>
                <CardTitle>Informations du produit</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                      Nom
                    </label>
                    <p className="text-lg font-medium text-gray-900 dark:text-gray-100">
                      {item.name}
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                      Catégorie
                    </label>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200">
                      {item.category.name}
                    </span>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                      Prix
                    </label>
                    <p className="text-lg font-medium text-gray-900 dark:text-gray-100">
                      {formatCurrency(item.price)}
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                      Unité
                    </label>
                    <p className="text-lg font-medium text-gray-900 dark:text-gray-100">
                      {item.unit}
                    </p>
                  </div>
                </div>
                
                {item.description && (
                  <div>
                    <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                      Description
                    </label>
                    <p className="text-gray-900 dark:text-gray-100">
                      {item.description}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Stock Information */}
            <Card>
              <CardHeader>
                <CardTitle>Gestion des stocks</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                      Stock actuel
                    </label>
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                      {item.stockLevel} {item.unit}
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                      Stock minimum
                    </label>
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                      {item.minStockLevel} {item.unit}
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                      Stock maximum
                    </label>
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                      {item.maxStockLevel} {item.unit}
                    </p>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Statut
                  </label>
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${stockStatus.bgColor} ${stockStatus.color}`}>
                    {stockStatus.icon}
                    <span className="ml-1">{stockStatus.status}</span>
                  </div>
                </div>
                
                {/* Stock Progress Bar */}
                <div>
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                    Niveau de stock
                  </label>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        item.stockLevel === 0 ? 'bg-red-500' :
                        item.stockLevel <= item.minStockLevel ? 'bg-orange-500' : 'bg-green-500'
                      }`}
                      style={{ 
                        width: `${Math.min((item.stockLevel / Math.max(item.maxStockLevel, 1)) * 100, 100)}%` 
                      }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                    <span>0</span>
                    <span>{item.minStockLevel}</span>
                    <span>{item.maxStockLevel}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status Card */}
            <Card>
              <CardHeader>
                <CardTitle>Statut</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Disponibilité</span>
                    <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      item.isAvailable 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    }`}>
                      {item.isAvailable ? 'Disponible' : 'Indisponible'}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Stock</span>
                    <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${stockStatus.bgColor} ${stockStatus.color}`}>
                      {stockStatus.status}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Timestamps */}
            <Card>
              <CardHeader>
                <CardTitle>Informations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                      Créé le
                    </label>
                    <p className="text-sm text-gray-900 dark:text-gray-100">
                      {new Date(item.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                      Dernière modification
                    </label>
                    <p className="text-sm text-gray-900 dark:text-gray-100">
                      {new Date(item.updatedAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <button
                    onClick={() => router.push(`/stock/${item.id}/edit`)}
                    className="w-full btn-primary flex items-center justify-center space-x-2"
                  >
                    <PencilIcon className="h-4 w-4" />
                    <span>Modifier</span>
                  </button>
                  
                  <button
                    onClick={() => router.push('/stock')}
                    className="w-full btn-secondary flex items-center justify-center space-x-2"
                  >
                    <ArrowLeftIcon className="h-4 w-4" />
                    <span>Retour à la liste</span>
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
} 