'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  ArrowLeftIcon,
  PlusIcon,
  MinusIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  EyeIcon
} from '@heroicons/react/24/outline'
import { useSession } from "next-auth/react"

interface StockItem {
  id: string
  name: string
  currentStock: number
  minStockLevel: number
  maxStockLevel: number
  unit: string
  category: string
  lastUpdated: string
  isLowStock: boolean
}

interface StockAdjustmentModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (itemId: string, adjustment: number, reason: string) => void
  item: StockItem | null
}

function StockAdjustmentModal({ isOpen, onClose, onSubmit, item }: StockAdjustmentModalProps) {
  const [adjustment, setAdjustment] = useState(0)
  const [reason, setReason] = useState('')
  const [adjustmentType, setAdjustmentType] = useState<'add' | 'subtract'>('add')

  useEffect(() => {
    if (item) {
      setAdjustment(0)
      setReason('')
      setAdjustmentType('add')
    }
  }, [item])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const finalAdjustment = adjustmentType === 'add' ? adjustment : -adjustment
    onSubmit(item!.id, finalAdjustment, reason)
    onClose()
  }

  if (!isOpen || !item) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <h2 className="text-xl font-semibold mb-4">
          Ajuster le stock - {item.name}
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Type d'ajustement
            </label>
            <div className="flex space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  value="add"
                  checked={adjustmentType === 'add'}
                  onChange={(e) => setAdjustmentType(e.target.value as 'add')}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-900">Ajouter</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="subtract"
                  checked={adjustmentType === 'subtract'}
                  onChange={(e) => setAdjustmentType(e.target.value as 'subtract')}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-900">Retirer</span>
              </label>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantité ({item.unit})
            </label>
            <input
              type="number"
              value={adjustment}
              onChange={(e) => setAdjustment(parseInt(e.target.value) || 0)}
              className="input-field"
              min="0"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Raison
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="input-field"
              required
            >
              <option value="">Sélectionner une raison</option>
              <option value="reception">Réception de marchandise</option>
              <option value="vente">Vente</option>
              <option value="perte">Perte/Endommagement</option>
              <option value="inventaire">Inventaire</option>
              <option value="autre">Autre</option>
            </select>
          </div>
          
          <div className="bg-gray-50 p-3 rounded-lg">
            <p className="text-sm text-gray-600">
              Stock actuel: <span className="font-medium">{item.currentStock} {item.unit}</span>
            </p>
            <p className="text-sm text-gray-600">
              Nouveau stock: <span className="font-medium">
                {item.currentStock + (adjustmentType === 'add' ? adjustment : -adjustment)} {item.unit}
              </span>
            </p>
          </div>
          
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn-primary"
            >
              Ajuster
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function StockPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [stockItems, setStockItems] = useState<StockItem[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')
  const [searchTerm, setSearchTerm] = useState('')
  const [showAdjustmentModal, setShowAdjustmentModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<StockItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Mock data for demonstration
  const mockStockItems: StockItem[] = [
    {
      id: '1',
      name: 'Tomates',
      currentStock: 15,
      minStockLevel: 20,
      maxStockLevel: 100,
      unit: 'kg',
      category: 'Légumes',
      lastUpdated: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      isLowStock: true
    },
    {
      id: '2',
      name: 'Poulet',
      currentStock: 25,
      minStockLevel: 10,
      maxStockLevel: 50,
      unit: 'kg',
      category: 'Viandes',
      lastUpdated: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
      isLowStock: false
    },
    {
      id: '3',
      name: 'Huile d\'olive',
      currentStock: 8,
      minStockLevel: 15,
      maxStockLevel: 30,
      unit: 'L',
      category: 'Épices',
      lastUpdated: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
      isLowStock: true
    },
    {
      id: '4',
      name: 'Farine',
      currentStock: 45,
      minStockLevel: 20,
      maxStockLevel: 80,
      unit: 'kg',
      category: 'Base',
      lastUpdated: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
      isLowStock: false
    }
  ]

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/auth/signin")
    }
  }, [status, router])

  useEffect(() => {
    if (session?.user) {
      // Simulate API call
      setTimeout(() => {
        setStockItems(mockStockItems)
        setLoading(false)
      }, 1000)
    }
  }, [session])

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center">Chargement...</div>
  }
  if (!session?.user) {
    return null
  }

  const categories = Array.from(new Set(stockItems.map(item => item.category)))

  const filteredItems = stockItems.filter(item => {
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const lowStockItems = stockItems.filter(item => item.isLowStock)

  const adjustStock = (itemId: string, adjustment: number, reason: string) => {
    setStockItems(prevItems => 
      prevItems.map(item => 
        item.id === itemId 
          ? { 
              ...item, 
              currentStock: item.currentStock + adjustment,
              isLowStock: (item.currentStock + adjustment) < item.minStockLevel,
              lastUpdated: new Date().toISOString()
            }
          : item
      )
    )
  }

  const getStockStatusColor = (item: StockItem) => {
    if (item.isLowStock) return 'bg-red-100 text-red-800'
    if (item.currentStock > item.maxStockLevel * 0.8) return 'bg-yellow-100 text-yellow-800'
    return 'bg-green-100 text-green-800'
  }

  const getStockStatusText = (item: StockItem) => {
    if (item.isLowStock) return 'Stock faible'
    if (item.currentStock > item.maxStockLevel * 0.8) return 'Stock élevé'
    return 'Stock normal'
  }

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
              <h1 className="text-xl font-semibold text-gray-900">Gestion des Stocks</h1>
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

          {/* Low Stock Alerts */}
          {lowStockItems.length > 0 && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center">
                <ExclamationTriangleIcon className="h-5 w-5 text-red-400 mr-2" />
                <h3 className="text-sm font-medium text-red-800">
                  Alertes de stock faible ({lowStockItems.length})
                </h3>
              </div>
              <div className="mt-2 text-sm text-red-700">
                {lowStockItems.slice(0, 3).map(item => (
                  <span key={item.id} className="inline-block mr-2">
                    {item.name} ({item.currentStock} {item.unit})
                  </span>
                ))}
                {lowStockItems.length > 3 && (
                  <span>et {lowStockItems.length - 3} autres...</span>
                )}
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="mb-6 space-y-4">
            <input
              type="text"
              placeholder="Rechercher un produit..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field max-w-md"
            />
            
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory('ALL')}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === 'ALL'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Toutes
              </button>
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    selectedCategory === category
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center py-12">
              <div className="text-gray-500">Chargement des stocks...</div>
            </div>
          )}

          {/* Stock Items Grid */}
          {!loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map(item => (
                <div key={item.id} className="bg-white rounded-lg shadow p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900">{item.name}</h3>
                      <p className="text-sm text-gray-500">{item.category}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          setSelectedItem(item)
                          setShowAdjustmentModal(true)
                        }}
                        className="p-2 text-primary-600 hover:bg-primary-50 rounded-full"
                      >
                        <PlusIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Stock actuel:</span>
                      <span className="text-lg font-semibold text-gray-900">
                        {item.currentStock} {item.unit}
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center text-sm text-gray-500">
                      <span>Min: {item.minStockLevel} {item.unit}</span>
                      <span>Max: {item.maxStockLevel} {item.unit}</span>
                    </div>
                    
                    {/* Stock Level Bar */}
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          item.isLowStock 
                            ? 'bg-red-500' 
                            : item.currentStock > item.maxStockLevel * 0.8
                            ? 'bg-yellow-500'
                            : 'bg-green-500'
                        }`}
                        style={{ 
                          width: `${Math.min(100, (item.currentStock / item.maxStockLevel) * 100)}%` 
                        }}
                      ></div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStockStatusColor(item)}`}>
                        {getStockStatusText(item)}
                      </span>
                      <span className="text-xs text-gray-400">
                        Mis à jour: {new Date(item.lastUpdated).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty State */}
          {!loading && filteredItems.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">Aucun produit trouvé</p>
            </div>
          )}
        </div>
      </div>

      {/* Stock Adjustment Modal */}
      <StockAdjustmentModal
        isOpen={showAdjustmentModal}
        onClose={() => {
          setShowAdjustmentModal(false)
          setSelectedItem(null)
        }}
        onSubmit={adjustStock}
        item={selectedItem}
      />
    </div>
  )
} 