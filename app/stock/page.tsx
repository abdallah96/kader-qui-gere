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

interface Category {
  id: string
  name: string
}

interface StockItem {
  id: string
  name: string
  description?: string
  currentStock: number
  minStockLevel: number
  maxStockLevel: number
  unit: string
  category: string
  categoryId: string
  lastUpdated: string
  isLowStock: boolean
  isAvailable: boolean
}

interface StockAdjustmentModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (itemId: string, adjustment: number, reason: string) => void
  item: StockItem | null
}

interface AddProductModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (productData: any) => void
  categories: Category[]
}

function AddProductModal({ isOpen, onClose, onSubmit, categories }: AddProductModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    categoryId: '',
    stockLevel: '',
    minStockLevel: '10',
    maxStockLevel: '100',
    unit: 'pièces'
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
    setFormData({
      name: '',
      description: '',
      price: '',
      categoryId: '',
      stockLevel: '',
      minStockLevel: '10',
      maxStockLevel: '100',
      unit: 'pièces'
    })
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-semibold mb-4">
          Ajouter un nouveau produit
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nom du produit *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="input-field"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="input-field"
              rows={3}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Prix (CFA) *
            </label>
            <input
              type="number"
              value={formData.price}
              onChange={(e) => setFormData({...formData, price: e.target.value})}
              className="input-field"
              min="0"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Catégorie *
            </label>
            <select
              value={formData.categoryId}
              onChange={(e) => setFormData({...formData, categoryId: e.target.value})}
              className="input-field"
              required
            >
              <option value="">Sélectionner une catégorie</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Stock initial
            </label>
            <input
              type="number"
              value={formData.stockLevel}
              onChange={(e) => setFormData({...formData, stockLevel: e.target.value})}
              className="input-field"
              min="0"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Stock minimum
              </label>
              <input
                type="number"
                value={formData.minStockLevel}
                onChange={(e) => setFormData({...formData, minStockLevel: e.target.value})}
                className="input-field"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Stock maximum
              </label>
              <input
                type="number"
                value={formData.maxStockLevel}
                onChange={(e) => setFormData({...formData, maxStockLevel: e.target.value})}
                className="input-field"
                min="0"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Unité
            </label>
            <select
              value={formData.unit}
              onChange={(e) => setFormData({...formData, unit: e.target.value})}
              className="input-field"
            >
              <option value="pièces">Pièces</option>
              <option value="kg">Kilogrammes</option>
              <option value="g">Grammes</option>
              <option value="L">Litres</option>
              <option value="ml">Millilitres</option>
              <option value="paquets">Paquets</option>
              <option value="boîtes">Boîtes</option>
            </select>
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
              Ajouter
            </button>
          </div>
        </form>
      </div>
    </div>
  )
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
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')
  const [searchTerm, setSearchTerm] = useState('')
  const [showAdjustmentModal, setShowAdjustmentModal] = useState(false)
  const [showAddProductModal, setShowAddProductModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<StockItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch stock data from API
  const fetchStockData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/menu-items')
      if (!response.ok) throw new Error('Erreur lors de la récupération des données')
      
      const menuItems = await response.json()
      const stockItems: StockItem[] = menuItems.map((item: any) => ({
        id: item.id,
        name: item.name,
        description: item.description,
        currentStock: item.stockLevel || 0,
        minStockLevel: item.minStockLevel || 10,
        maxStockLevel: item.maxStockLevel || 100,
        unit: item.unit || 'pièces',
        category: item.category.name,
        categoryId: item.categoryId,
        lastUpdated: item.updatedAt,
        isLowStock: (item.stockLevel || 0) <= (item.minStockLevel || 10),
        isAvailable: item.isAvailable
      }))
      
      setStockItems(stockItems)
    } catch (error) {
      console.error('Erreur:', error)
      setError('Erreur lors du chargement des données')
    } finally {
      setLoading(false)
    }
  }

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories')
      if (!response.ok) throw new Error('Erreur lors de la récupération des catégories')
      
      const categoriesData = await response.json()
      setCategories(categoriesData)
    } catch (error) {
      console.error('Erreur lors du chargement des catégories:', error)
    }
  }

  useEffect(() => {
    if (status === 'authenticated') {
      fetchStockData()
      fetchCategories()
    } else if (status === 'unauthenticated') {
      router.push('/auth/signin')
    }
  }, [status, router])

  const addNewProduct = async (productData: any) => {
    try {
      const response = await fetch('/api/menu-items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: productData.name,
          description: productData.description,
          price: parseInt(productData.price),
          categoryId: productData.categoryId,
          stockLevel: parseInt(productData.stockLevel) || 0,
          minStockLevel: parseInt(productData.minStockLevel),
          maxStockLevel: parseInt(productData.maxStockLevel),
          unit: productData.unit,
          isAvailable: true
        }),
      })

      if (!response.ok) {
        throw new Error('Erreur lors de la création du produit')
      }

      // Refresh stock data
      await fetchStockData()
    } catch (error) {
      console.error('Erreur:', error)
      setError('Erreur lors de la création du produit')
    }
  }

  const adjustStock = async (itemId: string, adjustment: number, reason: string) => {
    try {
      const movementType = adjustment > 0 ? 'RECEPTION' : 'SALE'
      
      const response = await fetch('/api/stock-movements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          menuItemId: itemId,
          quantity: Math.abs(adjustment),
          type: movementType,
          reason: reason,
          notes: `Ajustement manuel: ${adjustment > 0 ? '+' : ''}${adjustment}`
        }),
      })

      if (!response.ok) {
        throw new Error('Erreur lors de l\'ajustement du stock')
      }

      // Refresh stock data
      await fetchStockData()
    } catch (error) {
      console.error('Erreur:', error)
      setError('Erreur lors de l\'ajustement du stock')
    }
  }

  const getStockStatusColor = (item: StockItem) => {
    if (item.isLowStock) return 'text-red-600'
    if (item.currentStock <= item.minStockLevel * 1.5) return 'text-yellow-600'
    return 'text-green-600'
  }

  const getStockStatusText = (item: StockItem) => {
    if (item.isLowStock) return 'Stock faible'
    if (item.currentStock <= item.minStockLevel * 1.5) return 'Stock moyen'
    return 'Stock OK'
  }

  const filteredItems = stockItems.filter(item => {
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()))
    return matchesCategory && matchesSearch
  })

  const categoriesList = ['ALL', ...Array.from(new Set(stockItems.map(item => item.category)))]

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.back()}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <ArrowLeftIcon className="h-6 w-6 text-gray-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Gestion des Stocks</h1>
                <p className="text-sm text-gray-600">Surveillez et gérez vos stocks</p>
              </div>
            </div>
            <button
              onClick={() => setShowAddProductModal(true)}
              className="btn-primary flex items-center space-x-2"
            >
              <PlusIcon className="h-5 w-5" />
              <span>Ajouter un produit</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rechercher
              </label>
              <input
                type="text"
                placeholder="Nom du produit..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Catégorie
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="input-field"
              >
                {categoriesList.map(category => (
                  <option key={category} value={category}>
                    {category === 'ALL' ? 'Toutes les catégories' : category}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={fetchStockData}
                className="btn-secondary w-full"
              >
                Actualiser
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
              <div className="ml-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Stock Items */}
        {loading ? (
          <div className="bg-white rounded-lg shadow-sm p-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Chargement des stocks...</p>
            </div>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-8">
            <div className="text-center">
              <ExclamationTriangleIcon className="h-12 w-12 text-gray-400 mx-auto" />
              <h3 className="mt-4 text-lg font-medium text-gray-900">Aucun produit trouvé</h3>
              <p className="mt-2 text-gray-600">
                {searchTerm || selectedCategory !== 'ALL' 
                  ? 'Aucun produit ne correspond à vos critères de recherche.'
                  : 'Commencez par ajouter des produits à votre stock.'
                }
              </p>
              {!searchTerm && selectedCategory === 'ALL' && (
                <button
                  onClick={() => setShowAddProductModal(true)}
                  className="mt-4 btn-primary"
                >
                  Ajouter votre premier produit
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <div key={item.id} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{item.name}</h3>
                      {item.description && (
                        <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                      )}
                      <p className="text-sm text-gray-500">{item.category}</p>
                    </div>
                    <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStockStatusColor(item)} bg-opacity-10`}>
                      {item.isLowStock ? (
                        <ExclamationTriangleIcon className="h-4 w-4" />
                      ) : (
                        <CheckCircleIcon className="h-4 w-4" />
                      )}
                      <span>{getStockStatusText(item)}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Stock actuel:</span>
                      <span className="font-semibold text-gray-900">
                        {item.currentStock} {item.unit}
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">Min:</span>
                      <span className="text-gray-900">{item.minStockLevel} {item.unit}</span>
                    </div>
                    
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">Max:</span>
                      <span className="text-gray-900">{item.maxStockLevel} {item.unit}</span>
                    </div>

                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          item.currentStock <= item.minStockLevel 
                            ? 'bg-red-500' 
                            : item.currentStock <= item.minStockLevel * 1.5 
                            ? 'bg-yellow-500' 
                            : 'bg-green-500'
                        }`}
                        style={{ 
                          width: `${Math.min(100, (item.currentStock / item.maxStockLevel) * 100)}%` 
                        }}
                      ></div>
                    </div>
                  </div>

                  <div className="mt-4 flex space-x-2">
                    <button
                      onClick={() => {
                        setSelectedItem(item)
                        setShowAdjustmentModal(true)
                      }}
                      className="flex-1 btn-secondary text-sm py-2"
                    >
                      Ajuster
                    </button>
                    <button
                      onClick={() => router.push(`/menu`)}
                      className="flex-1 btn-primary text-sm py-2"
                    >
                      Voir détails
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <StockAdjustmentModal
        isOpen={showAdjustmentModal}
        onClose={() => setShowAdjustmentModal(false)}
        onSubmit={adjustStock}
        item={selectedItem}
      />

      <AddProductModal
        isOpen={showAddProductModal}
        onClose={() => setShowAddProductModal(false)}
        onSubmit={addNewProduct}
        categories={categories}
      />
    </div>
  )
} 